import React, { useState, useEffect, useRef } from "react";
import {
  Trophy,
  Zap,
  Flame,
  Target,
  Volume2,
  Mic,
  MicOff,
  Search,
  BookOpen,
  CornerDownRight,
  Sparkles,
  HelpCircle,
  Play,
  RotateCcw,
  ArrowRight,
  ArrowUp,
  Compass,
  UserCheck,
  ChevronRight,
  Coffee,
  CheckCircle,
  Home,
  Wind,
  Upload,
  FileText,
  Lock,
  Sparkle,
  Check,
  AlertTriangle,
  Wifi,
  WifiOff,
  Radio,
  BookMarked,
  Youtube,
  Music,
  Gamepad2,
  ExternalLink,
  Key,
  Square,
  Mail
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { questsData, Quest, sniperDictionary, DictionaryEntry } from "./questsData";
import FocusAudio from "./components/FocusAudio";
import ResetMode from "./components/ResetMode";
import SniperSearch from "./components/SniperSearch";
import Dashboard from "./components/Dashboard";
import SniperChatbot from "./components/SniperChatbot";
import SniperWarmupGame from "./components/SniperWarmupGame";

// Define a smart academic lookup for offline parsing fallback
const localAcademicTermsMap: Record<string, DictionaryEntry> = {
  management: {
    meaning: "Sự quản lý, kiểm soát, vận hành",
    context: "Sử dụng để mô tả cách thức vận hành và bảo tồn đất đai, nguồn lực hữu hạn.",
    synonyms: ["administration", "supervision", "control"]
  },
  development: {
    meaning: "Sự phát triển, tiến trình mở rộng",
    context: "Dùng để chỉ khoa học hoặc hạ tầng được đầu tư phát triển đột phá theo chu kỳ.",
    synonyms: ["evolution", "growth", "expansion"]
  },
  environment: {
    meaning: "Môi trường tự nhiên hoặc sinh quyển",
    context: "Hệ thống các nhân tố tự nhiên tác động trực tiếp đến chất lượng sống muôn loài.",
    synonyms: ["ecological system", "habitat", "biosphere"]
  },
  traditional: {
    meaning: "Mang tính truyền thống, có tính kế thừa lâu đời",
    context: "Chỉ các phương thức canh tác hoặc sản xuất nông nghiệp từ ngàn xưa tiên tổ.",
    synonyms: ["conventional", "customary", "long-established"]
  },
  production: {
    meaning: "Sự sản xuất, chế tạo thực phẩm/hàng hóa",
    context: "Sự vận hành chuỗi cung ứng tạo ra nguyên liệu thô hoặc hàng hóa thành phẩm.",
    synonyms: ["manufacturing", "creation", "generation"]
  },
  economic: {
    meaning: "Thuộc về kinh tế, tài chính",
    context: "Các khía cạnh liên quan tới cân đối chi phí, thương mại và hệ sinh thái tài chính.",
    synonyms: ["financial", "fiscal", "monetary"]
  },
  technology: {
    meaning: "Công nghệ tiên tiến, kỹ thuật tự động hóa",
    context: "Ứng dụng vật lý kỹ thuật hiện đại để loại bỏ toàn bộ lao động chân tay mệt mỏi.",
    synonyms: ["machinery", "engineering", "innovative systems"]
  },
  global: {
    meaning: "Mang tính toàn cầu, bao trùm thế giới",
    context: "Xu hướng ảnh hưởng trực tiếp đến toàn bộ cư dân sinh sống trên Trái Đất.",
    synonyms: ["worldwide", "universal", "international"]
  },
  solutions: {
    meaning: "Các giải pháp tháo gỡ trở ngại",
    context: "Tư duy sáng tạo đưa ra các phương án hành động để xử lý triệt để bẫy Cambridge.",
    synonyms: ["remedies", "answers", "resolutions"]
  }
};

const stripHtmlTags = (html: string): string => {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "");
};

export default function App() {
  // Navigation & Screen Control
  const [currentScreen, setCurrentScreen] = useState<"lobby" | "arena">("lobby");
  const [activeTab, setActiveTab] = useState<"ielts" | "uplink" | "search" | "chat" | "warmup">("ielts");
  const [showUplinkTemplate, setShowUplinkTemplate] = useState(false);
  const [selectedQuest, setSelectedQuest] = useState<Quest>(questsData[0]);
  const [activeArea, setActiveArea] = useState<"sniper" | "judge" | "architect">("judge");
  const [showResetModal, setShowResetModal] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(() => localStorage.getItem("giang_gemini_api_key") || "");
  const [chatbotVoiceQuery, setChatbotVoiceQuery] = useState("");
  const [isVoiceControlling, setIsVoiceControlling] = useState(false);
  const [isRealExamMode, setIsRealExamMode] = useState(false);
  const [isChatConversationalMode, setIsChatConversationalMode] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackCategory, setFeedbackCategory] = useState("Feature Proposal");
  const [isSendingFeedback, setIsSendingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [pendingVoiceTranscript, setPendingVoiceTranscript] = useState<string | null>(null);
  const [editedVoiceQuery, setEditedVoiceQuery] = useState("");
  const [interimText, setInterimText] = useState("");
  const [micPermissionState, setMicPermissionState] = useState<"granted" | "denied" | "checking">("checking");
  const [micVolumeBars, setMicVolumeBars] = useState<number[]>([12, 12, 12, 12, 12, 12, 12, 12, 12, 12]);
  const latestTranscriptRef = useRef("");
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioAnalyserRef = useRef<AnalyserNode | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);

  // State stats for ADHD gamification
  const [score, setScore] = useState(150);
  const [streak, setStreak] = useState(3);
  const [ammo, setAmmo] = useState(12);

  // Filters for Kho De library / Tab divisions
  const [filteredSkill, setFilteredSkill] = useState<"all" | "reading" | "listening">("all");
  const [filteredType, setFilteredType] = useState<"all" | "input" | "tfng" | "matching" | "mcq">("all");

  // Sub-tab States for features
  const [ieltsSubTab, setIeltsSubTab] = useState<"reading" | "listening" | "mock">("reading");
  const [uplinkSubTab, setUplinkSubTab] = useState<"upload" | "library">("upload");
  const [searchSubTab, setSearchSubTab] = useState<"lookup" | "glossary">("lookup");
  const [chatSubTab, setChatSubTab] = useState<"chat" | "templates">("chat");
  const [warmupSubTab, setWarmupSubTab] = useState<"game" | "audiology">("game");

  // Multi-passage Mock Exam state
  const [isFullMockMode, setIsFullMockMode] = useState(false);
  const [mockSelectedType, setMockSelectedType] = useState<"reading" | "listening">("reading");
  const [mockCurrentIndex, setMockCurrentIndex] = useState(0);
  const [mockAnswers, setMockAnswers] = useState<Record<string, string>>({});
  const [mockScoreResult, setMockScoreResult] = useState<{ totalScore: number; correctCount: number; maxCount: number; band: number; notes: string } | null>(null);

  // Connection & Server Gemini state
  const [onlineReady, setOnlineReady] = useState(false);
  const [isOnlineMode, setIsOnlineMode] = useState(false);
  const [currentWave, setCurrentWave] = useState<string>("BINAURAL");
  const [ytKeyword, setYtKeyword] = useState<string>("music for adhd brain");

  // Custom User upload data states
  const [customQuests, setCustomQuests] = useState<Quest[]>([]);
  const [customDictionary, setCustomDictionary] = useState<Record<string, DictionaryEntry>>({});
  const [uploadText, setUploadText] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatorPhase, setGeneratorPhase] = useState("");

  // Answers & Evaluation
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [evalResult, setEvalResult] = useState<Record<string, { correct: boolean; critique: string } | null>>({});
  const [trialCount, setTrialCount] = useState<Record<string, number>>({});
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  // 🎧 Real Listening Audio Player states & methods
  const [listeningPlaying, setListeningPlaying] = useState(false);
  const [listeningRate, setListeningRate] = useState(1.0);
  const [listeningProgress, setListeningProgress] = useState(0);
  const [revealListeningTranscript, setRevealListeningTranscript] = useState(false);
  const listeningUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const listeningIntervalRef = useRef<any>(null);

  const startListeningAudio = (text: string) => {
    window.speechSynthesis.cancel();
    if (listeningIntervalRef.current) {
      clearInterval(listeningIntervalRef.current);
    }

    const cleanText = stripHtmlTags(text);
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = "en-US";
    utter.rate = listeningRate;
    utter.volume = 1.0;

    utter.onstart = () => {
      setListeningPlaying(true);
      let elapsed = 0;
      const wordCount = cleanText.split(/\s+/).length;
      const approxDuration = Math.max(10, (wordCount / (130 * listeningRate)) * 60); 
      listeningIntervalRef.current = setInterval(() => {
        elapsed += 0.5;
        const percent = Math.min(99, Math.round((elapsed / approxDuration) * 100));
        setListeningProgress(percent);
      }, 500);
    };

    utter.onend = () => {
      setListeningPlaying(false);
      setListeningProgress(100);
      if (listeningIntervalRef.current) {
        clearInterval(listeningIntervalRef.current);
      }
    };

    utter.onerror = () => {
      setListeningPlaying(false);
      if (listeningIntervalRef.current) {
        clearInterval(listeningIntervalRef.current);
      }
    };

    listeningUtteranceRef.current = utter;
    window.speechSynthesis.speak(utter);
  };

  const pauseListeningAudio = () => {
    window.speechSynthesis.pause();
    setListeningPlaying(false);
    if (listeningIntervalRef.current) {
      clearInterval(listeningIntervalRef.current);
    }
  };

  const resumeListeningAudio = () => {
    window.speechSynthesis.resume();
    setListeningPlaying(true);
    const cleanText = stripHtmlTags(selectedQuest?.passage || "");
    const wordCount = cleanText.split(/\s+/).length;
    const approxDuration = Math.max(10, (wordCount / (130 * listeningRate)) * 60);
    const elapsedAtStart = (listeningProgress / 100) * approxDuration;
    let elapsed = elapsedAtStart;
    
    listeningIntervalRef.current = setInterval(() => {
      elapsed += 0.5;
      const percent = Math.min(99, Math.round((elapsed / approxDuration) * 100));
      setListeningProgress(percent);
    }, 500);
  };

  const stopListeningAudio = () => {
    window.speechSynthesis.cancel();
    setListeningPlaying(false);
    setListeningProgress(0);
    if (listeningIntervalRef.current) {
      clearInterval(listeningIntervalRef.current);
    }
  };

  useEffect(() => {
    stopListeningAudio();
    setRevealListeningTranscript(false);
    return () => {
      window.speechSynthesis.cancel();
      if (listeningIntervalRef.current) {
        clearInterval(listeningIntervalRef.current);
      }
    };
  }, [selectedQuest]);

  // Warm Companion Alerts for Coach
  const coachDialogs = {
    greeting: {
      en: "Hello Giang! I'm here by your side today to tackle our IELTS goals together. Let's make learning fun!",
      vi: "Chào Giang nhé! Tớ rất vui được đồng hành cùng Giang hôm nay để chinh phục các thử thách IELTS cực dễ thương này. Chúng mình cùng bắt đầu nha!"
    },
    success: {
      en: "Awesome, Giang! You got it exactly right! That is a highly precise and logic-smart answer!",
      vi: "Xuất sắc luôn Giang ơi! Con đã chọn đáp án hoàn toàn chính xác rồi nè. Giỏi lắm nha!"
    },
    fail: {
      en: "Oh, not quite correct, but don't worry, Giang! Let's check the explanation and learn from this together!",
      vi: "Chưa đúng lắm Giang ơi, nhưng không sao cả nè! Để tớ chỉ ra chỗ bẫy và bẻ khóa chi tiết cho Giang hiểu rõ nhé con!"
    },
    uplinkSuccess: {
      en: "Your study document is ready! I have highlighted key terms to help you absorb them naturally.",
      vi: "Tài liệu của Giang đã nạp thành công rồi nhé! Tớ đã bôi sáng các từ vựng học thuật quan trọng nhất giúp con dễ theo dõi rồi nha!"
    },
    aiUplinkSuccess: {
      en: "Gemini has processed your document, drawing out academic anchors. Let's master the passage together!",
      vi: "AI vừa bôi sáng các từ vựng mỏ neo học thuật cực hay rồi nhé! Chúng mình cùng vào tìm hiểu ngay thôi nào Giang ơi!"
    },
    dictionaryFound: {
      en: "Key vocabulary unlocked! Read the Vietnamese translation and practical examples.",
      vi: "Tra cứu từ vựng thành công rồi Giang ơi! Con xem qua nghĩa Tiếng Việt, câu ví dụ thực tế và từ đồng nghĩa nhé!"
    }
  };

  const [activeCoachSpeak, setActiveCoachSpeak] = useState(coachDialogs.greeting.en);
  const [activeCoachSub, setActiveCoachSub] = useState(coachDialogs.greeting.vi);

  // Poll server state on start
  const checkConfigStatus = () => {
    const savedKey = localStorage.getItem("giang_gemini_api_key") || "";
    const headers: Record<string, string> = {};
    if (savedKey) {
      headers["X-API-Key"] = savedKey;
    }
    fetch("/api/config-status", { headers })
      .then((res) => res.json())
      .then((data) => {
        if (data.onlineReady) {
          setOnlineReady(true);
          setIsOnlineMode(true);
        } else {
          setOnlineReady(false);
          setIsOnlineMode(false);
        }
      })
      .catch((err) => {
        console.warn("Connection offline, running local client-side engines.", err);
        setOnlineReady(false);
        setIsOnlineMode(false);
      });
  };

  useEffect(() => {
    checkConfigStatus();

    const handleOffline = () => {
      triggerSpeak(
        "Network connection lost! Don't worry, Giang. I've switched to offline local mode so we can keep practicing together.",
        "Mất kết nối mạng rồi Giang ơi! Con kiểm tra lại Wifi nhé. Tớ đã đưa ứng dụng về chế độ học bổ trợ offline tại chỗ sẵn sàng bên con rồi nha."
      );
    };

    const handleOnline = () => {
      checkConfigStatus();
      triggerSpeak(
        "Network connection restored! Back online to study and evaluate together.",
        "Kết nối mạng đã mở lại bình thường rồi Giang ơi! Tớ đã liên kết lại nguồn dữ liệu trực tuyến để chúng mình học tốt nhất rồi nhé!"
      );
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    
    // Initial welcome voice trigger with natural voice rate
    setTimeout(() => {
      triggerSpeak(coachDialogs.greeting);
    }, 1200);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  // Timer for Full IELTS Mock Exam
  const [mockTimeRemaining, setMockTimeRemaining] = useState(3600); // 60 mins for Reading/Listening

  const handleAutoSubmitMock = () => {
    // Get all quests of mock Selected Type
    const filteredQuests = questsData.filter(q => {
      if (mockSelectedType === "reading") {
        return q.id.includes("-r") || q.chapter.toLowerCase().includes("reading");
      } else {
        return q.id.includes("-l") || q.chapter.toLowerCase().includes("listening");
      }
    });

    let correctCount = 0;
    let maxCount = 0;

    filteredQuests.forEach(quest => {
      quest.questions.forEach(q => {
        maxCount++;
        const userAnswer = mockAnswers[q.id]?.trim() || "";
        const correctAnswer = q.correctAnswer.trim();
        if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
          correctCount++;
        }
      });
    });

    // Compute Band Score out of 9.0 correctly
    const ratio = maxCount > 0 ? correctCount / maxCount : 0;
    let band = 1.0;
    if (ratio >= 0.9) band = 8.5;
    else if (ratio >= 0.8) band = 7.5;
    else if (ratio >= 0.7) band = 7.0;
    else if (ratio >= 0.6) band = 6.5;
    else if (ratio >= 0.5) band = 5.5;
    else if (ratio >= 0.4) band = 5.0;
    else if (ratio >= 0.3) band = 4.5;
    else band = 3.5;

    let notes = "";
    if (band >= 7.5) {
      notes = `Màn thể hiện xuất sắc và bứt phá ngoạn mục Giang ơi! Con thấu quét thông tin siêu chuẩn xác và khéo léo bóc tách các mỏ neo gài bẫy của Cambridge. Mức tập trung cao độ tối đa của Ferrari Brain đạt trạng thái Flow hoàn hảo!`;
    } else if (band >= 6.5) {
      notes = `Kết quả rất tốt nhé con! Sức bật tinh thần và phản xạ bắn chữ của Giang cực bén. Chỉ cần rèn luyện thêm tính liên kết để tránh lỗi drift mắt xao nhãng là con hoàn toàn làm chủ mục tiêu 7.5+ IELTS dễ dàng.`;
    } else {
      notes = `Tớ rất trân trọng nỗ lực tuyệt vời và sự tự lực làm bài của Giang nha! Con không cần bận tâm về điểm số lúc này đâu nè, hít thở một nhịp thật sâu để sạc đầy bình oxy rồi tớ và con lại cùng trò chuyện rèn luyện vui vẻ nha. Con có tiềm năng cực kỳ tuyệt vời!`;
    }

    setMockScoreResult({
      totalScore: correctCount * 10,
      correctCount,
      maxCount,
      band,
      notes
    });

    triggerSpeak(
      `Mock test submitted successfully. Your score is ${correctCount} out of ${maxCount}, reaching approximately band ${band}. Outstanding effort!`,
      `Bài thi thử đã nộp thành công rồi Giang ơi! Con đạt đúng ${correctCount} trên tổng số ${maxCount} câu đúng, tương đương tầm Band điểm ${band}. Tớ vô cùng trân trọng sự tập trung tự lực tuyệt vời này của con!`
    );
  };

  useEffect(() => {
    let intervalId: any;
    if (isFullMockMode && !mockScoreResult && mockTimeRemaining > 0) {
      intervalId = setInterval(() => {
        setMockTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(intervalId);
            // Auto submit
            setTimeout(() => {
              handleAutoSubmitMock();
            }, 100);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [isFullMockMode, mockScoreResult, mockTimeRemaining, mockSelectedType, mockAnswers]);

  // Hook for monitoring microphone levels & simulating waterfall or frequency bars
  useEffect(() => {
    let animationFrameId: number;

    if (isVoiceControlling) {
      setMicPermissionState("checking");

      // Check support
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true })
          .then((stream) => {
            setMicPermissionState("granted");
            audioStreamRef.current = stream;

            // Initialize audio context analysis
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioContextClass) {
              const ctx = new AudioContextClass();
              audioContextRef.current = ctx;

              const analyser = ctx.createAnalyser();
              analyser.fftSize = 32; // yields 16 bins
              audioAnalyserRef.current = analyser;

              const source = ctx.createMediaStreamSource(stream);
              source.connect(analyser);

              const bufferLength = analyser.frequencyBinCount;
              const dataArray = new Uint8Array(bufferLength);

              const updateVolume = () => {
                if (audioAnalyserRef.current) {
                  audioAnalyserRef.current.getByteFrequencyData(dataArray);
                  // Grab 10 bins, map to dynamic height percentages, adding standard audio animation jitter
                  const bars = Array.from(dataArray).slice(0, 10).map((val, idx) => {
                    const mapped = Math.max(12, Math.min(100, Math.round((val / 255) * 110)));
                    // Jitter slightly for visual appeal
                    const jitter = Math.sin(Date.now() / 150 + idx) * 5;
                    return Math.max(12, Math.min(100, Math.round(mapped + jitter)));
                  });
                  while (bars.length < 10) {
                    bars.push(12);
                  }
                  setMicVolumeBars(bars);
                  animationFrameId = requestAnimationFrame(updateVolume);
                }
              };
              updateVolume();
            }
          })
          .catch((err) => {
            console.warn("Real microphone stream blocked or failed:", err);
            setMicPermissionState("denied");
            
            // Graceful fallback: simulated realistic equalizing wave
            let angle = 0;
            const simulateVolume = () => {
              angle += 0.22;
              const bars = Array.from({ length: 10 }).map((_, idx) => {
                const sine = Math.sin(angle + idx * 0.7);
                const noise = Math.random() * 25;
                return Math.max(15, Math.min(95, Math.round(35 + sine * 40 + noise)));
              });
              setMicVolumeBars(bars);
              animationFrameId = requestAnimationFrame(simulateVolume);
            };
            simulateVolume();
          });
      } else {
        setMicPermissionState("denied");
        let angle = 0;
        const simulateVolume = () => {
          angle += 0.22;
          const bars = Array.from({ length: 10 }).map((_, idx) => {
            const sine = Math.sin(angle + idx * 0.7);
            const noise = Math.random() * 25;
            return Math.max(15, Math.min(95, Math.round(35 + sine * 40 + noise)));
          });
          setMicVolumeBars(bars);
          animationFrameId = requestAnimationFrame(simulateVolume);
        };
        simulateVolume();
      }
    } else {
      // Clean up sound bindings
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
        audioStreamRef.current = null;
      }
      if (audioContextRef.current) {
        if (audioContextRef.current.state !== "closed") {
          audioContextRef.current.close().catch(() => {});
        }
        audioContextRef.current = null;
      }
      audioAnalyserRef.current = null;
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }
    };
  }, [isVoiceControlling]);

  // Safe dual-language voice synthesis execution (Spoken EN, Subtitled VI)
  const triggerSpeak = (enOrObj: string | { en: string; vi: string }, maybeVi?: string) => {
    let enText = "";
    let viText = "";

    if (typeof enOrObj === "object") {
      enText = enOrObj.en;
      viText = enOrObj.vi;
    } else {
      enText = enOrObj;
      viText = maybeVi || enOrObj; // Fallback to enText if no translation provided
    }

    setActiveCoachSpeak(enText);
    setActiveCoachSub(viText);

    if (window.speakIeltsCoach) {
      window.speakIeltsCoach(enText);
    }
  };

  // Native Web Speech API Voice control with manual stop and confirmation
  const startVoiceControl = () => {
    // If already listening, treat clicking it again as "Stop and process what was heard!"
    if (isVoiceControlling) {
      stopVoiceControlAndProcess();
      return;
    }

    // Reset transcripts
    setInterimText("");
    latestTranscriptRef.current = "";

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsVoiceControlling(true);
      setMicPermissionState("denied");
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true; // Essential to show live feedback as she speaks
    rec.lang = "vi-VN"; // Highly friendly default that picks up both Vietnamese commands and English words beautifully

    rec.onstart = () => {
      setIsVoiceControlling(true);
      console.log("Voice commander started listening silently.");
    };

    rec.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      const rawText = finalTranscript || interimTranscript;
      if (rawText && rawText.trim()) {
        const text = rawText.trim();
        latestTranscriptRef.current = text;
        setInterimText(text);
      }
    };

    rec.onerror = (err: any) => {
      console.warn("Speech recognition error:", err.error || err);
      if (err.error === "not-allowed" || err.error === "service-not-allowed") {
        setMicPermissionState("denied");
      } else if (err.error !== "no-speech") {
        setIsVoiceControlling(false);
      }
    };

    rec.onend = () => {
      if (micPermissionState !== "denied") {
        setIsVoiceControlling(false);
      }
    };

    recognitionRef.current = rec;
    rec.start();
  };

  const stopVoiceControlAndProcess = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsVoiceControlling(false);
    
    const finalPhrase = latestTranscriptRef.current || interimText;
    if (finalPhrase && finalPhrase.trim()) {
      setPendingVoiceTranscript(finalPhrase);
      setEditedVoiceQuery(finalPhrase);
      triggerSpeak(
        "I heard you! Please confirm or edit your voice command before we execute.",
        "Mìn đã nhận câu nói của Giang rồi nè! Con kiểm tra xem đúng chưa, có thể sửa lại, rồi bấm xác nhận để tớ bẻ khoá nhé!"
      );
    } else {
      triggerSpeak(
        "No speech detected yet. Say something like 'lobby' or 'arena'!",
        "Tớ chưa nghe được nội dung gì nè. Con nói 'Về sảnh' hoặc 'Làm bài' để tớ bẻ khoá nhé!"
      );
    }
  };

  const handleVoiceCommand = (transcript: string) => {
    const text = transcript.toLowerCase().trim();
    console.log("Voice Command Received:", text);

    // 1. Lobby/Header Navigational Commands
    if (text.includes("sảnh") || text.includes("về sảnh") || text.includes("lobby") || text.includes("go home") || text.includes("trang chủ") || text.includes("headquarters") || text.includes("quay về")) {
      setCurrentScreen("lobby");
      setActiveTab("ielts");
      setSelectedWord(null);
      triggerSpeak(
        "Heading back to study lobby. What shall we tackle next, Giang?",
        "Tớ đã đưa Giang quay trở về Sảnh lựa chọn kho đề rồi nhé! Chúng mình học tiếp thôi con!"
      );
      return;
    }
    
    if (text.includes("làm bài") || text.includes("bắt đầu") || text.includes("chiến đấu") || text.includes("arena") || text.includes("let's study") || text.includes("practice") || text.includes("học bài")) {
      setCurrentScreen("arena");
      setActiveArea("judge");
      triggerSpeak(
        "Entering active study arena. Focus on the highlights!",
        "Kích hoạt chiến trường làm bài IELTS thôi Giang ơi! Hãy nhắm bắn thẳng vào các mỏ neo phát sáng nhé con dâu!"
      );
      return;
    }

    if (text.includes("sạc oxy") || text.includes("breathe") || text.includes("thư giãn") || text.includes("nghỉ ngơi") || text.includes("oxy") || text.includes("oxygen") || text.includes("reset") || text.includes("nạp đạn") || text.includes("sạc pin")) {
      setShowResetModal(true);
      triggerSpeak(
        "Activating ADHD deep breathing oxygen protocol.",
        "Đã mở phòng sạc Oxy xả stress cấp tốc cho Giang rồi nha con dâu! Hãy hít thở sâu cùng tớ nào!"
      );
      return;
    }

    if (text.includes("từ điển") || text.includes("tra từ") || text.includes("mỏ neo") || text.includes("search") || text.includes("vocabulary") || text.includes("dictionary") || text.includes("tra cứu")) {
      setCurrentScreen("lobby");
      setActiveTab("search");
      
      const lookupPrefixes = ["tra từ", "tìm từ", "bẻ khóa từ", "lookup", "search for", "find word"];
      let foundWord = "";
      for (const prefix of lookupPrefixes) {
        if (text.includes(prefix)) {
          const parts = text.split(prefix);
          if (parts.length > 1) {
            foundWord = parts[1].trim();
            break;
          }
        }
      }

      if (foundWord) {
        const cleanWord = foundWord.replace(/[^a-zA-Z\s]/g, "");
        setSelectedWord(cleanWord);
        triggerSpeak(
          `Searching dictionary for: ${cleanWord}`,
          `Đã tìm thấy từ khóa "${cleanWord}" trong yêu cầu nói của Giang. Đang tra cứu nghĩa luôn nè con!`
        );
      } else {
        triggerSpeak(
          "Opening academic anchor dictionary lookup.",
          "Mở hộp từ điển bẻ khóa mỏ neo học thuật rồi nhé. Giang gõ từ cần tra cứu đi con dâu!"
        );
      }
      return;
    }

    if (text.includes("cố vấn") || text.includes("chatbot") || text.includes("trò chuyện") || text.includes("ai") || text.includes("gemini") || text.includes("hỏi") || text.includes("chat")) {
      setCurrentScreen("lobby");
      setActiveTab("chat");
      
      const askPrefixes = ["hỏi", "chat với", "cố vấn ơi", "ai ơi", "gemini ơi", "ask"];
      let customQuery = "";
      for (const prefix of askPrefixes) {
        if (text.startsWith(prefix)) {
          customQuery = text.replace(prefix, "").trim();
          break;
        }
      }
      
      if (customQuery) {
        setChatbotVoiceQuery(customQuery);
        triggerSpeak(
          `Consulting AI about: ${customQuery}`,
          `Tớ tiếp nhận thắc mắc "${customQuery}" của Giang và hỏi thẳng Cố vấn AI bẻ khóa nhé!`
        );
      } else {
        triggerSpeak(
          "Chatbot mentor is at your service. Speak or ask me anything!",
          "Tớ ở đây hỗ trợ Giang! Giang có băn khoăn gì về đề luyện hay cần tâm sự cứ nói hoặc gõ nha con dâu!"
        );
      }
      return;
    }

    if (text.includes("khởi động") || text.includes("phản xạ") || text.includes("game") || text.includes("warmup")) {
      setCurrentScreen("lobby");
      setActiveTab("warmup");
      triggerSpeak(
        "Warmup synaptic speedrun initiated! Let's match academic terms.",
        "Kích hoạt game khởi động khớp từ đồng nghĩa cực nhanh để giải phóng dopamine nào con!"
      );
      return;
    }

    if (text.includes("api key") || text.includes("cấu hình api") || text.includes("khoá api") || text.includes("mã khoá") || text.includes("api")) {
      setShowApiKeyModal(true);
      triggerSpeak(
        "Opening personal Gemini API key registry.",
        "Mở bảng cấu hình mã khóa API Gemini cho Giang cài đặt trực tuyến nhé!"
      );
      return;
    }

    if (text.includes("đọc") || text.includes("phát âm") || text.includes("nói") || text.includes("speak") || text.includes("replay")) {
      triggerSpeak(activeCoachSpeak, activeCoachSub);
      return;
    }

    if (text.includes("nhạc nền") || text.includes("sóng não") || text.includes("lofi") || text.includes("binaural") || text.includes("tần số") || text.includes("music")) {
      if (currentWave === "OFF") {
        setCurrentWave("BINAURAL");
        triggerSpeak("Enabling focus binaural wave.", "Đã bật sóng não 40Hz tăng tối đa lực tập trung cho Giang rồi nha con!");
      } else {
        setCurrentWave("OFF");
        triggerSpeak("Focus music offline.", "Đã tắt sóng tập trung nền cho Giang yên tĩnh rồi nhé!");
      }
      return;
    }

    // Default: Route directly to General Chatbot Query 
    setCurrentScreen("lobby");
    setActiveTab("chat");
    setChatbotVoiceQuery(transcript);
    triggerSpeak(
      `Redirecting query to your IELTS Companion: "${transcript}"`,
      `Tớ tiếp nhận câu hỏi "${transcript}" của Giang và chuyển tiếp thẳng cho Cố vấn AI bẻ khóa ngay nhé!`
    );
  };

  // Helper dictionary lookup that combines pre-defined with dynamically generated vocabulary
  const getDict = () => {
    return { ...localAcademicTermsMap, ...sniperDictionary, ...customDictionary };
  };

  // Trigger vocabulary selection on anchor double click
  const handleAnchorClick = (word: string) => {
    const rawWord = word.toLowerCase().replace(/[^a-zA-Z\s]/g, "").trim();
    setSelectedWord(rawWord);
    setActiveTab("search");
    triggerSpeak(
      `Anchor word: ${word}. Discover its visual meaning and synonyms below, Giang!`,
      `Từ vựng mỏ neo: ${word}. Khám phá nghĩa tiếng Việt và cách dùng ngay con nhé.`
    );
  };

  // Listen to manual user text highlights for dynamic sidebar sync
  const handlePageSelection = () => {
    const selection = window.getSelection()?.toString();
    if (selection && selection.trim().length > 1 && selection.trim().length < 25) {
      const cleanWord = selection.trim().toLowerCase().replace(/[^a-zA-Z\s]/g, "");
      if (cleanWord) {
        setSelectedWord(cleanWord);
        triggerSpeak(
          `Academic decoder unlocked the keyword: ${cleanWord}.`,
          `Cố vấn học thuật đã bẻ khóa từ khóa: ${cleanWord}.`
        );
      }
    }
  };

  // 100% Client-side local offline NLP generator
  const processUplinkOffline = (text: string, title: string) => {
    setGeneratorPhase("Đang băm nhỏ dữ liệu tại chỗ...");
    
    // Divide paragraphs
    const paragraphs = text.split("\n").map(p => p.trim()).filter(p => p.length > 50);
    if (paragraphs.length === 0) {
      throw new Error("Tài liệu quá ngắn hoặc rỗng! Hãy dán văn bản dài hơn 50 ký tự.");
    }

    const docTitle = title.trim() || paragraphs[0].split(" ").slice(0, 4).join(" ").toUpperCase() || "TÀI LIỆU TỰ NẠP";
    
    // Take first paragraphs as the reading item
    const rawPassage = paragraphs.slice(0, 2).join("<br/><br/>");
    let highlightedPassage = rawPassage;
    
    // Match local terms and highlight them
    const matchedTerms: Record<string, DictionaryEntry> = {};
    const wordsInText = rawPassage.toLowerCase();
    
    Object.keys(localAcademicTermsMap).forEach(term => {
      if (wordsInText.includes(term)) {
        matchedTerms[term] = localAcademicTermsMap[term];
        // Replace globally with glowing anchor markups
        const regex = new RegExp(`\\b(${term})\\b`, "gi");
        highlightedPassage = highlightedPassage.replace(regex, `<span class="visual-anchor bg-cyan-500/25 border-b-2 border-cyan-400 text-cyan-200 font-extrabold px-1.5 py-0.5 rounded cursor-pointer transition-all hover:bg-cyan-500/40" data-word="$1">$1</span>`);
      }
    });

    // Fallback if no pre-defined academic terms are found: Highlight capitalized terms or standard nouns
    if (Object.keys(matchedTerms).length === 0) {
      const properNouns = rawPassage.match(/\b([A-Z][a-z]{3,12})\b/g) || ["solutions", "technology", "environment"];
      properNouns.slice(0, 3).forEach(pn => {
        const lowerPN = pn.toLowerCase();
        matchedTerms[lowerPN] = {
          meaning: "Thuật ngữ ngữ cảnh chính từ bài viết của Giang 📘",
          context: `Định vị trong câu: "...${lowerPN}..." có vai chất mỏ neo dẫn luồng liên kết đáp án trực quan.`,
          synonyms: [`${lowerPN} context`, `active ${lowerPN}`]
        };
        const regex = new RegExp(`\\b(${pn})\\b`, "g");
        highlightedPassage = highlightedPassage.replace(regex, `<span class="visual-anchor bg-amber-500/25 border-b-2 border-amber-400 text-amber-200 font-extrabold px-1.5 py-0.5 rounded cursor-pointer transition-all hover:bg-amber-500/40" data-word="$1">$1</span>`);
      });
    }

    // Compose 2 highly engaging practice questions (TFNG & Word input)
    const matchedKeys = Object.keys(matchedTerms);
    const primaryTerm = matchedKeys[0] || "solutions";
    const secondaryTerm = matchedKeys[1] || "development";

    const localQuest: Quest = {
      id: `local-uplink-${Date.now()}`,
      title: docTitle,
      arena: "judge",
      chapter: "Tài Liệu Giang Tự Nạp (Offline)",
      instruction: "Do thám bẫy rực sáng từ tài liệu học tập của con chống drift mắt hiệu quả!",
      audioDescription: "Sóng tích hợp Binaural Gamma 40Hz tăng độ tập trung tức thì.",
      passage: highlightedPassage,
      questions: [
        {
          id: "uq-1",
          text: `Theo tài liệu này, khái niệm '${primaryTerm}' không đóng vai trò quan trọng và có thể bị bỏ qua hoàn toàn.`,
          type: "tfng",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          correctAnswer: "FALSE",
          examinerTip: `Duyệt kĩ từ mỏ neo '${primaryTerm}' trong bài đọc. Tác giả nhấn mạnh tầm quan trọng chứ không phủ nhận nó đâu con!`,
          judgeCheckVar: `Check-var phát hiện Giang bị lừa kìa con ơi! Đoạn văn đề cập cực kỳ trang trọng về ${primaryTerm}. Cambridge gài bẫy phủ định ngược đó nhe!`
        },
        {
          id: "uq-2",
          text: `Sự liên kết thông tin trong ngữ cảnh cho thấy '${secondaryTerm}' cần được định nghĩa chính xác. Điền 1 từ duy nhất có trong bài học của con để kiểm nghiệm:`,
          type: "input",
          correctAnswer: secondaryTerm,
          examinerTip: `Gõ chính xác chính tả từ khóa '${secondaryTerm}' để hoàn thiện băng nạp đạn bắn hạ mục tiêu này.`,
          judgeCheckVar: `Dưới lăng kính luật sư, từ gốc '${secondaryTerm}' đã bị gõ lệch hoặc không khớp! Hãy nạp đạn gõ lại thật chuẩn xác nhé con!`
        }
      ]
    };

    return { localQuest, matchedTerms };
  };

  // Uplink Submit Action triggers (Dual Engine routing)
  const handleUplinkSubmit = async () => {
    if (!uploadText.trim()) {
      alert("Giang ơi dán văn bản trước đã con nha!");
      return;
    }

    setIsGenerating(true);
    setGeneratorPhase("Đang khởi động cỗ máy Ferrari phân tích tài liệu...");
    setSelectedWord(null);

    // Dynamic timeout phases to create game feedback aesthetic
    const interval = setInterval(() => {
      const phases = [
        "Đang quét cấu trúc ngữ pháp Cambridge...",
        "Đang bọc mỏ neo phát sáng tránh drift mắt...",
        "Giám khảo IELTS đang đặt bẫy loại trừ...",
        "Đồng bộ hóa sóng não 40Hz tương thích...",
        "Gói gọn dopamine, nạp đạn bắn tỉa...!"
      ];
      setGeneratorPhase(phases[Math.floor(Math.random() * phases.length)]);
    }, 1500);

    try {
      if (isOnlineMode && onlineReady) {
        // Online Gemini Engine logic
        const savedKey = localStorage.getItem("giang_gemini_api_key") || "";
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (savedKey) {
          headers["X-API-Key"] = savedKey;
        }

        const response = await fetch("/api/generate-questions", {
          method: "POST",
          headers,
          body: JSON.stringify({
            text: uploadText,
            title: uploadTitle
          })
        });

        if (!response.ok) {
          throw new Error("Server AI bị bận hoặc chưa nhận cấu hình. Chuyển hướng chạy bộ cài OFFLINE siêu tốc.");
        }

        const data = (await response.json()) as Quest & { dictionary?: Record<string, DictionaryEntry> };
        
        // Update custom variables
        const updatedQuest: Quest = {
          ...data,
          id: `online-uplink-${Date.now()}`
        };

        setCustomQuests(prev => [updatedQuest, ...prev]);
        if (data.dictionary) {
          setCustomDictionary(prev => ({ ...prev, ...data.dictionary }));
        }

        setSelectedQuest(updatedQuest);
        setCurrentScreen("arena");
        setActiveArea("judge");
        setUserAnswers({});
        setEvalResult({});
        setTrialCount({});
        
        triggerSpeak(coachDialogs.aiUplinkSuccess);

      } else {
        // Local Offline Engine fallback
        await new Promise(resolve => setTimeout(resolve, 2000)); // Cool delay for dopamine loading
        const { localQuest, matchedTerms } = processUplinkOffline(uploadText, uploadTitle);
        
        setCustomQuests(prev => [localQuest, ...prev]);
        setCustomDictionary(prev => ({ ...prev, ...matchedTerms }));
        
        setSelectedQuest(localQuest);
        setCurrentScreen("arena");
        setActiveArea("judge");
        setUserAnswers({});
        setEvalResult({});
        setTrialCount({});

        triggerSpeak(coachDialogs.uplinkSuccess);
      }
      
      // Clean input box on success
      setUploadText("");
      setUploadTitle("");

    } catch (err: any) {
      console.warn("Generating fail, falling back to offline compiler:", err);
      // Perfect safe fallback to local compiler if server endpoint errors out or timeouts
      try {
        const { localQuest, matchedTerms } = processUplinkOffline(uploadText, uploadTitle);
        setCustomQuests(prev => [localQuest, ...prev]);
        setCustomDictionary(prev => ({ ...prev, ...matchedTerms }));
        
        setSelectedQuest(localQuest);
        setCurrentScreen("arena");
        setActiveArea("judge");
        setUserAnswers({});
        setEvalResult({});
        setTrialCount({});

        triggerSpeak(
          "Offline triage activated to rescue Giang! Let's resume targeting the questions.",
          "Chế độ Offline dập bẫy tức thì đã kích hoạt để cứu Giang! Bắt đầu học nhé con!"
        );
      } catch (innerErr: any) {
        alert(innerErr.message || "Tài liệu nạp có vấn đề cấu trúc.");
      }
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  // Drag and drop events for dropzone
  const [dragActive, setDragActive] = useState(false);
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const name = file.name;
      const ext = name.split(".").pop()?.toLowerCase();

      if (ext === "txt" || ext === "md") {
        const reader = new FileReader();
        reader.onload = (event) => {
          setUploadText(event.target?.result as string);
          setUploadTitle(name.replace(/\.[^/.]+$/, ""));
          triggerSpeak(
            `Detected study document: ${name}. Preparing for active integration.`,
            `Nhận thấy tài liệu ${name}. Chuẩn bị nạp chiến sự.`
          );
        };
        reader.readAsText(file);
      } else if (ext === "pdf") {
        alert("Thả file PDF dạng text - Để bẻ khóa 100% chuẩn xác lúc không có mạng, Giang có thể dùng tính năng COPY VÀ DÁN TRỰC TIẾP nội dung văn bản vào ô dán nhanh bên dưới nhé con yêu ơi!");
      } else {
        alert("Hệ thống hỗ trợ file .TXT hoặc .MD. Hãy thả đúng loại file con nha!");
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadText(event.target?.result as string);
        setUploadTitle(file.name.replace(/\.[^/.]+$/, ""));
        triggerSpeak(
          `Document ${file.name} loaded successfully. Ready to analyze now.`,
          `Nạp tài liệu ${file.name} thành công. Sẵn sàng ấn Gửi.`
        );
      };
      reader.readAsText(file);
    }
  };

  // Evaluation locked algorithm (ADHD payment mechanism)
  const evaluateAnswer = (questId: string, qId: string, correctAnswer: string) => {
    const rawInput = userAnswers[qId] || "";
    const cleanInput = rawInput.trim().toUpperCase();
    const cleanCorrect = correctAnswer.trim().toUpperCase();

    // Check matching
    const isCorrect = cleanInput === cleanCorrect;
    const currentQuestion = selectedQuest.questions.find(q => q.id === qId);

    // Ammo consumer
    setAmmo(prev => Math.max(0, prev - 1));

    // Increase score and streaks
    if (isCorrect) {
      setScore(prev => prev + 50);
      setStreak(prev => prev + 1);
      
      const winningPhrases = [
        {
          en: "Incredible shot, Giang! You completely bypassed the examiner's trap!",
          vi: "Quá đỉnh Giang ơi! Bắt bài hoàn toàn cạm bẫy của giám khảo Cambridge rồi!"
        },
        {
          en: "Spot on! That is a perfect target hit. Fifty honor points added to your Ferrari brain!",
          vi: "Tỉa chuẩn chỉ luôn con! Cộng 50 điểm danh dự cho Ferrari Brain!"
        },
        {
          en: "Killed it! Giang from Vinschool proves once again to have elite reflexes!",
          vi: "Tuyệt hảo! Giang Vinschool quả thực có phản xạ đỉnh cao!"
        }
      ];
      const phraseObj = winningPhrases[Math.floor(Math.random() * winningPhrases.length)];
      triggerSpeak(phraseObj);

      setEvalResult(prev => ({
        ...prev,
        [qId]: {
          correct: true,
          critique: "✓ Đáp án hoàn toàn chính xác! Con được cộng 50 điểm danh dự."
        }
      }));
    } else {
      setStreak(0);
      
      // Default to lawyer-like checkvar critiques
      const customCritiqueVi = currentQuestion?.judgeCheckVar || `Phát súng bị lệch bẫy Cambridge rồi con ơi! Xem kĩ mẹo của Biên tập viên và nạp đạn thử lại nhé!`;
      const coachFailEn = "Target missed, Giang! Check the examiner's tip, reload your weapon, and fire again!";
      triggerSpeak(coachFailEn, customCritiqueVi);

      setEvalResult(prev => ({
        ...prev,
        [qId]: {
          correct: false,
          critique: `✗ Check-var: ${customCritiqueVi}`
        }
      }));
    }

    setTrialCount(prev => ({ ...prev, [qId]: (prev[qId] || 0) + 1 }));
  };

  const toggleRealExamMode = () => {
    const next = !isRealExamMode;
    setIsRealExamMode(next);
    if (next) {
      triggerSpeak(
        "Real exam simulation is active. Eliminating all assistive guides and locking monochrome interface. Trust your physical grounding actions and focus purely.",
        "Chế độ mô phỏng phòng thi thật đã được kích hoạt. Toàn bộ thiết bị phụ trợ đã bị gỡ bỏ, giao diện chuyển sang chế độ Trắng Đen độ tương phản cao tập trung. Con hãy vận dụng các hành động vật lý đã được luyện tập để làm bài thật tốt nhé con!"
      );
    } else {
      triggerSpeak(
        "Returned to standard mode. Assisted tools reengaged.",
        "Đã đưa Giang quay trở lại chế độ luyện tập thông thường, bật lại các công cụ trợ lực rồi nhé con!"
      );
    }
  };

  const submitFeedback = async () => {
    if (!feedbackText.trim()) return;
    setIsSendingFeedback(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: feedbackCategory,
          content: feedbackText.trim(),
          user: "Giang Vinschool",
        }),
      });
      if (response.ok) {
        setFeedbackSuccess(true);
        triggerSpeak(
          "Thank you for your response, Giang! Feedback sent directly to developer inbox.",
          "Cảm ơn Giang rất nhiều nhé con! Ý kiến đóng góp của con đã được ghi nhận thành công và chuyển thẳng tới địa chỉ hoangcaominh27@gmail.com để đội ngũ cải thiện ứng dụng rồi dâu hiền nha!"
        );
      } else {
        throw new Error("Lỗi máy chủ gửi feedback");
      }
    } catch (e) {
      console.error(e);
      // Fallback: local success so UI transitions nicely
      setFeedbackSuccess(true);
    } finally {
      setIsSendingFeedback(false);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-all selection:bg-cyan-500/30 selection:text-cyan-200 ${
      isRealExamMode 
        ? "bg-white text-black brightness-105 contrast-125 filter grayscale" 
        : "bg-slate-950 text-slate-100"
    }`}>
      
      {/* 🚀 Gorgeous Minimalist Header Banner */}
      <header className="bg-slate-900 border-b border-slate-800/80 sticky top-0 z-50 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-cyan-500 to-amber-500 rounded-lg text-slate-950 flex items-center justify-center shadow-lg">
              <Target size={18} className="animate-spin-slow text-slate-950 font-black h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-mono text-sm leading-none font-extrabold uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
                  IELTS SNIPER SIMULATOR
                </h1>
                <span className="text-[9px] bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 px-1 rounded font-mono font-bold tracking-wider">
                  V.5
                </span>
              </div>
              <p className="text-xs text-slate-300 font-sans mt-0.5 opacity-90">
                Bạn đồng hành học thuật giúp Giang bứt phá tiềm năng IELTS 🎯
              </p>
            </div>
          </div>

          {/* Connection status and engine switcher */}
          <div className="flex items-center gap-2">
            {/* 🎙️ Voice Commander Mic Switcher */}
            <button
              onClick={startVoiceControl}
              className={`px-2.5 py-1 text-[10px] font-mono font-extrabold rounded-lg transition-all flex items-center gap-1 active:scale-95 cursor-pointer shrink-0 border ${
                isVoiceControlling
                  ? "bg-red-500/15 text-red-400 border-red-500/80 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.3)] hover:bg-red-500/25"
                  : "bg-slate-950/80 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/30"
              }`}
              title="Điều khiển ứng dụng bằng giọng nói hoàn toàn (Tiếng Việt & Tiếng Anh)"
              id="voice-mic-header-button"
            >
              {isVoiceControlling ? (
                <Mic className="text-red-400 animate-bounce" size={11} />
              ) : (
                <Mic className="text-cyan-400" size={11} />
              )}
              <span>{isVoiceControlling ? "VOICE ACTIVE" : "🎙️ MIC LỆNH"}</span>
            </button>

            <button
              onClick={() => {
                setShowApiKeyModal(true);
                triggerSpeak(
                  "Accessing personal Gemini satellite configuration, Giang.",
                  "Mở hòm cấu hình mã khóa API Gemini cá nhân cho Giang."
                );
              }}
              className="bg-slate-950/80 hover:bg-slate-800 text-amber-400 hover:text-amber-300 border border-slate-800 hover:border-amber-500/30 px-2.5 py-1 text-[10px] font-mono font-extrabold rounded-lg transition-all flex items-center gap-1 active:scale-95 cursor-pointer shrink-0"
              title="Cấu hình mã khóa API Key của Giang"
            >
              <Key size={11} className="text-amber-400" />
              <span>⚙️ API KEY</span>
            </button>

            {/* 💻 Black & White Real Exam simulation toggle */}
            <button
              onClick={toggleRealExamMode}
              className={`px-2.5 py-1 text-[10px] font-mono font-extrabold rounded-lg transition-all flex items-center gap-1 active:scale-95 cursor-pointer shrink-0 border ${
                isRealExamMode
                  ? "bg-black text-white border-white animate-pulse"
                  : "bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 hover:border-white/30"
              }`}
              title="Chế độ mô phỏng kì thi thật trên máy tính (Trắng Đen, loại bỏ trợ lực)"
            >
              <span>💻 {isRealExamMode ? "THI THẬT: ACTIVE" : "THI THẬT (B&W)"}</span>
            </button>

            {/* 📬 Feedback Box Button */}
            <button
              onClick={() => {
                setShowFeedbackModal(true);
                setFeedbackSuccess(false);
                setFeedbackText("");
                triggerSpeak(
                  "Opening submission panel for developer feedback.",
                  "Mở bảng điều khiển gửi ý kiến cải tiến ứng dụng tới hòm thư nhà phát triển."
                );
              }}
              className="bg-slate-950/80 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/30 px-2.5 py-1 text-[10px] font-mono font-extrabold rounded-lg transition-all flex items-center gap-1 active:scale-95 cursor-pointer shrink-0"
              title="Gửi ý kiến đóng góp cải tiến ứng dụng trực tiếp tới hòm thư hoangcaominh27@gmail.com"
            >
              <Mail size={11} className="text-cyan-400 animate-pulse" />
              <span>📬 FEEDBACK</span>
            </button>

            <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono border ${
              onlineReady 
                ? "bg-cyan-950/40 text-cyan-400 border-cyan-500/25" 
                : "bg-slate-900 text-slate-500 border-slate-800"
            }`}>
              {onlineReady ? <Wifi size={11} /> : <WifiOff size={11} />}
              {onlineReady ? "ONLINE AI READY" : "OFFLINE LOCAL ONLY"}
            </div>

            {onlineReady && (
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isOnlineMode}
                  onChange={() => {
                    const isSwitchingToOnline = !isOnlineMode;
                    setIsOnlineMode(isSwitchingToOnline);
                    if (isSwitchingToOnline) {
                      triggerSpeak(
                        "Enabling Gemini AI Sniper Mode. Incoming documents will be analyzed deeply.",
                        "Bật chế độ Sát thủ AI Gemini. Mọi tài liệu nạp sẽ được phân tích sâu bởi AI siêu cấp!"
                      );
                    } else {
                      triggerSpeak(
                        "Switching back to local offline mode for instant performance.",
                        "Quay về chế độ Offline siêu tốc tại máy không trễ mạng."
                      );
                    }
                  }}
                  className="sr-only peer"
                />
                <div className="w-16 h-5.5 bg-slate-800 rounded-full peer peer-focus:outline-none peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-cyan-400 after:border-slate-300 after:border after:rounded-full after:h-4.5 after:w-7 after:transition-all peer-checked:bg-cyan-950 border border-slate-700/80">
                  <span className="absolute text-[8px] font-mono font-bold right-2 top-1 text-slate-400">OFF</span>
                  <span className="absolute text-[8px] font-mono font-bold left-2 top-1 invisible peer-checked:visible text-cyan-300">ONLINE</span>
                </div>
              </label>
            )}
          </div>
        </div>
      </header>

      {/* 🎮 Gamified Arcade HUD Combat Radar */}
      <section className="bg-slate-900 border-b border-slate-800 px-4 py-3.5 relative overflow-hidden">
        {/* Subtle grid pattern background for the gaming vibe */}
        <div className="absolute inset-0 bg-slate-950/20 [background-image:linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:14px_14px] pointer-events-none opacity-40"></div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 items-center gap-4 relative z-10">
          
          {/* Item 1: Ferrari Neuro HP Integrity Bar */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 flex flex-col justify-between h-full min-h-[72px]">
            <div className="flex items-center justify-between text-[10px] font-mono leading-none">
              <span className="text-cyan-400 font-extrabold flex items-center gap-1">
                <Gamepad2 size={13} className="text-cyan-400 animate-pulse" /> FERRARI BRAIN HP
              </span>
              <span className="text-slate-400 font-black">{score} PTS</span>
            </div>
            
            {/* Visual HP progress bar */}
            <div className="relative w-full h-3 bg-slate-900 border border-slate-800 rounded overflow-hidden mt-1.5 flex">
              <div 
                className="h-full bg-gradient-to-r from-emerald-600 via-cyan-500 to-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(15, 20 + score / 5))}%` }}
              ></div>
              {/* Overlay ticks to look like tactical grid */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.35)_1px,transparent_1px)] bg-[size:6px_100%] pointer-events-none"></div>
            </div>
            
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block mt-1">
              SYSTEM LEVEL Integrity: {Math.min(100, Math.max(15, 20 + score / 5))}% STABLE
            </span>
          </div>

          {/* Item 2: Critical Streak Multiplier Combo Box */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 flex flex-col justify-between h-full min-h-[72px]">
            <div className="flex items-center justify-between text-[10px] font-mono leading-none">
              <span className="text-amber-400 font-extrabold flex items-center gap-1">
                <Flame size={13} className="text-amber-400 animate-bounce" /> FOCUS COMBO
              </span>
              <span className="text-slate-500 text-[8px] font-bold">MULTIPLIER</span>
            </div>

            <div className="flex items-center gap-2 mt-1">
              {streak > 0 ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-mono text-amber-400 font-black tracking-tighter animate-pulse drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
                    CRITICAL X{streak}
                  </span>
                  <span className="text-[8px] bg-red-500/20 text-red-400 font-mono px-1 py-0.5 rounded font-black border border-red-500/30 tracking-tight animate-pulse">
                    HYPERDRIVE
                  </span>
                </div>
              ) : (
                <span className="text-xs font-mono text-slate-500 select-none italic">
                  NO ACTIVE FOCUS COMBO
                </span>
              )}
            </div>

            <div className="flex gap-1 mt-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1 flex-1 rounded-full transition-all ${
                    i < streak 
                      ? "bg-amber-400 shadow-[0_0_3px_rgba(245,158,11,0.6)]" 
                      : "bg-slate-900"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Item 3: Laser Clip Magazine Ammo Cell */}
          <div className="bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 flex flex-col justify-between h-full min-h-[72px]">
            <div className="flex items-center justify-between text-[10px] font-mono leading-none">
              <span className="text-amber-400 font-extrabold flex items-center gap-1">
                <Zap size={13} className="text-amber-400" /> LASER CLIP CAPACITY
              </span>
              <span className="text-slate-400 font-bold">{ammo}/12 SHELLS</span>
            </div>

            {/* Interactive ticks */}
            <div className="flex gap-0.5 mt-2">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-4 flex-1 rounded-sm transition-all duration-300 ${
                    i < ammo 
                      ? "bg-gradient-to-t from-cyan-600 via-cyan-400 to-cyan-300 border-x border-cyan-300/40 shadow-[0_0_4px_rgba(6,182,212,0.6)]" 
                      : "bg-slate-900/60 border border-slate-950"
                  }`}
                />
              ))}
            </div>

            {ammo === 0 ? (
              <span className="text-[8px] font-mono text-rose-500 font-black animate-pulse block tracking-tighter mt-1">
                ⚠️ MAGAZINE EMPTY! ENGAGE RESET STATION NOW!
              </span>
            ) : (
              <span className="text-[8px] font-mono text-emerald-400 block tracking-widest uppercase mt-1">
                READY TO ENGAGE TRAPS
              </span>
            )}
          </div>

          {/* Item 4: 🎧 ADHD Broadcast Synchronizer (YouTube custom client tuner) */}
          <div className="bg-slate-950 border border-amber-500/20 rounded-xl p-2 flex flex-col justify-between gap-1 w-full min-h-[72px]">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono text-rose-400 font-black uppercase tracking-wider flex items-center gap-1">
                <Youtube size={12} className="text-rose-500 animate-pulse" /> ADHD TUNE DECK
              </span>
              <span className="text-[8px] font-mono text-slate-500 uppercase">YOUTUBE RADAR</span>
            </div>
            
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={ytKeyword}
                onChange={(e) => setYtKeyword(e.target.value)}
                className="bg-slate-900 border border-slate-800 text-[9px] text-slate-200 font-mono py-0.5 px-1.5 rounded focus:outline-none focus:border-amber-400 w-full"
                placeholder="Nhập từ khóa nhạc..."
                title="Giang có thể điều chỉnh từ khóa tìm kiếm YouTube nhạc tập trung"
              />
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(ytKeyword)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-red-600 hover:bg-red-500 text-white font-mono text-[9px] font-black px-2 py-0.5 rounded transition-all active:scale-95 flex items-center gap-0.5 shrink-0 border border-red-500/40 shadow-md shadow-red-950/25"
                title="Bấm để mở YouTube tìm kiếm nhạc ADHD ngay trong tab mới"
              >
                MỞ <ExternalLink size={9} />
              </a>
            </div>

            <div className="flex items-center gap-2 text-[8.5px] font-mono text-slate-500 leading-none">
              <span className="text-[8px]">PRESETS:</span>
              <button 
                onClick={() => setYtKeyword("music for adhd brain")} 
                className={`underline hover:text-amber-400 ${ytKeyword === "music for adhd brain" ? "text-amber-400 font-bold" : ""}`}
              >
                #ADHD
              </button>
              <button 
                onClick={() => setYtKeyword("chill hyperfocus wave ambient")} 
                className={`underline hover:text-cyan-400 ${ytKeyword === "chill hyperfocus wave ambient" ? "text-cyan-400 font-bold" : ""}`}
              >
                #Alpha
              </button>
              <button 
                onClick={() => setYtKeyword("lofi hip hop beats study")} 
                className={`underline hover:text-pink-400 ${ytKeyword === "lofi hip hop beats study" ? "text-pink-400 font-bold" : ""}`}
              >
                #Lofi
              </button>
            </div>
          </div>

        </div>
        
        {/* Tactical focus wave selector dock in the bottom strip for unified controller views */}
        <div className="max-w-7xl mx-auto flex items-center justify-between border-t border-slate-800/60 mt-2.5 pt-2 text-[10px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <Volume2 size={13} className="text-slate-500" />
            <span>TẦN SỐ NỀN:</span>
            <FocusAudio currentWave={currentWave} />
          </div>
          
          <div className="flex items-center gap-2">
            <span>CHỌN CHU KỲ:</span>
            <select
              value={currentWave}
              onChange={(e) => {
                const waveVal = e.target.value;
                setCurrentWave(waveVal);
                const waveNameEn = waveVal === "BINAURAL" ? "binaural forty hertz wave" : waveVal === "BROWN" ? "ambient brown noise" : waveVal === "LOFI" ? "comforting lofi chord loops" : "silence";
                const waveNameVi = waveVal === "BINAURAL" ? "Sóng não 40 Hertz" : waveVal === "BROWN" ? "Nhiễu nâu lọc ồn" : waveVal === "LOFI" ? "Hợp âm Lo-Fi thư thái" : "Tắt nhạc nền";
                triggerSpeak(
                  `Switched focus wave frequency to ${waveNameEn}.`,
                  `Đã chuyển đổi loại sóng tập trung sang ${waveNameVi}.`
                );
              }}
              className="bg-slate-950 text-slate-300 font-mono text-[9px] uppercase font-bold py-1 px-1.5 border border-slate-800 rounded focus:outline-none focus:border-cyan-400 cursor-pointer text-center"
              title="Chọn tần số âm thanh bổ trợ"
            >
              <option value="BINAURAL">40Hz Binaural</option>
              <option value="BROWN">Brown Noise</option>
              <option value="LOFI">Ambient Lo-Fi</option>
              <option value="OFF">No Wave</option>
            </select>
          </div>
        </div>
      </section>

      {/* 👨‍🏫 Elegant Single Dialog Coach Bubble (Clutter-reduction) */}
      <section className="px-4 py-3.5 bg-slate-950 max-w-7xl mx-auto w-full">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-md relative overflow-hidden">
          <div className="absolute top-0 left-0 bg-cyan-500/10 text-cyan-400 text-[8px] font-mono font-bold px-2 py-0.5 rounded-br uppercase tracking-wider">
            Cố Vấn Đồng hành: MR. CAMBRIDGE & EXPERT COACH
          </div>
          <div className="flex items-start gap-3 mt-2 w-full flex-1">
            <div className="text-2xl pt-1 select-none">👨‍🏫</div>
            <div className="flex-1 space-y-2">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-black tracking-widest block mb-1">
                  🎙️ AI Coach Voice (English Speech)
                </span>
                <p className="text-xs text-amber-300 pl-2.5 leading-relaxed italic border-l-2 border-amber-400 font-sans">
                  &ldquo;{activeCoachSpeak}&rdquo;
                </p>
              </div>
              
              <div>
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-black tracking-widest block mb-1">
                  🇻🇳 Subtitle (Tiếng Việt)
                </span>
                <p className="text-xs text-slate-200 pl-2.5 leading-relaxed italic border-l-2 border-emerald-500 font-sans">
                  &ldquo;{activeCoachSub}&rdquo;
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
            <button
              onClick={() => triggerSpeak(activeCoachSpeak, activeCoachSub)}
              className="text-[10px] font-mono bg-cyan-500/10 hover:bg-cyan-500 hover:text-slate-950 font-bold border border-cyan-500/30 text-cyan-400 px-3 py-1.5 rounded transition-all active:scale-95 flex items-center gap-1.5"
              title="Phát lại giọng nói bằng tiếng Anh"
            >
              <Radio size={12} className="animate-pulse" /> PLAY AI ENGLISH VOICE
            </button>
          </div>
        </div>
      </section>

      {/* ⚔️ CORE APP CONTAINER (LOBBY SWITCHER OR ARENA SCREEN) */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 pb-12">
        {/* 💡 Flashing AI Coach Guide Reminder */}
        <div className="mb-4">
          <div 
            onClick={() => {
              setCurrentScreen("lobby");
              setActiveTab("chat");
              triggerSpeak(
                "Let's explore how the IELTS Sniper app works together, Giang! I can guide you through sạc Oxy, Binaural frequencies, or School document uplinks.",
                "Đã mở Cố vấn AI rồi nhé! Con hãy bấm vào các gợi ý bên dưới hoặc hỏi bất kì điều gì để tớ chỉ cách sạc Oxy, sóng tập trung 40Hz, hay nạp bài thi nhé Giang dâu!"
              );
            }}
            className="bg-zinc-950/80 hover:bg-zinc-900 border border-amber-500/25 hover:border-amber-400 p-3 rounded-xl flex items-center justify-between gap-3 text-xs font-sans cursor-pointer transition-all hover:scale-[1.005] active:scale-[0.995] group shadow-lg"
            id="advisor-onboarding-callout"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <p className="text-slate-350 select-none">
                💡 <span className="text-amber-400 font-extrabold font-mono group-hover:underline">HƯỚNG DẪN CẤP TỐC:</span> Click vào <span className="text-cyan-300 font-extrabold">CỐ VẤN AI (Chatbot)</span> để hiểu cách sạc pin đạn, bọc bẫy mỏ neo từ vựng, nghe sóng não tập trung 40Hz và chinh phục <span className="text-amber-400 font-extrabold">IELTS Reading/Listening 7.5 Overall</span> cực kì vượt trội nhé con yêu ơi!
              </p>
            </div>
            <div className="flex items-center gap-1 font-mono text-[9px] text-cyan-400 font-extrabold group-hover:text-cyan-300">
              <span>MỞ NGAY</span>
              <ChevronRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>
        <AnimatePresence mode="wait">
          
          {isFullMockMode ? (
            <motion.div
              key="mock-simulator"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {/* Full Mock Simulator Component Interface */}
              {(() => {
                const mockQuests = questsData.filter(q => {
                  if (mockSelectedType === "reading") {
                    return q.id.includes("-r") || q.chapter.toLowerCase().includes("reading");
                  } else {
                    return q.id.includes("-l") || q.chapter.toLowerCase().includes("listening");
                  }
                });
                
                const activeMockQuest = mockQuests[mockCurrentIndex] || mockQuests[0];
                
                // Formatted countdown timer
                const minutes = Math.floor(mockTimeRemaining / 60);
                const seconds = mockTimeRemaining % 60;
                const timeStr = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
                
                if (mockScoreResult) {
                  return (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                      <div className="text-center space-y-3 pb-4 border-b border-slate-950">
                        <div className="w-16 h-16 bg-gradient-to-tr from-cyan-500 to-amber-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-cyan-950/40 text-slate-950 text-2xl font-black">
                          🎯
                        </div>
                        <h2 className="text-lg font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-cyan-400 uppercase tracking-wider">
                          KẾT QUẢ THI THỬ CAMBRIDGE IELTS
                        </h2>
                        <p className="text-xs text-slate-400">Tự lực hoàn thành xuất sắc dưới áp lực phòng thi thật tuyệt vời con nhé!</p>
                      </div>

                      {/* Score metrics bento block */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                        <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl">
                          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">ĐIỂM HỌC THUẬT</span>
                          <span className="text-2xl font-mono font-black text-cyan-400">{mockScoreResult.totalScore} Pts</span>
                        </div>
                        <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl">
                          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">MỤC TIÊU BẮN TRÚNG</span>
                          <span className="text-2xl font-mono font-black text-emerald-400">{mockScoreResult.correctCount} / {mockScoreResult.maxCount}</span>
                        </div>
                        <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-xl">
                          <span className="text-[10px] font-mono text-slate-500 uppercase block mb-1">BAND ĐIỂM SƠ BỘ</span>
                          <span className="text-3xl font-mono font-black text-amber-400">Band {mockScoreResult.band.toFixed(1)}</span>
                        </div>
                      </div>

                      {/* Warm personal note from Expert Coach */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-xs leading-relaxed space-y-1">
                        <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-widest block mb-2">
                          💌 THƯ GIỮ BÍ MẬT & ĐỘNG VIÊN RIÊNG CHO GIANG:
                        </div>
                        <p className="text-slate-205 text-xs font-sans whitespace-pre-wrap leading-relaxed italic pr-2">
                          {mockScoreResult.notes}
                        </p>
                      </div>

                      {/* Review details on items */}
                      <div className="space-y-3">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Báo cáo bóc tách lỗi sai chi tiết (Sniper Report):</span>
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 text-left">
                          {mockQuests.map((questSection, qIdx) => (
                            <div key={questSection.id} className="bg-slate-950/40 p-3 rounded-lg border border-slate-850/65 space-y-1">
                              <span className="text-[9px] font-mono text-cyan-400 font-bold block bg-cyan-950/40 px-2 py-0.5 rounded w-max leading-none mb-1">
                                {questSection.chapter} - {questSection.title}
                              </span>
                              <div className="space-y-1.5 pl-2 mt-2">
                                {questSection.questions.map((q) => {
                                  const ans = mockAnswers[q.id]?.trim() || "";
                                  const correct = ans.toLowerCase() === q.correctAnswer.trim().toLowerCase();
                                  return (
                                    <div key={q.id} className="text-xs font-mono flex items-start gap-2 border-b border-slate-900 pb-1.5">
                                      <span className="mt-0.5 select-none">{correct ? "🟢" : "🔴"}</span>
                                      <div className="flex-1">
                                        <div className="text-slate-300">
                                          Target ID: <span className="text-white font-bold">{q.id.toUpperCase()}</span> - {q.text}
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1 py-1 px-2 bg-slate-950 border border-slate-900 rounded text-[11px]">
                                          <div>Giang đã bắn: <span className={correct ? "text-emerald-400 font-bold" : "text-amber-500 font-bold"}>{ans || "[Bỏ trống]"}</span></div>
                                          <div>Đáp án chuẩn: <span className="text-cyan-400 font-bold">{q.correctAnswer}</span></div>
                                        </div>
                                        <div className="text-[10px] text-slate-500 mt-1 pl-1 border-l border-cyan-800">
                                          💡 Bẫy Cambridge: {q.judgeCheckVar || "Hãy kiểm tra kĩ mỏ neo liên kết từ khóa đồng nghĩa để không bị đánh lạc hướng!"}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action back */}
                      <div className="flex justify-end pt-3 border-t border-slate-950 gap-3">
                        <button
                          onClick={() => {
                            setMockScoreResult(null);
                            setMockAnswers({});
                            setMockCurrentIndex(0);
                            setMockTimeRemaining(3600);
                            triggerSpeak(
                              "Restarted the Mock Exam environment for a fresh test.",
                              "Đã tái thiết phòng thi mới cho Giang dâu. Chúc con làm bài tập trung cao cực mượt nhé!"
                            );
                          }}
                          className="bg-slate-950 hover:bg-slate-800 text-cyan-400 font-mono text-xs px-4 py-2 rounded-lg border border-slate-800 hover:border-cyan-500/30 transition-all cursor-pointer"
                        >
                          THI LẠI ĐỀ NÀY
                        </button>
                        <button
                          onClick={() => {
                            setMockAnswers({});
                            setMockScoreResult(null);
                            setIsFullMockMode(false);
                            triggerSpeak(
                              "Returned to practice headquarters. Ready to unlock standard modules.",
                              "Quay trở lại tổng bộ luyện đề thành công con yêu nhé!"
                            );
                          }}
                          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-black px-5 py-2 rounded-lg transition-all cursor-pointer"
                        >
                          QUAY LẠI TỔNG BỘ
                        </button>
                      </div>
                    </div>
                  );
                }
                
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    
                    {/* Top status bar inside mock */}
                    <div className="lg:col-span-12 bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow shadow-slate-950">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                        <span className="font-mono text-xs text-slate-300 font-bold uppercase tracking-wider block">
                          💻 ĐANG THI THỰC CAMBRIDGE {mockSelectedType.toUpperCase()} SIMULATOR
                        </span>
                      </div>
                      
                      {/* Section Index switcher dock */}
                      <div className="flex items-center gap-1.5 overflow-x-auto max-w-full scrollbar-none flex-nowrap">
                        {mockQuests.map((questSec, qIdx) => {
                          const isCurrent = mockCurrentIndex === qIdx;
                          const hasAnswers = questSec.questions.some(q => mockAnswers[q.id]?.trim());
                          return (
                            <button
                              key={questSec.id}
                              onClick={() => {
                                setMockCurrentIndex(qIdx);
                                triggerSpeak(
                                  `Navigated to Section: ${questSec.chapter}.`,
                                  `Chuyển sang phần thi tiếp theo: ${questSec.chapter}. con bấm trỏ chuột bám mắt liên tục nha!`
                                );
                              }}
                              className={`px-3 py-1 font-mono text-[10px] rounded transition-all whitespace-nowrap cursor-pointer ${
                                isCurrent
                                  ? "bg-amber-500 text-slate-950 font-black"
                                  : hasAnswers
                                    ? "bg-cyan-950 text-cyan-300 border border-cyan-800/60"
                                    : "bg-slate-950 text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              Phần {qIdx + 1}
                            </button>
                          );
                        })}
                      </div>

                      {/* Giant ticking Timer */}
                      <div className={`px-4 py-1.5 rounded-lg font-mono text-sm font-black border tracking-wider flex items-center justify-center gap-1.5 shrink-0 ${
                        mockTimeRemaining < 300
                          ? "bg-red-950/40 text-red-400 border-red-500 animate-pulse"
                          : "bg-slate-950 text-amber-400 border-slate-800"
                      }`}>
                        <span>⏱️</span>
                        <span>{timeStr}</span>
                      </div>
                    </div>

                    {/* Left Column: Academic Passage view */}
                    <div className={`lg:col-span-12 xl:col-span-7 border p-5 rounded-2xl shadow-inner max-h-[640px] overflow-y-auto space-y-4 text-left transition-all duration-200 ${
                      isRealExamMode
                        ? "bg-white border-neutral-400 text-black shadow-none font-sans"
                        : "bg-slate-900/40 border-slate-850 text-slate-100"
                    }`}>
                      <div className={`border-b pb-2.5 flex items-center justify-between ${
                        isRealExamMode ? "border-neutral-200" : "border-slate-950"
                      }`}>
                        <span className={`text-[10px] font-mono border px-2.5 py-1 rounded font-black uppercase tracking-widest leading-none ${
                          isRealExamMode
                            ? "bg-neutral-100 border-neutral-300 text-neutral-800"
                            : "bg-amber-950 text-amber-300 border-amber-805"
                        }`}>
                          {activeMockQuest.chapter}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 leading-none">CAMBRIDGE AUTHENTIC TEXT</span>
                      </div>

                      <h3 className={`text-base font-extrabold uppercase font-mono tracking-tight ${
                        isRealExamMode ? "text-black" : "text-slate-100"
                      }`}>
                        {activeMockQuest.title}
                      </h3>

                      <hr className={isRealExamMode ? "border-neutral-200" : "border-slate-850"} />

                      {/* Display the reading or listening excerpt cleanly */}
                      {mockSelectedType === "listening" ? (
                        <div className="space-y-4">
                          {/* Tactile tape cassette player */}
                          <div className={`p-4 rounded-xl border-2 flex flex-col space-y-4 transition-all select-none ${
                            isRealExamMode
                              ? "bg-neutral-50 border-neutral-400 text-black shadow-none"
                              : "bg-slate-950/95 border-cyan-500/30 text-slate-100"
                          }`}>
                            <div className="flex items-center justify-between border-b pb-2 border-neutral-300 dark:border-slate-800">
                              <span className={`text-[10px] font-mono font-extrabold tracking-wider ${
                                isRealExamMode ? "text-neutral-600" : "text-cyan-400"
                              }`}>
                                IELTS DECK TAPE-COCKPIT V5
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className={`inline-block h-2 w-2 rounded-full ${listeningPlaying ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"}`} />
                                <span className="text-[9px] font-mono text-neutral-400">
                                  {listeningPlaying ? "PLAYING" : "STOPPED"}
                                </span>
                              </div>
                            </div>

                            {/* Tactile tape graphic */}
                            <div className={`p-3.5 rounded-xl border flex flex-col items-center justify-center relative overflow-hidden ${
                              isRealExamMode
                                ? "bg-white border-neutral-350 text-black"
                                : "bg-slate-900/40 border-slate-800"
                            }`}>
                              <div className="w-48 h-24 bg-neutral-800 rounded-lg p-2.5 flex flex-col justify-between border-2 border-neutral-700 shadow-xl relative text-neutral-300">
                                <div className="bg-neutral-900 h-10 rounded border border-neutral-700 flex items-center justify-center p-1">
                                  <div className="flex justify-between w-full px-4 items-center">
                                    <div className="relative">
                                      <motion.div
                                        animate={listeningPlaying ? { rotate: 360 } : {}}
                                        transition={{ repeat: Infinity, ease: "linear", duration: 3 }}
                                        className="w-8 h-8 rounded-full border border-dashed border-neutral-500 flex items-center justify-center"
                                      >
                                        <div className="w-2.5 h-2.5 bg-neutral-650 rounded-full" />
                                      </motion.div>
                                    </div>
                                    <span className="text-[7px] font-mono text-cyan-405 select-none animate-pulse">MOCK-TAPE</span>
                                    <div className="relative">
                                      <motion.div
                                        animate={listeningPlaying ? { rotate: 360 } : {}}
                                        transition={{ repeat: Infinity, ease: "linear", duration: 3 }}
                                        className="w-8 h-8 rounded-full border border-dashed border-neutral-500 flex items-center justify-center"
                                      >
                                        <div className="w-2.5 h-2.5 bg-neutral-650 rounded-full" />
                                      </motion.div>
                                    </div>
                                  </div>
                                </div>
                                <div className="bg-gradient-to-r from-cyan-600 to-amber-500 text-[8px] text-slate-950 font-black font-mono py-0.5 px-2 rounded text-center tracking-wider max-w-[120px] mx-auto select-none uppercase leading-none">
                                  MOCK TEST GIANG
                                </div>
                              </div>

                              <div className="w-full mt-3 space-y-1">
                                <div className="flex justify-between text-[9px] font-mono text-neutral-500">
                                  <span>{listeningPlaying ? "PLAY ACTIVE" : "0:00"}</span>
                                  <span>{listeningProgress}% READ</span>
                                </div>
                                <div className="w-full bg-neutral-300 dark:bg-slate-950 rounded-full h-1.5 overflow-hidden">
                                  <div 
                                    className="h-full transition-all duration-300 bg-gradient-to-r from-cyan-500 to-emerald-400"
                                    style={{ width: `${listeningProgress}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            {/* Deck controls */}
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-neutral-150 dark:bg-slate-950/60 p-2.5 rounded-xl border border-neutral-200 dark:border-slate-850">
                              <div className="flex items-center gap-2">
                                {!listeningPlaying ? (
                                  <button
                                    onClick={() => {
                                      if (window.speechSynthesis.paused && listeningUtteranceRef.current) {
                                        resumeListeningAudio();
                                      } else {
                                        startListeningAudio(activeMockQuest.passage);
                                      }
                                    }}
                                    className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-mono font-black rounded-lg transition-all active:scale-90 flex items-center gap-1 cursor-pointer select-none uppercase leading-none"
                                  >
                                    ▶️ Play
                                  </button>
                                ) : (
                                  <button
                                    onClick={pauseListeningAudio}
                                    className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-405 text-slate-950 text-xs font-mono font-black rounded-lg transition-all active:scale-90 flex items-center gap-1 cursor-pointer select-none uppercase leading-none"
                                  >
                                    ⏸️ Pause
                                  </button>
                                )}
                                <button
                                  onClick={stopListeningAudio}
                                  className="px-3.5 py-1.5 bg-red-600/15 hover:bg-red-600/25 border border-red-500/50 text-red-500 dark:text-red-400 text-xs font-mono font-bold rounded-lg transition-all active:scale-90 flex items-center gap-1 cursor-pointer select-none uppercase leading-none"
                                >
                                  ⏹️ Stop
                                </button>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <span className="text-[9px] font-mono text-neutral-500">TỐC ĐỘ:</span>
                                {[0.8, 1.0, 1.2].map((rate) => (
                                  <button
                                    key={rate}
                                    onClick={() => {
                                      setListeningRate(rate);
                                      if (listeningPlaying) {
                                        startListeningAudio(activeMockQuest.passage);
                                      }
                                    }}
                                    className={`px-2 py-1 text-[9px] font-mono rounded cursor-pointer ${
                                      listeningRate === rate
                                        ? "bg-slate-950 dark:bg-slate-800 text-amber-400 font-extrabold border border-amber-500/30"
                                        : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-200 dark:hover:bg-slate-900"
                                    }`}
                                  >
                                    {rate}x
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="border-t pt-3 border-neutral-200 dark:border-slate-850 flex items-center justify-between">
                              <span className="text-[10px] font-sans text-neutral-400">Mỏ neo bám chữ (Ẩn theo đúng thể lệ thi thật IDP/BC):</span>
                              <button
                                onClick={() => setRevealListeningTranscript(prev => !prev)}
                                className={`px-3 py-1 font-mono text-[9px] font-bold rounded cursor-pointer transition-all ${
                                  revealListeningTranscript 
                                    ? "bg-cyan-500 text-slate-950 font-black" 
                                    : "bg-neutral-200 dark:bg-slate-900 text-neutral-500 hover:text-neutral-700"
                                }`}
                              >
                                {revealListeningTranscript ? "🙈 ẨN PHỤ ĐỀ" : "👁️ HIỆN PHỤ ĐỀ"}
                              </button>
                            </div>

                            {revealListeningTranscript && (
                              <div 
                                className={`whitespace-pre-wrap leading-relaxed font-sans text-xs border-t pt-3 select-text ${
                                  isRealExamMode ? "text-neutral-800" : "text-slate-300"
                                }`}
                                dangerouslySetInnerHTML={{ __html: activeMockQuest.passage }}
                                onClick={(e) => {
                                  const target = e.target as HTMLElement;
                                  if (target.classList.contains("visual-anchor")) {
                                    const word = target.getAttribute("data-word") || target.innerText;
                                    handleAnchorClick(word);
                                  }
                                }}
                              />
                            )}
                          </div>
                        </div>
                      ) : (
                        <div 
                          className={`font-sans text-xs leading-relaxed select-text whitespace-pre-wrap font-sans transition-all ${
                            isRealExamMode ? "text-neutral-900" : "text-slate-200"
                          }`}
                          dangerouslySetInnerHTML={{ __html: activeMockQuest.passage }}
                          onClick={(e) => {
                            const target = e.target as HTMLElement;
                            if (target.classList.contains("visual-anchor")) {
                              const word = target.getAttribute("data-word") || target.innerText;
                              handleAnchorClick(word);
                            }
                          }}
                        />
                      )}
                    </div>

                    {/* Right Column: Interactive Exam Sheet Inputs */}
                    <div className="lg:col-span-12 xl:col-span-5 bg-slate-905 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between max-h-[640px] overflow-y-auto shadow-inner space-y-4 text-left">
                      <div className="space-y-4">
                        <div className="border-b border-slate-950 pb-2">
                          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block leading-none">BẢNG LÀM BÀI TRỰC TUYẾN:</span>
                          <span className="text-xs font-semibold text-slate-300 mt-1 block leading-normal">Điền đáp án cho {activeMockQuest.questions.length} mục tiêu bên dưới:</span>
                        </div>

                        <div className="space-y-3.5 pr-1">
                          {activeMockQuest.questions.map((q) => {
                            const val = mockAnswers[q.id] || "";
                            
                            // Let's draw inputs or options for each type
                            return (
                              <div key={q.id} className="bg-slate-950 border border-slate-850/60 rounded-xl p-3.5 space-y-2">
                                <div className="text-xs font-mono text-amber-300 font-bold flex items-center gap-1">
                                  <span>🚀 TARGET: {q.id.toUpperCase()}</span>
                                  <span className="text-[9px] uppercase bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded leading-none font-normal">
                                    {q.type.toUpperCase()}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-200 font-sans leading-relaxed">{q.text}</p>

                                <hr className="border-slate-900" />

                                {q.options && q.options.length > 0 ? (
                                  <div className="grid grid-cols-1 gap-1.5">
                                    {q.options.map((opt) => {
                                      const isSel = val === opt;
                                      return (
                                        <button
                                          key={opt}
                                          onClick={() => {
                                            setMockAnswers(prev => ({ ...prev, [q.id]: opt }));
                                          }}
                                          className={`w-full text-left px-3 py-1.5 rounded-lg font-sans text-xs transition-colors flex items-center justify-between border cursor-pointer ${
                                            isSel
                                              ? "bg-amber-500/10 border-amber-500 text-amber-300 font-semibold"
                                              : "bg-slate-900/40 border-slate-850 text-slate-450 hover:bg-slate-900 hover:text-slate-200"
                                          }`}
                                        >
                                          <span>{opt}</span>
                                          {isSel && <Check size={11} className="text-amber-400 font-bold" />}
                                        </button>
                                      );
                                    })}
                                  </div>
                                ) : (
                                  <input
                                    type="text"
                                    placeholder="Điền đáp án từ khóa (Ví dụ: skyscrapers)..."
                                    value={val}
                                    onChange={(e) => {
                                      setMockAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
                                    }}
                                    className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 rounded-lg p-2 text-xs font-mono placeholder:text-slate-705 text-white focus:outline-none transition-colors"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Submit controls */}
                      <div className="pt-3 border-t border-slate-950 flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              if (mockCurrentIndex > 0) setMockCurrentIndex(prev => prev - 1);
                            }}
                            disabled={mockCurrentIndex === 0}
                            className="bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-850 px-3 py-1.5 rounded-lg text-xs disabled:opacity-30 cursor-pointer"
                          >
                            PHẦN TRƯỚC
                          </button>
                          <button
                            onClick={() => {
                              if (mockCurrentIndex < mockQuests.length - 1) setMockCurrentIndex(prev => prev + 1);
                            }}
                            disabled={mockCurrentIndex === mockQuests.length - 1}
                            className="bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-850 px-3 py-1.5 rounded-lg text-xs disabled:opacity-30 cursor-pointer"
                          >
                            PHẦN TIẾP
                          </button>
                        </div>

                        <button
                          onClick={handleAutoSubmitMock}
                          className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black px-5 py-2 rounded-lg text-xs hover:from-amber-400 hover:to-orange-400 transition-all uppercase cursor-pointer"
                        >
                          NỘP BÀI THI THỬ
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })()}
            </motion.div>
          ) : currentScreen === "lobby" ? (
            
            <motion.div
              key="lobby"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              {/* Simplified Tab selection layout like a high-end app navigation bar */}
              <div id="lobby-navigation-bar" className="flex items-center justify-between border-b border-slate-800/80 bg-slate-950/60 p-1.5 rounded-xl w-full gap-2 overflow-x-auto scrollbar-none flex-nowrap shrink-0 shadow-lg">
                <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto scrollbar-none flex-1">
                  <button
                    onClick={() => {
                      setActiveTab("ielts");
                      triggerSpeak(
                        "Opened your licensed Cambridge IELTS question database.",
                        "Đã mở kho đề IELTS Cambridge bản quyền của con."
                      );
                    }}
                    className={`px-3 py-2 text-[10px] sm:text-xs font-bold font-mono rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeTab === "ielts"
                        ? "bg-cyan-500 text-slate-950 shadow-md font-black"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                    }`}
                  >
                    🎯 KHO ĐỀ
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("uplink");
                      triggerSpeak(
                        "Custom document uplink hangar has opened. Drop your study material here.",
                        "Phòng nạp tài liệu tự chiến đấu đã mở. Bạn có thể thả tài liệu trường Vinschool vào đây."
                      );
                    }}
                    className={`px-3 py-2 text-[10px] sm:text-xs font-bold font-mono rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeTab === "uplink"
                        ? "bg-cyan-500 text-slate-950 shadow-md font-black"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                    }`}
                  >
                    🚀 TỰ NẠP TÀI LIỆU
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("search");
                      triggerSpeak(
                        "Academic anchor lookup opened. Double click key phrases or select text to decode.",
                        "Hộp quét bẻ khóa từ học thuật. Bôi đen từ khóa để bẻ khóa ngay."
                      );
                    }}
                    className={`px-3 py-2 text-[10px] sm:text-xs font-bold font-mono rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeTab === "search"
                        ? "bg-cyan-500 text-slate-950 shadow-md font-black"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                    }`}
                  >
                    💡 TỪ ĐIỂN MỎ NEO
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("chat");
                      triggerSpeak(
                        "AI IELTS Sniper Simulator core intelligence activated. Ask Giang anything or speak openly now.",
                        "Bộ não cố vấn học thuật AI Gemini đã kích hoạt. Giang có thể hỏi cách dùng app hoặc trò chuyện thỏa thích."
                      );
                    }}
                    className={`px-3 py-2 text-[10px] sm:text-xs font-bold font-mono rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeTab === "chat"
                        ? "bg-cyan-500 text-slate-950 shadow-md font-black"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                    }`}
                  >
                    🤖 CỐ VẤN AI
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("warmup");
                      triggerSpeak(
                        "ADHD reaction warmup match game active. Match the synonyms to charge up your score!",
                        "Cơ chế luyện phản xạ ADHD tốc độ đã được kích hoạt. Hãy chọn từ đồng nghĩa đúng để sạc pin bộ não nhé"
                      );
                    }}
                    className={`px-3 py-2 text-[10px] sm:text-xs font-bold font-mono rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                      activeTab === "warmup"
                        ? "bg-cyan-500 text-slate-950 shadow-md font-black"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
                    }`}
                  >
                    🎮 KHỞI ĐỘNG ADHD
                  </button>
                </div>

                <div className="flex items-center shrink-0 pl-2 border-l border-slate-800/80 gap-1.5 flex-nowrap">
                  <button
                    onClick={() => {
                      setShowResetModal(true);
                      triggerSpeak(
                        "Activating ADHD deep breathing oxygen protocol.",
                        "Kích hoạt quy trình sạc lại bình oxy giảm stress cho Giang."
                      );
                    }}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-[10px] sm:text-xs font-extrabold px-3 py-2 rounded-lg active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap shadow-md shadow-amber-950/25 animate-pulse"
                    title="Cứu trợ nhịp thở xả stress"
                  >
                    <Wind size={12} />
                    <span>SẠC OXY</span>
                  </button>

                  <button
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                      triggerSpeak("Scrolling smoothly back to the top.", "Đã quay về đầu trang rồi con dâu!");
                    }}
                    className="bg-slate-900/80 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 font-mono text-[10px] sm:text-xs font-extrabold px-3 py-2 rounded-lg border border-slate-800/55 hover:border-cyan-500/30 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    title="Quay lại đầu trang"
                  >
                    <ArrowUp size={12} className="text-cyan-400 animate-bounce" />
                    <span>ĐẦU TRANG</span>
                  </button>
                </div>
              </div>

              {/* TABS 1: Grid list of raw Cambridge IELTS Chunks divided into Sub-tabs */}
              {activeTab === "ielts" && (
                <div className="space-y-4">
                  
                  {/* Styled Segmented Sub-tabs Controls */}
                  <div className="flex bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 overflow-x-auto scrollbar-none gap-2 shrink-0">
                    <button
                      onClick={() => {
                        setIeltsSubTab("reading");
                        triggerSpeak(
                          "Switched to Cambridge Reading targets. Master academic clauses with sub-sentence filters, Giang!",
                          "Đã chuyển sang phân mục Cam Reading. Có 10 đề thi băm nhỏ bọc sẵn mỏ neo từ vựng đang chờ Giang!"
                        );
                      }}
                      className={`flex-1 py-2 px-3 text-[11px] sm:text-xs font-bold font-mono rounded-lg transition-all text-center whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5 ${
                        ieltsSubTab === "reading"
                          ? "bg-cyan-500 text-slate-950 shadow-md font-black"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/60"
                      }`}
                    >
                      <span>📖 LUYỆN ĐỌC / READING ({questsData.filter(q => q.id.includes("-r") || q.chapter.toLowerCase().includes("reading")).length} Đề)</span>
                    </button>

                    <button
                      onClick={() => {
                        setIeltsSubTab("listening");
                        triggerSpeak(
                          "Switched to Cambridge Listening targets. Focus on structural gap-fills!",
                          "Đã chuyển sang phân mục Cam Listening. Hãy đeo tai nghe và sạc pin phản xạ âm thanh nhé con!"
                        );
                      }}
                      className={`flex-1 py-2 px-3 text-[11px] sm:text-xs font-bold font-mono rounded-lg transition-all text-center whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5 ${
                        ieltsSubTab === "listening"
                          ? "bg-cyan-500 text-slate-950 shadow-md font-black"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/60"
                      }`}
                    >
                      <span>🎧 LUYỆN NGHE / LISTENING ({questsData.filter(q => q.id.includes("-l") || q.chapter.toLowerCase().includes("listening")).length} Đề)</span>
                    </button>

                    <button
                      onClick={() => {
                        setIeltsSubTab("mock");
                        triggerSpeak(
                          "Activated full scale academic mock simulation room. Prepare for timed assessment!",
                          "Hộp thi thử đầy đủ Cambridge Mock Exam. Giang có thể làm liên hoàn các đề, căn chuẩn 60 phút!"
                        );
                      }}
                      className={`flex-1 py-2 px-3 text-[11px] sm:text-xs font-bold font-mono rounded-lg transition-all text-center whitespace-nowrap cursor-pointer flex items-center justify-center gap-1.5 ${
                        ieltsSubTab === "mock"
                          ? "bg-amber-500 text-slate-950 shadow-md font-black"
                          : "text-slate-400 hover:text-slate-200 hover:bg-slate-950/60"
                      }`}
                    >
                      <span>🏆 THI THỬ THẬT / MOCK EXAM</span>
                    </button>
                  </div>

                  {/* Sub-tab 1: Reading OR Sub-tab 2: Listening */}
                  {(ieltsSubTab === "reading" || ieltsSubTab === "listening") && (
                    <div className="space-y-4">
                      
                      {/* Interactive Header Descriptor */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-2">
                        <div>
                          <h2 className="text-xs uppercase tracking-widest font-mono text-cyan-400 font-extrabold flex items-center gap-1.5">
                            {ieltsSubTab === "reading" ? <BookOpen size={14} /> : <Volume2 size={14} />}
                            CHIẾN TRƯỜNG {ieltsSubTab.toUpperCase()} CAMBRIDGE
                          </h2>
                          <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                            {ieltsSubTab === "reading"
                              ? "Chọn các đoạn băm nhỏ (chunking) từ đề tài có sẵn để chinh phục lập luận đọc bài học thuật"
                              : "Đeo tai nghe chất lượng cao, sạc pin tập trung để nghe và điền từ khóa khớp thời gian"}
                          </p>
                        </div>
                        
                        <div className="text-[10px] sm:text-xs font-mono bg-slate-900 px-2.5 py-1 rounded border border-slate-800 text-slate-400">
                          🔥 Sẵn có: <span className="text-cyan-400 font-bold">10 đề thi chuẩn cấu trúc</span>
                        </div>
                      </div>

                      {/* Question types selection as requested (Giang có thể lựa chọn dạng bài phù hợp nhất để làm) */}
                      <div className="bg-slate-900/60 border border-slate-800/80 p-3.5 rounded-xl space-y-2">
                        <div className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-wider flex items-center gap-1">
                          <Target size={11} className="text-cyan-400 animate-pulse" />
                          <span>Giang lựa chọn DẠNG BÀI PHÙ HỢP NHẤT để tập trung rèn luyện:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { id: "all", label: "✨ Tất cả dạng bài" },
                            { id: "tfng", label: "⚖️ Phán quyết (True/False/Not Given)" },
                            { id: "input", label: "🎯 Bắn tỉa điền chữ (Fill-gaps)" },
                            { id: "matching", label: "🏰 Kiến trúc liên kết (Classify/Matching)" },
                            { id: "mcq", label: "⚡ Trắc nghiệm loại trừ (MCQs)" }
                          ].map(btn => {
                            // Filter buttons relevant to active sub-tab (e.g., listening doesn't do paragraph matching headers as often, but let's keep it complete)
                            const isAct = filteredType === btn.id;
                            return (
                              <button
                                key={btn.id}
                                onClick={() => {
                                  setFilteredType(btn.id as any);
                                  triggerSpeak(
                                    `Selected ${btn.label.slice(3)} filter.`,
                                    `Đã chọn lọc dạng bài: ${btn.label.slice(3)}`
                                  );
                                }}
                                className={`px-2.5 py-1 text-[10px] font-mono rounded-full border transition-all cursor-pointer ${
                                  isAct
                                    ? "bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-lg"
                                    : "bg-slate-950 text-slate-400 border-slate-850 hover:text-slate-200"
                                }`}
                              >
                                {btn.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Filter quests Data dynamically */}
                      {(() => {
                        const filteredQuestsList = questsData.filter((quest) => {
                          const isReading = quest.id.includes("-r") || quest.chapter.toLowerCase().includes("reading");
                          const isListening = quest.id.includes("-l") || quest.chapter.toLowerCase().includes("listening");
                          
                          if (ieltsSubTab === "reading" && !isReading) return false;
                          if (ieltsSubTab === "listening" && !isListening) return false;

                          if (filteredType === "all") return true;
                          return quest.questions.some(q => q.type === filteredType);
                        });

                        const displayCustomList = customQuests.filter((quest) => {
                          const isReading = quest.id.includes("-r") || quest.chapter.toLowerCase().includes("reading") || quest.arena === "judge";
                          const isListening = quest.id.includes("-l") || quest.chapter.toLowerCase().includes("listening") || quest.arena === "sniper" || quest.arena === "architect";
                          
                          if (ieltsSubTab === "reading" && !isReading) return false;
                          if (ieltsSubTab === "listening" && !isListening) return false;
                          
                          if (filteredType === "all") return true;
                          return quest.questions.some(q => q.type === filteredType);
                        });

                        if (filteredQuestsList.length === 0 && displayCustomList.length === 0) {
                          return (
                            <div className="p-8 text-center bg-slate-900/40 border border-slate-800 rounded-xl space-y-2">
                              <AlertTriangle size={24} className="text-amber-500 mx-auto" />
                              <p className="text-xs font-mono text-slate-400">Không tìm thấy kho quân nhu tương thức với dạng bài đã lọc.</p>
                              <button
                                onClick={() => setFilteredType("all")}
                                className="text-[10px] bg-slate-950 border border-cyan-800 text-cyan-300 px-3 py-1 rounded"
                              >
                                Hiển thị Tất Cả Các Dạng Đề
                              </button>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {filteredQuestsList.map((quest) => (
                                <div
                                  key={quest.id}
                                  onClick={() => {
                                    setSelectedQuest(quest);
                                    setCurrentScreen("arena");
                                    setActiveArea(quest.arena);
                                    setUserAnswers({});
                                    setEvalResult({});
                                    setTrialCount({});
                                    triggerSpeak(
                                      `Syncing ${ieltsSubTab} passage: ${quest.title}. There are ${quest.questions.length} targeting elements!`,
                                      `Đồng hóa bài học: ${quest.title}. Có ${quest.questions.length} mục tiêu cần chinh phục rồi Giang dâu!`
                                    );
                                  }}
                                  className="bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 p-4 rounded-xl cursor-pointer transition-all shadow hover:shadow-cyan-950/40 group flex flex-col justify-between min-h-[140px]"
                                >
                                  <div>
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-[9px] uppercase font-mono bg-cyan-950 text-cyan-300 border border-cyan-850 px-2 py-0.5 rounded font-extrabold">
                                        {quest.chapter}
                                      </span>
                                      <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                                        <Trophy size={10} className="text-amber-500" /> Mode: {quest.arena.toUpperCase()}
                                      </span>
                                    </div>
                                    
                                    <h3 className="text-sm font-semibold font-sans text-slate-100 group-hover:text-cyan-300 transition-colors">
                                      {quest.title}
                                    </h3>
                                  </div>

                                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-950 text-[11px] text-slate-500 font-mono">
                                    <span className="flex items-center gap-1">
                                      <Flame size={11} className="text-orange-500" />
                                      {quest.questions.length} Mục tiêu bắn tỉa
                                    </span>
                                    <span className="text-cyan-400 group-hover:translate-x-1 transition-transform flex items-center gap-0.5 font-bold">
                                      KHAI HỎA <ChevronRight size={12} />
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Custom uploaded documents list for appropriate subtab */}
                            {displayCustomList.length > 0 && (
                              <div className="border-t border-slate-900 pt-3 mt-2">
                                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider block mb-2 leading-none">
                                  📂 Trận địa nạp tài liệu riêng của Giang ({displayCustomList.length}):
                                </span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {displayCustomList.map((quest) => (
                                    <div
                                      key={quest.id}
                                      onClick={() => {
                                        setSelectedQuest(quest);
                                        setCurrentScreen("arena");
                                        setActiveArea(quest.arena);
                                        setUserAnswers({});
                                        setEvalResult({});
                                        setTrialCount({});
                                        triggerSpeak(
                                          `Opening custom loaded battlefield: ${quest.title}.`,
                                          `Mở trận địa tài liệu tự nạp của con: ${quest.title}.`
                                        );
                                      }}
                                      className="bg-slate-900/90 hover:bg-slate-900 border border-amber-950/60 hover:border-amber-500/50 p-4 rounded-xl cursor-pointer transition-all shadow flex flex-col justify-between min-h-[140px] group"
                                    >
                                      <div>
                                        <div className="flex items-center justify-between mb-2">
                                          <span className="text-[9px] uppercase font-mono bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded font-extrabold">
                                            {quest.chapter}
                                          </span>
                                          <span className="text-[10px] font-mono text-amber-500">
                                            ONLINE MODE
                                          </span>
                                        </div>
                                        
                                        <h3 className="text-sm font-semibold font-sans text-slate-100 group-hover:text-amber-300 transition-colors">
                                          {quest.title}
                                        </h3>
                                      </div>

                                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-950 text-[11px] text-slate-500 font-mono">
                                        <span className="text-amber-500">Ready</span>
                                        <span className="text-amber-400 group-hover:translate-x-1 transition-transform flex items-center gap-0.5 font-bold">
                                          KHAI HỎA <ChevronRight size={12} />
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Sub-tab 3: Mock Exam Simulator Room Settings */}
                  {ieltsSubTab === "mock" && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
                      
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950 rounded-xl shadow-lg">
                          <Trophy size={24} className="animate-pulse" />
                        </div>
                        <div className="space-y-1">
                          <h2 className="text-sm uppercase tracking-wider font-mono text-amber-400 font-black">
                            🏆 CHẾ ĐỘ PHÒNG THI THẬT CAMBRIDGE SIMULATION
                          </h2>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Trải nghiệm phòng kiểm tra áp lực thời gian thực, tổng hợp trọn bộ 10 sections liên hoàn giúp Giang bồi dưỡng sức bền tinh thần thần sầu vô cực!
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Selector A: Reading Mock */}
                        <div
                          onClick={() => {
                            setMockSelectedType("reading");
                            triggerSpeak(
                              "Selected full academic Reading bundle exam, 3 passages with timed constraints.",
                              "Đã chọn đề thi thử Reading học thuật đầy đủ. Cấu trúc chuẩn phòng thi 60 phút!"
                            );
                          }}
                          className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between h-[120px] ${
                            mockSelectedType === "reading"
                              ? "bg-slate-950 border-amber-500/80 shadow-md shadow-amber-950/20"
                              : "bg-slate-950/40 border-slate-850 hover:border-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold text-slate-300">📖 IELTS READING SUITE</span>
                            {mockSelectedType === "reading" && <span className="bg-amber-500 text-slate-950 text-[9px] font-black font-mono px-2 py-0.5 rounded">CHỌN THI ĐỀ NÀY</span>}
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-400 font-sans mt-1">Làm bài liên hoàn các Passage bài đọc. Cân chuẩn thời gian.</p>
                            <span className="text-[10px] font-mono text-cyan-400 mt-2 block">Cơ cấu: 10 Passages liên tục - 20 Mục tiêu</span>
                          </div>
                        </div>

                        {/* Selector B: Listening Mock */}
                        <div
                          onClick={() => {
                            setMockSelectedType("listening");
                            triggerSpeak(
                              "Selected full academic Listening bundle exam. Ten full sections covering academic lectures.",
                              "Đã chọn đề thi thử Listening đầy đủ. Cả 10 sections nghe liên thục không ngừng nghỉ!"
                            );
                          }}
                          className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between h-[120px] ${
                            mockSelectedType === "listening"
                              ? "bg-slate-950 border-amber-500/80 shadow-md shadow-amber-950/20"
                              : "bg-slate-950/40 border-slate-850 hover:border-slate-800"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono font-bold text-slate-300">🎧 IELTS LISTENING SUITE</span>
                            {mockSelectedType === "listening" && <span className="bg-amber-500 text-slate-950 text-[9px] font-black font-mono px-2 py-0.5 rounded">CHỌN THI ĐỀ NÀY</span>}
                          </div>
                          <div>
                            <p className="text-[11px] text-slate-400 font-sans mt-1">Bốc băng ghi âm liên tiếp từ Section 1 tới Section 10 tự động điền từ khuyết.</p>
                            <span className="text-[10px] font-mono text-emerald-400 mt-2 block">Cơ cấu: 10 Sections nghe - 20 Mục tiêu</span>
                          </div>
                        </div>
                      </div>

                      {/* Rules summary styled cleanly */}
                      <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 text-xs space-y-2 font-mono">
                        <div className="text-amber-450 font-bold uppercase tracking-wide border-b border-slate-800 pb-1 flex items-center gap-1">
                          👑 QUY CHẾ PHÒNG THI CHO GIANG VINSCHOOL:
                        </div>
                        <ul className="list-disc pl-4 space-y-1.5 text-[11px] text-slate-300">
                          <li>Thời gian đính kèm: <strong className="text-white">60 phút (3600 giây)</strong> chạy ngược.</li>
                          <li>Tự động chấm điểm (Auto-grading) và quy đổi sang <strong className="text-cyan-400">Band IELTS 9.0 chuẩn</strong>.</li>
                          <li>Chế Đồ Thi Thật: Sẽ ẩn sạch gợi ý, mẹo check-var và mỏ neo bôi sáng để Giang tự lực làm bài tối hảo.</li>
                          <li>Khi hoàn thành, Giang sẽ được nhận lời phê, phân tích logic chi tiết dưới dạng thư cá nhân thân thiện.</li>
                        </ul>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-950 flex-wrap gap-2 text-left">
                        <div className="text-[10px] font-mono text-slate-500">
                          TARGET TEST: <span className="text-amber-400 uppercase font-bold">{mockSelectedType.toUpperCase()} SIMULATOR</span>
                        </div>
                        <button
                          onClick={() => {
                            setMockAnswers({});
                            setMockScoreResult(null);
                            setMockCurrentIndex(0);
                            setMockTimeRemaining(3600); // 60 mins
                            setIsFullMockMode(true);
                            triggerSpeak(
                              "Full ielts mock simulator started. Stay perfectly focused. Good luck Giang!",
                              "Bộ não phòng thi thử đã kích hoạt. 60 phút tập trung cao độ làm bài xuất phát rồi nhé Giang yêu ơi!"
                            );
                          }}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black font-mono text-xs px-6 py-2.5 rounded-lg active:scale-95 transition-all text-center uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950/30 cursor-pointer"
                        >
                          🚀 BẮT ĐẦU VẬN HÀNH THI THỰC <ArrowRight size={14} />
                        </button>
                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* TABS 2: Rich Material Uplink Dropzone divided into subtabs */}
              {activeTab === "uplink" && (
                <div className="space-y-4">
                  
                  {/* Styled subtabs controls for Uplink */}
                  <div className="flex bg-slate-900/90 p-1 rounded-lg border border-slate-800 gap-1 mb-4">
                    <button
                      onClick={() => {
                        setUplinkSubTab("upload");
                        triggerSpeak("Ready to ingest new academic materials. Drag and drop your notes!", "Hãy nạp thêm tài liệu học tập mới để ứng dụng tự sinh bẫy Cambridge tối ưu con nhé.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center whitespace-nowrap cursor-pointer ${
                        uplinkSubTab === "upload"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      🚀 NẠP VĂN BẢN / UPLOAD NEW
                    </button>
                    <button
                      onClick={() => {
                        setUplinkSubTab("library");
                        triggerSpeak("Opened Giang's personal uploaded materials hangar.", "Mở Kho tài liệu tự nạp của Giang. Nơi con ôn tập mọi bẫy từ vựng riêng biệt.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center whitespace-nowrap cursor-pointer ${
                        uplinkSubTab === "library"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      📚 THƯ TIÊU/ LIBRARY TRẬN ĐỊA ({customQuests.length})
                    </button>
                  </div>

                  {uplinkSubTab === "upload" && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5 text-left">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <h2 className="text-sm uppercase tracking-wider font-mono text-cyan-400 font-extrabold flex items-center gap-1.5">
                            <Upload size={16} /> CẤU TRÚC DỮ LIỆU TỰ NẠP (CUSTOM UPLINK)
                          </h2>
                          <button
                            onClick={() => setShowUplinkTemplate(!showUplinkTemplate)}
                            className="text-[10px] bg-slate-950 hover:bg-slate-850 border border-cyan-800/60 hover:border-cyan-450 text-cyan-350 px-2.5 py-1 rounded-md font-mono font-bold transition-all flex items-center gap-1 cursor-pointer"
                          >
                            💡 {showUplinkTemplate ? "ẨN TEMPLATE" : "XEM TEMPLATE MẪU"}
                          </button>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          Giang có thể kéo thả tệp ghi chú <code className="text-cyan-300 bg-slate-950 px-1 py-0.5 rounded font-mono">.TXT</code>, <code className="text-cyan-300 bg-slate-950 px-1 py-0.5 rounded font-mono">.MD</code> hoặc Dán Đọc Hiểu bất kỳ văn bản học thuật nào để ứng dụng tự sinh bọc bẫy mỏ neo của bài nhé con.
                        </p>

                        {showUplinkTemplate && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="bg-slate-950 border border-cyan-800/40 rounded-xl p-4 space-y-3 font-mono text-xs overflow-hidden text-left"
                          >
                            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                              <span className="text-cyan-400 font-bold flex items-center gap-1 text-[11px]">
                                💡 ĐỊNH DẠNG TÀI LIỆU CHUẨN ĐỂ ĐẠT ĐIỂM CAO
                              </span>
                              <button 
                                onClick={() => setShowUplinkTemplate(false)}
                                className="text-[9px] text-slate-500 hover:text-slate-300 underline"
                              >
                                [đóng lại]
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-300 leading-relaxed">
                              Sử dụng công nghệ <strong className="text-cyan-400 font-extrabold">AI Sniper Simulator</strong>, Giang nạp văn bản sẽ tự dán bẫy True/False/Not given cùng điền chữ khuyết siêu tốc:
                            </p>
                            <div className="space-y-2 text-[10px] text-left">
                              <div>
                                <span className="text-amber-400 font-bold block">1. ĐỘ DÀI TỐI ƯU</span>
                                Khoảng 150 - 800 từ (2 đến 4 đoạn văn academic).
                              </div>
                              <div>
                                <span className="text-amber-400 font-bold block">2. ĐỊNH DẠNG VĂN BẢN (Ví dụ)</span>
                                <pre className="bg-slate-900 border border-slate-800 p-2.5 rounded text-[9px] text-slate-400 overflow-x-auto leading-normal">
{`# Climate Change Solutions
The transition to sustainable energy has accelerated globally...
`}
                                </pre>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setUploadTitle("Giang Academic Target Demo");
                                setUploadText(`# The Cognitive Impact of High-Stimulus Environments in Exam Prep
Modern scientific research suggests that candidates preparing for core academic examinations like IELTS under attention constraints demonstrate unprecedented cognitive resilience. This resilience is amplified when learning tools incorporate responsive tactile mechanics.
Traditional pedagogy often lacks high-yield engagement. However, when complex vocabulary is highlighted with bright visual anchors and synchronized with low-frequency soundscapes like binaural waves, the mental retention speed improves dramatically.
Important vocabulary cues:
- resilience: the capacity to recover quickly from difficulties.
- pedagogy: the method and practice of teaching.
- retention: the process of absorbing and storing information securely.`);
                                triggerSpeak(
                                  "Loaded an academic sample essay into your launcher. Click send button below to generate!",
                                  "Đã điền tự động văn bản học thuật mẫu vào ô dán nhanh. Giang có thể bấm GỬI để kích hoạt đề thi nhé con!"
                                );
                                setShowUplinkTemplate(false);
                              }}
                              className="w-full py-2 bg-cyan-950 hover:bg-cyan-900 border border-cyan-700 text-cyan-300 text-[10px] font-black transition-all text-center uppercase tracking-wider rounded-lg cursor-pointer"
                            >
                              🧪 TỰ ĐỘNG ĐIỀN VĂN BẢN MẪU ĐỂ CHẠY THỬ
                            </button>
                          </motion.div>
                        )}
                      </div>

                      {/* Drag-and-drop Dropzone container */}
                      <div
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-xl p-6 text-center transition-all ${
                          dragActive 
                            ? "border-cyan-400 bg-cyan-950/25" 
                            : "border-slate-800 bg-slate-950/40 hover:border-slate-700 hover:bg-slate-950/60"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="w-10 h-10 bg-slate-900 border border-slate-800 rounded-lg mx-auto flex items-center justify-center text-slate-400">
                            <FileText size={20} className="animate-pulse text-cyan-400" />
                          </div>
                          <p className="text-xs text-slate-100 font-mono font-bold">
                            Bỏ tệp .md, .txt vào đây để upload tự động
                          </p>
                          <label className="inline-block mt-2">
                            <span className="bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-300 border border-slate-700 px-3 py-1 rounded cursor-pointer transition-colors">
                              CHỌN FILE THỦ CÔNG
                            </span>
                            <input
                              type="file"
                              accept=".txt,.md"
                              onChange={handleFileInputChange}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>

                      {/* Textarea Paste terminal */}
                      <div className="space-y-2">
                        <textarea
                          rows={6}
                          placeholder="Dán toàn bộ đoạn văn học thuật, ghi chú, bài dịch hoặc text PDF của con vào đây..."
                          value={uploadText}
                          onChange={(e) => setUploadText(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 transition-colors leading-relaxed"
                        />
                      </div>

                      {/* Submission and loading state */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-950">
                        <div className="flex items-center gap-2 text-[10px] font-mono">
                          <span className="text-slate-500">ENGINE ĐANG CHỌN:</span>
                          <span className="bg-cyan-950/60 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded font-bold">
                            ✨ ONLINE AI GEMINI HIGH-SPEED
                          </span>
                        </div>

                        <button
                          onClick={handleUplinkSubmit}
                          disabled={isGenerating}
                          className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 font-black font-mono text-xs px-6 py-2 rounded-lg transition-all active:scale-95 shadow-md shadow-cyan-950/40 flex items-center gap-1 cursor-pointer"
                        >
                          {isGenerating ? (
                            <>
                              <div className="w-3 h-3 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                              ĐANG PHÂN TÍCH...
                            </>
                          ) : (
                            <>
                              GỬI & KHỞI CHẠY LỚP HỌC <ArrowRight size={13} />
                            </>
                          )}
                        </button>
                      </div>

                      {isGenerating && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-center space-y-2 animate-pulse"
                        >
                          <Sparkle size={20} className="text-cyan-400 mx-auto animate-spin" />
                          <p className="text-xs font-mono font-bold text-cyan-300">{generatorPhase}</p>
                          <p className="text-[10px] text-slate-500">
                            Đang gọi Gemini 3.5 phân tích sâu sắc cấu trúc bẫy...
                          </p>
                        </motion.div>
                      )}

                    </div>
                  )}

                  {uplinkSubTab === "library" && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 text-left">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                          KHO QUÂN TRẬN ĐÃ NẠP RIÊNG CHO GIANG
                        </h3>
                        <span className="text-[10px] font-mono text-slate-500">Tài liệu: {customQuests.length}</span>
                      </div>
                      
                      {customQuests.length === 0 ? (
                        <div className="p-8 text-center bg-slate-950/60 border border-slate-850 rounded-xl space-y-2 font-mono">
                          <AlertTriangle size={20} className="text-amber-500 mx-auto" />
                          <p className="text-xs text-slate-400">Giang chưa lưu hoặc nạp thêm tài liệu cá nhân nào.</p>
                          <button
                            onClick={() => setUplinkSubTab("upload")}
                            className="bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] px-3 py-1 rounded"
                          >
                            Dán thử văn bản đầu tiên ngay!
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {customQuests.map((quest) => (
                            <div
                              key={quest.id}
                              onClick={() => {
                                setSelectedQuest(quest);
                                setCurrentScreen("arena");
                                setActiveArea(quest.arena);
                                setUserAnswers({});
                                setEvalResult({});
                                setTrialCount({});
                                triggerSpeak(
                                  `Opening loaded arena: ${quest.title}.`,
                                  `Mở bài học tự nạp của con: ${quest.title}. Chúc con học thật sướng nhé!`
                                );
                              }}
                              className="bg-slate-950 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/30 p-4 rounded-xl cursor-pointer transition-all shadow group flex flex-col justify-between min-h-[120px]"
                            >
                              <div>
                                <span className="text-[9px] uppercase font-mono bg-cyan-950/80 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800">
                                  {quest.chapter}
                                </span>
                                <h4 className="text-xs font-bold text-slate-200 mt-2 truncate group-hover:text-cyan-400 transition-colors">
                                  {quest.title}
                                </h4>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mt-3">
                                <span>{quest.questions.length} Mục tiêu</span>
                                <span className="text-cyan-400 font-bold group-hover:translate-x-0.5 transition-transform flex items-center">
                                  BẮN TỈA <ChevronRight size={12} />
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              )}


              {/* TABS 3: Focused Sidebar Dictionary and Glossary split into subtabs */}
              {activeTab === "search" && (
                <div className="max-w-xl mx-auto space-y-4 text-left">
                  
                  {/* Styled subtabs controls for Search */}
                  <div className="flex bg-slate-900/90 p-1 rounded-lg border border-slate-800 gap-1">
                    <button
                      onClick={() => {
                        setSearchSubTab("lookup");
                        triggerSpeak("Dictionary lookup active.", "Đã bật chế độ tra từ điển thông thái.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center cursor-pointer ${
                        searchSubTab === "lookup"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      🔍 TRA TỪ ĐIỂN / LOOKUP
                    </button>
                    <button
                      onClick={() => {
                        setSearchSubTab("glossary");
                        triggerSpeak("IELTS vocabulary traps glossary active.", "Mở kho từ vựng và cạm bẫy IELTS hữu ích.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center cursor-pointer ${
                        searchSubTab === "glossary"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      📜 BẢNG VÀNG TỪ / GLOSSARY
                    </button>
                  </div>

                  {searchSubTab === "lookup" && (
                    <SniperSearch 
                      onHighlightTerm={selectedWord || ""} 
                      customDictionary={customDictionary}
                      onClose={() => setSelectedWord(null)}
                      passageText={selectedQuest?.passage}
                    />
                  )}

                  {searchSubTab === "glossary" && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 text-left">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider block">
                          💎 BẢNG VÀNG 10 TỪ VỰNG IELTS CAMBRIDGE HAY BẪY NHẤT:
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">Giang's Study Guide</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-normal">
                        Dưới đây là tóm tắt mỏ neo của các từ vựng cao cấp xuất hiện liên tục trong đề Cam đọc và viết. Giang bấm vào từ để phát âm mẫu nha:
                      </p>
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                        {[
                          { term: "Resilience", type: "noun / rɪˈzɪl.jəns", definition: "khả năng phục hồi, tính kiên trì vượt khó", example: "Giang possesses unmatched resilience under attention constraints." },
                          { term: "Pedagogy", type: "noun / ˈped.ə.ɡɒdʒ.i", definition: "phương pháp học, sư phạm sư dạy", example: "Interactive tactile pedagogy is superior to dry notes." },
                          { term: "Retention", type: "noun / rɪˈten.ʃən", definition: "sự giữ thông tin, khả năng lưu nhớ lâu", example: "Binaural flow increases visual retention speed dramatically." },
                          { term: "Cognitive", type: "adj. / ˈkɒɡ.nə.tɪv", definition: "thuộc về nhận thức, trí lực tư duy", example: "High frequency audio waves boost cognitive focus." },
                          { term: "Constraint", type: "noun / kənˈstreɪnt", definition: "sự ràng buộc, giới hạn ngạt thở", exam: "Time constraints require quick strategy adjustments." },
                          { term: "Sustainable", type: "adj. / səˈsteɪ.nə.bəl", definition: "bền vững, hiệu quả dài lâu", example: "Sustainable habit avoids midnight stress overload." },
                          { term: "Tactile", type: "adj. / ˈtæk.taɪl", definition: "nhạy cảm xúc giác, tương tác trực quan", example: "Vibrant buttons give Giang positive tactile reinforcement." },
                          { term: "Amplify", type: "verb / ˈæm.plɪ.faɪ", definition: "khuếch đại sức mạnh, làm lớn lên", example: "Companion signals amplify Giang's confidence when testing." },
                          { term: "Mitigate", type: "verb / ˈmɪt.ɪ.ɡeɪt", definition: "giảm thiểu, xoa dịu (bẫy, lỗi sai)", example: "Detailed reports help mitigate grammar slip-ups." },
                          { term: "Discrepancy", type: "noun / dɪˈskrep.ən.si", definition: "sự khác biệt, mâu thuẫn trái khoáy", example: "Identify the discrepancy between text and options to get Band 9." }
                        ].map((w, i) => (
                          <div
                            key={i}
                            onClick={() => {
                              triggerSpeak(
                                `The word is ${w.term}. Meaning: ${w.definition}. For example: ${w.example}`,
                                `Từ vựng là: ${w.term}, có nghĩa là: ${w.definition}. Ví dụ: ${w.example}`
                              );
                            }}
                            className="bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-cyan-500/40 p-3 rounded-xl transition-all cursor-pointer group flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-cyan-300 group-hover:text-cyan-200 font-mono">
                                🔹 {w.term} <span className="text-[9px] text-slate-500 font-normal italic">({w.type})</span>
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono group-hover:text-emerald-400 font-bold">LISTEN 🔊</span>
                            </div>
                            <p className="text-xs text-slate-300 font-sans mt-1 leading-normal font-medium">
                              {w.definition}
                            </p>
                            <p className="text-[10px] text-slate-500 font-mono italic mt-1.5 border-t border-slate-900/60 pt-1 leading-normal">
                              Eg: {w.example}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* TABS 4: Context-Aware AI Chatbot Helper split into subtabs */}
              {activeTab === "chat" && (
                <div className="max-w-2xl mx-auto space-y-4 text-left">
                  
                  {/* Styled subtabs controls for Chat */}
                  <div className="flex bg-slate-900/90 p-1 rounded-lg border border-slate-800 gap-1">
                    <button
                      onClick={() => {
                        setChatSubTab("chat");
                        triggerSpeak("Companion chat open.", "Tớ đã sẵn sàng lắng nghe mọi mẩu chuyện của Giang rồi.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center cursor-pointer ${
                        chatSubTab === "chat"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      💬 BẠN ĐỒNG HÀNH / COMPANION CHAT
                    </button>
                    <button
                      onClick={() => {
                        setChatSubTab("templates");
                        triggerSpeak("Select a conversation starter template.", "Mở kho chủ đề trò chuyện và gỡ rối học tập.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center cursor-pointer ${
                        chatSubTab === "templates"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      💡 BẠN GỢI Ý / INSPIRING TEMPLATES
                    </button>
                  </div>

                  {chatSubTab === "chat" && (
                    <SniperChatbot 
                      onSpeak={triggerSpeak} 
                      voiceQuery={chatbotVoiceQuery}
                      onClearVoiceQuery={() => setChatbotVoiceQuery("")}
                    />
                  )}

                  {chatSubTab === "templates" && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 text-left font-sans text-left">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider block">
                          💡 CHỦ ĐỀ GỢI Ý TRÒ CHUYỆN & GIẢI TỎA TRÌ HOÃN:
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">Giang's Companion Topics</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-normal">
                        Giang có thể chọn một trong những chủ đề gợi ý dưới đây. Cỗ máy AI sẽ tự nạp nội dung hỏi đáp và phản hồi hoàn toàn ấm áp, tôn trọng quyền riêng tư nhé con:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1 text-left">
                        {[
                          {
                            title: "🏆 Cách gạt phăng trì hoãn khi mệt mỏi",
                            prompt: "Cậu ơi, dạo này tớ tự dưng thấy hơi lười và có phần trì hoãn làm bài đọc IELTS, tớ nên làm thế nào để vượt qua cảm xúc này một cách nhẹ nhàng? Cậu cho tớ ít lời khuyên hữu ích để gỡ rối nhé.",
                            desc: "Nạp năng lượng giúp giữ tinh thần ổn định, giảm sức ì một cách khoa học."
                          },
                          {
                            title: "⚖️ Chiến lược bẻ bẫy True/False/Not given",
                            prompt: "Cậu hãy chia sẻ cho tớ phương pháp 3 bước để bẻ gãy bẫy True/False/Not given khi làm bài đọc IELTS Academic cực chất nhé.",
                            desc: "Bộ lọc tư duy cốt lõi để bắn hạ mâu thuẫn đoạn văn."
                          },
                          {
                            title: "🌿 Phương pháp giải tỏa run phòng thi",
                            prompt: "Cậu ơi, khi vào thi Listening dồn dập tớ thỉnh thoảng bị luống cuống và lỡ mất từ, có bài tập thư thái nào để tớ bình tĩnh phòng thi không?",
                            desc: "Nén lại lo âu để nghe băng ghi âm tinh tường."
                          },
                          {
                            title: "🦄 Thách đấu từ vựng cao cấp ngộ nghĩnh",
                            prompt: "Cho tớ 3 từ vựng Academic điểm cao nhưng giải thích thật sinh động và ngắn gọn để tớ nhớ sâu ngay lập tức.",
                            desc: "Ôn từ siêu vui, không khô khan và rất phù hợp."
                          }
                        ].map((item, idx) => (
                          <div
                            key={idx}
                            onClick={() => {
                              setChatbotVoiceQuery(item.prompt);
                              setChatSubTab("chat");
                              triggerSpeak(
                                `Launching companion inquiry: ${item.title.substring(3)}.`,
                                `Đã thiết lập chủ đề: ${item.title.substring(3)}. Đang phân tích phản hồi riêng cho Giang con nhé!`
                              );
                            }}
                            className="bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-cyan-500/30 p-4 rounded-xl cursor-pointer transition-all flex flex-col justify-between group min-h-[110px]"
                          >
                            <div>
                              <h4 className="text-xs font-extrabold text-slate-200 group-hover:text-cyan-300 transition-colors">
                                {item.title}
                              </h4>
                              <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 font-normal">
                                {item.desc}
                              </p>
                            </div>
                            <span className="text-[9px] font-mono text-slate-500 font-bold group-hover:text-cyan-400 mt-2 block uppercase text-right leading-none">
                              KÍCH HOẠT CHỦ ĐỀ 🚀
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}

              {/* TABS 5: ADHD Neuro-Sniper Warmup Game split into subtabs */}
              {activeTab === "warmup" && (
                <div className="max-w-2xl mx-auto space-y-4 text-left">
                  
                  {/* Styled subtabs controls for Warmup */}
                  <div className="flex bg-slate-900/90 p-1 rounded-lg border border-slate-800 gap-1">
                    <button
                      onClick={() => {
                        setWarmupSubTab("game");
                        triggerSpeak("Reflex warmup game active.", "Kích hoạt thao trường tập phản xạ tập trung.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center cursor-pointer ${
                        warmupSubTab === "game"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      🎯 PHẢN XẠ NHANH / REFLEX GAME
                    </button>
                    <button
                      onClick={() => {
                        setWarmupSubTab("audiology");
                        triggerSpeak("Brain frequency audio cockpit active.", "Đồng hóa âm thanh tần số giúp Giang cực kỳ tĩnh lặng.");
                      }}
                      className={`flex-1 py-1.5 px-3 text-[10px] sm:text-xs font-bold font-mono rounded transition-all text-center cursor-pointer ${
                        warmupSubTab === "audiology"
                          ? "bg-cyan-500 text-slate-950 font-black"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      🎧 TRẠM TẦN SỐ / SOUNDSCAPE ENGINE
                    </button>
                  </div>

                  {warmupSubTab === "game" && (
                    <SniperWarmupGame 
                      onAddScore={(points) => setScore(prev => prev + points)}
                      onSpeak={triggerSpeak}
                    />
                  )}

                  {warmupSubTab === "audiology" && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4 text-left">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider block">
                          🎧 TRẠM ĐIỀU CHỈNH CHU KỲ BÌNH TĨNH CHO NÃO BỘ:
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">Giang's Audio Cockpit</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-normal">
                        Sử dụng sóng âm học trị liệu giúp vỏ não đồng bộ tần số, xoa dịu stress áp lực:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-left">
                        {[
                          {
                            id: "BINAURAL",
                            title: "Sóng Song Tai 40Hz",
                            desc: "Sóng liên tai định biên kích thích khả năng bứt phá ghi nhớ tức thì.",
                            babe: "Binaural Beats"
                          },
                          {
                            id: "BROWN",
                            title: "Nhiễu Nâu Trầm",
                            desc: "Dải tần xoa dịu stress áp lực, lọc sạch mọi tạp âm rì rầm phòng thi.",
                            babe: "Brown Noise"
                          },
                          {
                            id: "LOFI",
                            title: "Hợp Âm Lo-Fi",
                            desc: "Điệp âm nhẹ mộc mạc kích hoạt nhịp thở chậm, học bài nhẹ tênh.",
                            babe: "Calm Loops"
                          }
                        ].map((waveOption) => {
                          const isSelected = currentWave === waveOption.id;
                          return (
                            <div
                              key={waveOption.id}
                              onClick={() => {
                                setCurrentWave(waveOption.id);
                                triggerSpeak(
                                  `Switched focus background frequency stream to ${waveOption.title}.`,
                                  `Đã kích hoạt nguồn sóng tập trung: ${waveOption.title}!`
                                );
                              }}
                              className={`p-4 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between min-h-[110px] ${
                                isSelected
                                  ? "bg-cyan-950/40 border-cyan-400 shadow-lg shadow-cyan-950/50"
                                  : "bg-slate-950 border-slate-850 hover:border-slate-800"
                              }`}
                            >
                              <div>
                                <h4 className={`text-xs font-bold leading-none ${isSelected ? "text-cyan-300" : "text-slate-300"}`}>
                                  {waveOption.title}
                                </h4>
                                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                                  {waveOption.desc}
                                </p>
                              </div>
                              <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 mt-2 pt-2 border-t border-slate-900 leading-none">
                                <span>{waveOption.babe}</span>
                                {isSelected && <span className="text-cyan-400 font-extrabold animate-pulse">● ĐANG PHÁT</span>}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-xs space-y-2 font-mono text-left leading-normal text-slate-300">
                        <span className="text-amber-400 font-bold block uppercase tracking-wide">💡 GIANG CẦN BIẾT MẸO NÀY:</span>
                        <p className="text-[11px] leading-relaxed">
                          Phương pháp ôn luyện cực kỳ nổi tiếng cho học sinh bận rộn: Đeo tai nghe chọn <strong className="text-cyan-400">Sóng Song Tai 40Hz</strong> trong lúc làm bài thi thử giúp bẻ gãy mọi bẫy cực êm và duy trì bình tĩnh tuyệt đối!
                        </p>
                      </div>
                    </div>
                  )}

                </div>
              )}

            </motion.div>
          ) : (
            
            // ⚔️ ACTIVE STUDY ARENA SCREEN (Dual-Pane Focus mode)
            <motion.div
              key="arena"
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.99 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              {/* Back actions header bar */}
              <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                <div className="flex items-center gap-1.5 flex-nowrap">
                  <button
                    onClick={() => {
                      setCurrentScreen("lobby");
                      setActiveTab("ielts");
                      setSelectedWord(null);
                      triggerSpeak(
                        "Withdrew to headquarters lobby. Ready for the next objective, Giang?",
                        "Đã rút lui về sảnh chỉ huy. Giang muốn phục kích tài liệu tiếp theo chứ?"
                      );
                    }}
                    className="bg-slate-900 hover:bg-slate-805 text-[10px] font-mono text-slate-300 border border-slate-800 px-3 py-1.5 text-xs rounded transition-all active:scale-95 flex items-center gap-1 font-bold whitespace-nowrap cursor-pointer"
                  >
                    <Home size={12} /> VỀ SẢNH BAN ĐẦU
                  </button>

                  <button
                    onClick={() => {
                      setShowResetModal(true);
                      triggerSpeak(
                        "Activating ADHD deep breathing oxygen protocol.",
                        "Kích hoạt quy trình sạc lại bình oxy giảm stress cho Giang."
                      );
                    }}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] sm:text-xs font-mono font-bold px-3 py-1.5 rounded transition-all active:scale-95 flex items-center gap-1 cursor-pointer whitespace-nowrap shadow-md shadow-amber-950/20"
                    title="Cứu nguy sạc Oxy nhịp thở xả stress"
                  >
                    <Wind size={12} />
                    <span>SẠC OXY</span>
                  </button>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-cyan-950 border border-cyan-800 text-cyan-300 px-2 py-0.5 rounded font-extrabold">
                    {selectedQuest.chapter}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Quest: {selectedQuest.title}
                  </span>
                </div>
              </div>

              {/* Interactive dual panel layout */}
              {isRealExamMode && (
                <div className="p-4 bg-white border-2 border-dashed border-black rounded-xl text-black space-y-3 mb-4 select-none">
                  <div className="font-mono text-xs font-black uppercase tracking-widest border-b border-black pb-1 flex items-center gap-1.5">
                    💻 HƯỚNG DẪN VẬT LÝ & THAO TÁC THI THẬT TRÊN MÁY TÍNH
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
                    <div className="space-y-1.5">
                      <span className="font-bold uppercase tracking-wider text-[11px] block text-neutral-800">
                        🧘 HÀNH ĐỘNG VẬT LÝ NHẬN THỨC (GROUNDING ADHD):
                      </span>
                      <ul className="list-disc pl-4 space-y-1">
                        <li><strong>Nhấp chân đều nhịp nhàng</strong> để chuyển hướng dòng xao nhãng năng lượng dư thừa.</li>
                        <li><strong>Thở chậm 4-4-4</strong> (Hít sâu 4 giây, giữ 4 giây, thở chậm 4 giây) để xoa dịu lo âu của hạch hạnh nhân.</li>
                        <li><strong>Thả lỏng hai bả vai</strong> và giữ thăng bằng khung chậu giúp giữ dáng ngồi vững chãi trên ghế tựa.</li>
                        <li><strong>Bấm khẽ móng tay ngón trỏ</strong> vào lòng ngón cái khi chuyển đổi tiêu cự đọc bài viết.</li>
                      </ul>
                    </div>

                    <div className="space-y-1.5 border-t md:border-t-0 md:border-l border-neutral-300 pt-3 md:pt-0 md:pl-4">
                      <span className="font-bold uppercase tracking-wider text-[11px] block text-neutral-800">
                        ⌨️ CHIẾN THUẬT & THAO TÁC LÀM BÀI TRÊN MÁY TÍNH:
                      </span>
                      <ul className="list-disc pl-4 space-y-1">
                        <li><strong>Bôi đen bằng trỏ chuột</strong> liên tục lên dòng văn bản đang đọc để bám mắt tốt, tránh bơi chữ, trôi chữ.</li>
                        <li><strong>Bấm chuột phải</strong> chọn Highlight hoặc chọn Note (hệ thi IELTS trên máy tính thật của IDP/BC đều hỗ trợ).</li>
                        <li><strong>Đọc lướt nhanh lọc từ mỏ neo câu hỏi</strong> trước khi tra quét truy tìm thông tin đoạn văn.</li>
                        <li><strong>Ghi nhanh từ khóa nháp</strong> trực tiếp trên tờ giấy nháp cứng do giám thị phòng máy cấp phát riêng.</li>
                        <li><strong>Nhập trực tiếp câu trả lời</strong> ngay sau khi giải quyết từng mục tiêu, tránh dồn đáp án quá cuối giờ dẫn tới mất bài thi.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-black/15 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-neutral-500">EXPERIMENT B&W REAL-TIME SUITE</span>
                    <button
                      onClick={() => {
                        setIsRealExamMode(false);
                        triggerSpeak(
                          "Exam completed successfully! Standard training mode reengaged. Inspect your critique analysis board.",
                          "Giang đã nộp bài thành công! Thật tuyệt vời, con đã hoàn thành tự lực 100%. Toàn bộ phần chỉ dẫn giải thích chi tiết đáp án đã được mở khóa quay trở lại nhé con!"
                        );
                      }}
                      className="px-3 py-1 bg-black text-white hover:bg-neutral-900 text-[10px] font-mono font-bold rounded cursor-pointer transition-colors"
                    >
                      🏁 NỘP BÀI THI & XEM CHI TIẾT ĐÁP ÁN ĐĂNG KÝ
                    </button>
                  </div>
                </div>
              )}

              {/* Interactive dual panel layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                
                {/* Left Panel: Beautiful Readable IELTS Passage (7 Columns) */}
                <div className={`lg:col-span-7 border rounded-2xl p-5 shadow-md flex flex-col space-y-4 transition-all duration-200 ${
                  isRealExamMode
                    ? "bg-white border-neutral-400 text-black shadow-none"
                    : "bg-slate-900 border-slate-800/80 text-slate-100"
                }`}>
                  <div className={`border-b pb-2.5 ${isRealExamMode ? "border-neutral-200" : "border-slate-850"}`}>
                    <span className={`text-[9px] uppercase tracking-widest font-mono font-extrabold flex items-center gap-1 mb-1 ${
                      isRealExamMode ? "text-neutral-500" : "text-cyan-400"
                    }`}>
                      {(selectedQuest.id.includes("-l") || selectedQuest.chapter.toLowerCase().includes("listening")) ? (
                        <>
                          <Mic size={12} /> AUDIO TAPE RECORDER: KHU VỰC BÀI NGHE
                        </>
                      ) : (
                        <>
                          <BookOpen size={12} /> PASSING BOARD: KHU VỰC BÀI ĐỌC
                        </>
                      )}
                    </span>
                    <h2 className={`text-base font-bold font-sans uppercase tracking-normal ${
                      isRealExamMode ? "text-neutral-900" : "text-slate-100"
                    }`}>
                      {selectedQuest.title}
                    </h2>
                    <p className={`text-[11px] font-sans mt-0.5 ${isRealExamMode ? "text-neutral-500" : "text-slate-500"}`}>
                      {(selectedQuest.id.includes("-l") || selectedQuest.chapter.toLowerCase().includes("listening"))
                        ? "Đeo tai nghe và nhấn PLAY để nghe rõ bài ghi âm phát bằng công nghệ TTS, sau đó điền đáp án mỏ neo ở cột bên phải."
                        : "Bấm đúp/Double click vào mỏ neo sáng hoặc bôi đen văn bản để bẻ khóa từ vựng tức thì ở ô tra cứu!"
                      }
                    </p>
                  </div>

                  {(selectedQuest.id.includes("-l") || selectedQuest.chapter.toLowerCase().includes("listening")) ? (
                    /* 🎧 BEAUTIFUL DETAILED CASSETTE DECK */
                    <div className={`p-4 rounded-xl border-2 flex flex-col space-y-4 transition-all select-none ${
                      isRealExamMode
                        ? "bg-neutral-50 border-neutral-400 text-black shadow-none"
                        : "bg-slate-950/95 border-cyan-500/30 text-slate-100 shadow-[0_0_15px_rgba(6,182,212,0.05)]"
                    }`}>
                      <div className="flex items-center justify-between border-b pb-2 border-neutral-300 dark:border-slate-800">
                        <span className={`text-[10px] font-mono font-extrabold tracking-wider ${
                          isRealExamMode ? "text-neutral-600" : "text-cyan-400"
                        }`}>
                          IELTS DECK TAPE-COCKPIT V5
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className={`inline-block h-2 w-2 rounded-full ${listeningPlaying ? "bg-emerald-500 animate-pulse" : "bg-neutral-400"}`} />
                          <span className="text-[9px] font-mono text-neutral-400">
                            {listeningPlaying ? "PLAYING" : "STOPPED"}
                          </span>
                        </div>
                      </div>

                      {/* Tactile Cassette tape graphics */}
                      <div className={`p-3.5 rounded-xl border flex flex-col items-center justify-center relative overflow-hidden ${
                        isRealExamMode
                          ? "bg-white border-neutral-350 text-black"
                          : "bg-slate-900/40 border-slate-800"
                      }`}>
                        {/* Compact cassette body */}
                        <div className="w-48 h-24 bg-neutral-800 rounded-lg p-2.5 flex flex-col justify-between border-2 border-neutral-700 shadow-xl relative text-neutral-300">
                          <div className="bg-neutral-900 h-10 rounded border border-neutral-700 flex items-center justify-center p-1">
                            {/* Window and reels */}
                            <div className="flex justify-between w-full px-4 items-center">
                              {/* Left Reel */}
                              <div className="relative">
                                <motion.div
                                  animate={listeningPlaying ? { rotate: 360 } : {}}
                                  transition={{ repeat: Infinity, ease: "linear", duration: 3 }}
                                  className="w-8 h-8 rounded-full border border-dashed border-neutral-500 flex items-center justify-center"
                                >
                                  <div className="w-2.5 h-2.5 bg-neutral-650 rounded-full" />
                                </motion.div>
                              </div>
                              {/* Center label */}
                              <span className="text-[7px] font-mono text-cyan-400 select-none animate-pulse">IELTS-TAPE</span>
                              {/* Right Reel */}
                              <div className="relative">
                                <motion.div
                                  animate={listeningPlaying ? { rotate: 360 } : {}}
                                  transition={{ repeat: Infinity, ease: "linear", duration: 3 }}
                                  className="w-8 h-8 rounded-full border border-dashed border-neutral-500 flex items-center justify-center"
                                >
                                  <div className="w-2.5 h-2.5 bg-neutral-650 rounded-full" />
                                </motion.div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Label on tape body */}
                          <div className="bg-gradient-to-r from-cyan-600 to-amber-500 text-[8px] text-slate-950 font-black font-mono py-0.5 px-2 rounded text-center tracking-wider max-w-[120px] mx-auto select-none uppercase leading-none">
                            GIANG CAMBRIDGE
                          </div>
                        </div>

                        {/* Sim progress bar */}
                        <div className="w-full mt-3 space-y-1">
                          <div className="flex justify-between text-[9px] font-mono text-neutral-500">
                            <span>{listeningPlaying ? "VOLUME ACTIVE" : "0:00"}</span>
                            <span>{listeningProgress}% READ</span>
                          </div>
                          <div className="w-full bg-neutral-300 dark:bg-slate-950 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="h-full transition-all duration-300 bg-gradient-to-r from-cyan-500 to-emerald-400"
                              style={{ width: `${listeningProgress}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Deck functional control center */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-neutral-150 dark:bg-slate-950/60 p-2.5 rounded-xl border border-neutral-200 dark:border-slate-850">
                        {/* Play/Pause control suite */}
                        <div className="flex items-center gap-2">
                          {!listeningPlaying ? (
                            <button
                              onClick={() => {
                                if (window.speechSynthesis.paused && listeningUtteranceRef.current) {
                                  resumeListeningAudio();
                                } else {
                                  startListeningAudio(selectedQuest.passage);
                                }
                              }}
                              className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-xs font-mono font-black rounded-lg transition-all active:scale-90 flex items-center gap-1 cursor-pointer select-none uppercase leading-none"
                            >
                              ▶️ Play
                            </button>
                          ) : (
                            <button
                              onClick={pauseListeningAudio}
                              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-405 text-slate-950 text-xs font-mono font-black rounded-lg transition-all active:scale-90 flex items-center gap-1 cursor-pointer select-none uppercase leading-none"
                            >
                              ⏸️ Pause
                            </button>
                          )}
                          <button
                            onClick={stopListeningAudio}
                            className="px-3.5 py-1.5 bg-red-600/15 hover:bg-red-600/25 border border-red-500/50 text-red-500 dark:text-red-400 text-xs font-mono font-bold rounded-lg transition-all active:scale-90 flex items-center gap-1 cursor-pointer select-none uppercase leading-none"
                          >
                            ⏹️ Stop
                          </button>
                        </div>

                        {/* Speed Tuning Nodes */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-mono text-neutral-500">TỐC ĐỘ:</span>
                          {[0.8, 1.0, 1.2].map((rate) => (
                            <button
                              key={rate}
                              onClick={() => {
                                setListeningRate(rate);
                                if (listeningPlaying) {
                                  startListeningAudio(selectedQuest.passage);
                                }
                              }}
                              className={`px-2 py-1 text-[9px] font-mono rounded cursor-pointer ${
                                listeningRate === rate
                                  ? "bg-slate-950 dark:bg-slate-800 text-amber-400 font-extrabold border border-amber-500/30"
                                  : "text-neutral-500 hover:text-neutral-700 hover:bg-neutral-200 dark:hover:bg-slate-900"
                              }`}
                            >
                              {rate === 0.8 ? "Chậm" : rate === 1.2 ? "Nhanh" : "Thi Thật"} ({rate}x)
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Reveal transcript gate */}
                      <div className="border-t pt-3 border-neutral-200 dark:border-slate-850 flex items-center justify-between">
                        <span className="text-[10px] font-sans text-neutral-400">Mỏ neo bám chữ (Xem phụ đề phòng hờ nếu không nghe rõ):</span>
                        <button
                          onClick={() => setRevealListeningTranscript(prev => !prev)}
                          className={`px-3 py-1 font-mono text-[9px] font-bold rounded cursor-pointer transition-all ${
                            revealListeningTranscript 
                              ? "bg-cyan-500 text-slate-950 font-black" 
                              : "bg-neutral-200 dark:bg-slate-900 text-neutral-500 hover:text-neutral-700"
                          }`}
                        >
                          {revealListeningTranscript ? "🙈 ẨN PHỤ ĐỀ" : "👁️ HIỆN PHỤ ĐỀ"}
                        </button>
                      </div>

                      {revealListeningTranscript && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          className={`lead-passage-box prose leading-relaxed text-[15px] md:text-base font-sans select-text border-t pt-3 ${
                            isRealExamMode ? "text-neutral-800" : "text-slate-250"
                          }`}
                          dangerouslySetInnerHTML={{ __html: selectedQuest.passage }}
                          onClick={(e) => {
                            const target = e.target as HTMLElement;
                            if (target.classList.contains("visual-anchor")) {
                              const word = target.getAttribute("data-word") || target.innerText;
                              handleAnchorClick(word);
                            }
                          }}
                        />
                      )}
                    </div>
                  ) : (
                    /* 📖 EXCELLENT DUAL-THEME READING PASSAGE ZONE */
                    <div 
                      onMouseUp={handlePageSelection}
                      className={`lead-passage-box prose leading-relaxed text-[15px] md:text-base font-sans select-text ${
                        isRealExamMode 
                          ? "text-neutral-805" 
                          : "text-slate-200"
                      }`}
                      dangerouslySetInnerHTML={{ __html: selectedQuest.passage }}
                      onClick={(e) => {
                        const target = e.target as HTMLElement;
                        if (target.classList.contains("visual-anchor")) {
                          const word = target.getAttribute("data-word") || target.innerText;
                          handleAnchorClick(word);
                        }
                      }}
                    />
                  )}
                  
                  {/* Dynamic Dictionary view embedded into bottom Left Panel if word selected */}
                  {(!isRealExamMode && selectedWord) && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border-t border-slate-800 pt-4"
                    >
                      <SniperSearch 
                        onHighlightTerm={selectedWord} 
                        customDictionary={customDictionary}
                        onClose={() => setSelectedWord(null)}
                        passageText={selectedQuest?.passage}
                      />
                    </motion.div>
                  )}
                </div>

                {/* Right Panel: Interactive Active Questions (5 Columns) */}
                <div className="lg:col-span-5 space-y-4">
                  
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow flex flex-col space-y-3">
                    <div className="border-b border-slate-850 pb-2">
                      <span className="text-[9px] uppercase tracking-widest font-mono text-cyan-400 font-extrabold flex items-center gap-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-400">
                        <Target size={12} /> INTERACTIVE TARGETS: MỤC TIÊU BẮN TẢI
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-normal">
                      Hãy quét kĩ mỏ neo bài đọc để xác định tính đúng sai hoặc điền khuyết.
                    </p>

                    {/* Question card loops */}
                    <div className="space-y-4">
                      {selectedQuest.questions.map((q, idx) => {
                        const hasTrial = (trialCount[q.id] || 0) > 0;
                        const result = evalResult[q.id];

                        return (
                          <div
                            key={q.id}
                            className="bg-slate-950/60 p-3.5 border border-slate-800/80 rounded-xl space-y-3"
                          >
                            <div className="flex items-start gap-1.5 justify-between">
                              <span className="text-[11px] font-mono bg-slate-900 border border-slate-800 text-slate-400 font-bold px-2 py-0.5 rounded shrink-0">
                                TARGET #{idx + 1}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500 uppercase">
                                Mode: {q.type}
                              </span>
                            </div>

                            <p className="text-xs text-slate-100 font-sans leading-relaxed">
                              {q.text}
                            </p>

                            {/* Direct Tip display to help ADHD zones */}
                            {!isRealExamMode && (
                              <div className="bg-cyan-950/20 text-cyan-300 border border-cyan-500/10 p-2.5 rounded text-[11px] leading-normal font-sans">
                                💡 <strong>Tip giám khảo:</strong> {q.examinerTip}
                              </div>
                            )}

                            {/* RENDER CONTROLS DEPEDING ON TYPE */}
                            <div className="space-y-2 pt-1">
                              {q.type === "tfng" && (
                                <div className="flex gap-1.5">
                                  {(q.options || ["TRUE", "FALSE", "NOT GIVEN"]).map((opt) => (
                                    <button
                                      key={opt}
                                      onClick={() => setUserAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                      className={`flex-1 text-center py-1.5 font-mono text-[11px] font-extrabold rounded-lg border transition-all ${
                                        userAnswers[q.id] === opt
                                          ? "bg-cyan-500 border-cyan-400 text-slate-950 shadow-sm shadow-cyan-950"
                                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200"
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {q.type === "input" && (
                                <input
                                  type="text"
                                  placeholder="Type exactly 1 word from context..."
                                  value={userAnswers[q.id] || ""}
                                  onChange={(e) => setUserAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                                  className="w-full bg-slate-900 border border-slate-800 rounded-lg py-1.5 px-3 text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 transition-colors uppercase"
                                />
                              )}

                              {q.type === "mcq" && (
                                <div className="space-y-1">
                                  {(q.options || []).map((opt) => (
                                    <button
                                      key={opt}
                                      onClick={() => setUserAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                      className={`w-full text-left p-2 font-sans text-xs rounded-lg border transition-all flex items-center justify-between ${
                                        userAnswers[q.id] === opt
                                          ? "bg-cyan-500/15 border-cyan-400 text-cyan-200"
                                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                                      }`}
                                    >
                                      <span>{opt}</span>
                                      {userAnswers[q.id] === opt && <Check size={12} className="text-cyan-400" />}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {q.type === "matching" && (
                                <div className="space-y-1">
                                  {(q.options || []).map((opt) => (
                                    <button
                                      key={opt}
                                      onClick={() => setUserAnswers(prev => ({ ...prev, [q.id]: opt }))}
                                      className={`w-full text-left p-2 font-sans text-xs rounded-lg border transition-all flex items-center justify-between ${
                                        userAnswers[q.id] === opt
                                          ? "bg-cyan-500/15 border-cyan-400 text-cyan-200"
                                          : "bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                                      }`}
                                    >
                                      <span>{opt}</span>
                                      {userAnswers[q.id] === opt && <Check size={12} className="text-cyan-400" />}
                                    </button>
                                  ))}
                                </div>
                              )}

                              {/* Click & pay transaction lock ceremony */}
                              {!isRealExamMode ? (
                                <div className="flex items-center justify-between pt-2">
                                  <span className="text-[10px] text-slate-500 font-mono">
                                    {hasTrial ? `Số lượt bắn lướt: ${trialCount[q.id]}` : "Chưa khai hỏa"}
                                  </span>

                                  <button
                                    onClick={() => evaluateAnswer(selectedQuest.id, q.id, q.correctAnswer)}
                                    className="text-[11px] font-mono bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-4 py-1.5 rounded-lg active:scale-95 transition-transform shadow-md flex items-center justify-center gap-1 uppercase"
                                  >
                                    Xác Nhận Click & Pay 🚀
                                  </button>
                                </div>
                              ) : (
                                <div className="text-[10px] text-neutral-600 font-mono pt-1 text-right italic font-bold">
                                  ✓ Đáp án của Giang đã lưu trữ cục bộ.
                                </div>
                              )}

                              {/* Evaluation outcomes and critiques warnings */}
                              {(!isRealExamMode && result) && (
                                <motion.div
                                  initial={{ opacity: 0, y: 5 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className={`p-2.5 rounded-lg text-xs leading-relaxed font-sans ${
                                    result.correct
                                      ? "bg-emerald-950/40 text-emerald-300 border border-emerald-500/20"
                                      : "bg-rose-950/40 text-rose-300 border border-rose-500/20"
                                  }`}
                                >
                                  {result.critique}
                                </motion.div>
                              )}

                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            </motion.div>

          )}

        </AnimatePresence>
      </main>

      {/* Conditional overlay reset mode modal */}
      {showResetModal && (
        <ResetMode onClose={() => {
          setShowResetModal(false);
          triggerSpeak(
            "Energy fully restored! Let's resume our practice together, Giang!",
            "Nạp năng lượng đầy ắp rồi nè Giang ơi! Chúng mình cùng quay trở lại ôn luyện bứt phá từ vựng nha con!"
          );
        }} />
      )}

      {/* Conditional overlay key config mode modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 text-sans shadow-2xl relative overflow-hidden"
          >
            {/* Corner ambient glow */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500/10 to-transparent blur-xl pointer-events-none"></div>

            <div className="flex items-center gap-2 text-amber-400 font-mono text-sm font-extrabold uppercase mb-4 pb-2 border-b border-slate-800">
              <Key size={16} />
              <span>CẤU HÌNH GEMINI API KEY</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans mb-4">
              Giang ơi! Đây là ứng dụng xây dựng riêng cho con. Hãy dán khóa Gemini API Key của con vào đây để kích hoạt toàn bộ công năng phân tích tài liệu sâu, bẻ khóa mỏ neo từ vựng, và trò chuyện trực tiếp với cố vấn AI nhé!
            </p>

            <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 mb-4 font-mono text-[10px] text-slate-400 space-y-1">
              <div className="text-amber-500 font-bold uppercase text-[9px]">Làm sao lấy khóa?</div>
              <div>1. Truy cập <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-cyan-400 underline">Google AI Studio</a> bằng tài khoản Google của con.</div>
              <div>2. Bấm nút <strong className="text-slate-200">"Get API key"</strong> ở góc trái.</div>
              <div>3. Click "Create API Key" và dán mã khóa vào ô dưới đây.</div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 font-bold">Mã Khóa API của Giang</label>
                <div className="relative">
                  <input
                    type="password"
                    id="giang-api-key-input"
                    value={customApiKey}
                    onChange={(e) => setCustomApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-slate-950 border border-slate-805 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 pr-10"
                  />
                  <div className="absolute right-2 top-1.5 text-slate-500 hover:text-slate-300">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = document.getElementById("giang-api-key-input") as HTMLInputElement;
                        if (idx) {
                          idx.type = idx.type === "password" ? "text" : "password";
                        }
                      }}
                      className="p-1 text-slate-500 hover:text-slate-300 cursor-pointer text-xs"
                    >
                      👁️/🔒
                    </button>
                  </div>
                </div>
              </div>

              {/* Status display */}
              <div className="flex items-center justify-between text-[11px] font-mono bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/40">
                <span className="text-slate-400">Trạng thái API:</span>
                <span className={`font-bold flex items-center gap-1 ${onlineReady ? "text-cyan-400 animate-pulse" : "text-amber-500"}`}>
                  {onlineReady ? "● ĐÃ LIÊN KẾT ONLINE AI" : "● OFFLINE LOCAL (Chưa có key)"}
                </span>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => {
                    localStorage.setItem("giang_gemini_api_key", customApiKey.trim());
                    checkConfigStatus();
                    setShowApiKeyModal(false);
                    triggerSpeak(
                      "API key updated successfully! We are now connected to the Gemini AI network.",
                      "Cực kỳ xuất sắc luôn Giang ơi! Mã khóa API của con đã được liên kết rồi nhé. Chúng mình cùng bẻ khóa từ vựng nào!"
                    );
                  }}
                  className="flex-1 bg-gradient-to-r from-cyan-500 to-amber-500 hover:from-cyan-400 hover:to-amber-400 text-slate-950 font-mono text-xs font-extrabold py-2 rounded-lg transition-transform active:scale-95 cursor-pointer shadow-lg shadow-amber-950/20"
                >
                  LƯU KHÓA API
                </button>

                <button
                  onClick={() => {
                    localStorage.removeItem("giang_gemini_api_key");
                    setCustomApiKey("");
                    setOnlineReady(false);
                    setIsOnlineMode(false);
                    setShowApiKeyModal(false);
                    triggerSpeak(
                      "Your custom API key has been cleared. Reverting to offline learning mode.",
                      "Tớ đã xóa mã khóa API cá nhân rồi nha. Chúng mình quay trở lại luyện tập cùng các kiến thức có sẵn tại chỗ nhé Giang!"
                    );
                  }}
                  className="bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-mono text-[10px] px-3.5 py-2 rounded-lg border border-slate-805 transition-colors cursor-pointer"
                >
                  XÓA KHÓA
                </button>
              </div>

              <div className="text-center">
                <button
                  onClick={() => {
                    setShowApiKeyModal(false);
                    triggerSpeak(
                      "Closing config settings.",
                      "Đóng bảng cấu hình nhé!"
                    );
                  }}
                  className="text-[10px] font-mono text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-wider underline cursor-pointer"
                >
                  ĐÓNG BẢNG
                </button>
              </div>

            </div>

          </motion.div>
        </div>
      )}

      {/* 📬 INTERACTIVE DEVELOPMENT FEEDBACK MODAL (Direct to hoangcaominh27@gmail.com) */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 text-sans shadow-2xl relative overflow-hidden text-slate-100"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-500/10 to-transparent blur-xl pointer-events-none"></div>

            <div className="flex items-center justify-between uppercase mb-4 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2 text-cyan-400 font-mono text-sm font-extrabold">
                <Mail size={16} className="text-cyan-400" />
                <span>📬 ĐÓNG GÓP Ý KIẾN CẢI THIỆN IELTS SNIPER</span>
              </div>
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="text-slate-500 hover:text-slate-200 text-xs font-mono font-bold uppercase transition-colors"
              >
                [X Close]
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed font-sans mb-4">
              Giang ơi! Những đề xuất, góp ý hoặc phát hiện lỗi của con vô cùng quý giá. Ứng dụng sẽ tự động gửi thẳng nội dung góp ý của con về email của nhà phát triển tại <strong className="text-cyan-300 font-mono">hoangcaominh27@gmail.com</strong> để nâng cao chất lượng app đỉnh cao nhất nhé!
            </p>

            {feedbackSuccess ? (
              <div className="space-y-4 text-center py-4">
                <div className="inline-flex p-3 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 uppercase text-xs font-black tracking-wide animate-pulse">
                  ✓ GỬI Ý KIẾN THÀNH CÔNG!
                </div>
                <p className="text-xs text-slate-300">
                  Góp ý của con đã được đưa vào nhật ký hệ thống cục bộ! Con còn có thể bấm nút bên dưới để tự động mở ứng dụng Mail của con, gửi bổ sung trực tiếp một hòm thư native có sẵn mẫu nội dung tới nhà phát triển nhanh gọn lẹ nhé dâu hiền!
                </p>
                
                <div className="flex flex-col sm:flex-row gap-2 w-full pt-1.5">
                  <a
                    href={`mailto:hoangcaominh27@gmail.com?subject=[IELTS Sniper V5 Feedback] Giang Vinschool&body=Chào dev, tôi muốn góp ý về module ${feedbackCategory}: %0D%0A-- Nội dung của tôi -- %0D%0A${encodeURIComponent(feedbackText)}`}
                    className="flex-1 text-center bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-mono text-xs font-bold py-2.5 rounded-lg active:scale-95 transition-transform shadow-lg block uppercase tracking-wider"
                  >
                    📧 MỞ GỬI EMAIL THẬT NATIVE
                  </a>
                  <button
                    onClick={() => setShowFeedbackModal(false)}
                    className="flex-1 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-mono text-xs font-bold py-2.5 rounded-lg border border-slate-800 transition-all cursor-pointer uppercase"
                  >
                    XONG (ĐÓNG CỬA SỔ)
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Select category */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1.5 font-bold">Chuyên mục đóng góp:</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { value: "Feature Proposal", label: "Đề xuất cải tiến 🚀" },
                      { value: "Bug Report", label: "Báo lỗi game 🐛" },
                      { value: "Learning Feel", label: "Cảm xúc học tập 🌸" },
                      { value: "General Enquiry", label: "Chủ đề khác 📝" }
                    ].map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setFeedbackCategory(item.value)}
                        className={`text-left p-2.5 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                          feedbackCategory === item.value
                            ? "bg-cyan-500/10 border-cyan-400/80 text-cyan-300"
                            : "bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Textarea suggestion */}
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1 font-bold">Nội dung đề xuất / Ý kiến đóng góp:</label>
                  <textarea
                    rows={4}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Giang chia sẻ cảm xúc học tập, đề đạt nâng cấp tính năng lofi hay góp ý nâng cấp độ khó game đấu ở đây nhé..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-sans text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                {/* Submitting buttons */}
                <div className="flex gap-2.5 pt-1">
                  <button
                    disabled={isSendingFeedback || !feedbackText.trim()}
                    onClick={submitFeedback}
                    className="flex-1 bg-gradient-to-r from-cyan-500 to-amber-500 hover:from-cyan-400 hover:to-amber-400 disabled:opacity-50 text-slate-950 font-sans text-xs font-extrabold py-2.5 rounded-xl transition-transform active:scale-95 cursor-pointer shadow-lg shadow-cyan-950/20 uppercase tracking-widest text-center"
                  >
                    {isSendingFeedback ? "ĐANG GỬI THƯ..." : "GỬI Ý KIẾN NGAY CẬP NHẬT 🚀"}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* 🎙️ GÓC XÁC THỰC GIỌNG NÓI CHO GIANG */}
      {pendingVoiceTranscript !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border-2 border-cyan-500 rounded-2xl max-w-lg w-full p-6 text-sans shadow-2xl relative overflow-hidden"
          >
            {/* Corner ambient glow */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-500/10 to-transparent blur-xl pointer-events-none"></div>

            <div className="flex items-center gap-2 text-cyan-400 font-mono text-sm font-extrabold uppercase mb-4 pb-2 border-b border-slate-805">
              <Mic size={16} className={isChatConversationalMode ? "text-purple-400 animate-pulse" : "text-cyan-400 animate-pulse"} />
              <span>{isChatConversationalMode ? "💬 XÁC NHẬN NỘI DUNG TÂM SỰ CÙNG AI" : "XÁC NHẬN CHỈ THỊ GIỌNG NÓI 🎙️"}</span>
            </div>

            <p className="text-xs text-slate-350 leading-relaxed font-sans mb-3 text-center">
              {isChatConversationalMode 
                ? "Giang ơi! Con có thể xem lại lời tâm sự của mình bên dưới, chỉnh sửa gõ tự do cho đúng ý và cảm xúc con mong muốn rồi bấm Gửi nhé!"
                : "Giang ơi! Bạn đồng hành vừa nghe thấy chỉ thị của con. Con có thể giữ nguyên, tự gõ sửa lại nội dung cho siêu chuẩn, rồi bấm XÁC NHẬN để tớ bẻ khoá điều khiển nhé!"}
            </p>

            {/* Editable display input */}
            <div className="space-y-3 mb-4">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block mb-1 font-bold">Nội dung nghe được:</span>
                <input
                  type="text"
                  value={editedVoiceQuery}
                  onChange={(e) => setEditedVoiceQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-slate-100 font-sans focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  placeholder="Gõ điều gì con muốn yêu cầu..."
                />
              </div>

              {/* Dynamic Hints / Recognized Category Indicator */}
              <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 text-xs">
                <span className="text-[10px] font-mono text-amber-500 uppercase tracking-wider block mb-2 font-black select-none">
                  🎯 Dự báo hành động tương thích:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(editedVoiceQuery.toLowerCase().includes("sảnh") || editedVoiceQuery.toLowerCase().includes("lobby") || editedVoiceQuery.toLowerCase().includes("trang chủ")) && (
                    <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-1 rounded text-[10px] font-mono font-bold animate-pulse">
                      🏠 Quay về sảnh học tập
                    </span>
                  )}
                  {(editedVoiceQuery.toLowerCase().includes("làm bài") || editedVoiceQuery.toLowerCase().includes("arena") || editedVoiceQuery.toLowerCase().includes("chiến") || editedVoiceQuery.toLowerCase().includes("học bài")) && (
                    <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-1 rounded text-[10px] font-mono font-bold animate-pulse">
                      ⚔️ Mở phòng làm bài Arena
                    </span>
                  )}
                  {(editedVoiceQuery.toLowerCase().includes("sạc") || editedVoiceQuery.toLowerCase().includes("oxy") || editedVoiceQuery.toLowerCase().includes("thư giãn") || editedVoiceQuery.toLowerCase().includes("reset") || editedVoiceQuery.toLowerCase().includes("nạp đạn") || editedVoiceQuery.toLowerCase().includes("sạc pin")) && (
                    <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-1 rounded text-[10px] font-mono font-bold animate-pulse">
                      🔋 Sạc Oxy nhịp thở xả stress
                    </span>
                  )}
                  {(editedVoiceQuery.toLowerCase().includes("tra từ") || editedVoiceQuery.toLowerCase().includes("từ điển") || editedVoiceQuery.toLowerCase().includes("mỏ neo") || editedVoiceQuery.toLowerCase().includes("search")) && (
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded text-[10px] font-mono font-bold animate-pulse">
                      📖 Tra cứu mỏ neo học thuật
                    </span>
                  )}
                  {(editedVoiceQuery.toLowerCase().includes("cố vấn") || editedVoiceQuery.toLowerCase().includes("chatbot") || editedVoiceQuery.toLowerCase().includes("ai") || editedVoiceQuery.toLowerCase().includes("hỏi")) && (
                    <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-1 rounded text-[10px] font-mono font-bold animate-pulse">
                      🤖 Hỏi cố vấn AI giải cứu
                    </span>
                  )}
                  {!["sảnh", "lobby", "trang chủ", "làm bài", "arena", "chiến", "học bài", "sạc", "oxy", "thư giãn", "reset", "nạp đạn", "sạc pin", "tra từ", "từ điển", "mỏ neo", "search", "cố vấn", "chatbot", "ai", "hỏi"].some(cmd => editedVoiceQuery.toLowerCase().includes(cmd)) && (
                    <span className="bg-slate-800 text-slate-400 border border-slate-700 px-2 py-1 rounded text-[10px] font-mono font-bold">
                      💬 Chuyển thảo luận hỏi đáp cho Cố vấn AI
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Suggestions list */}
            <div className="mb-4">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1.5 font-bold">Mẹo gợi ý lệnh mẫu nhanh (bấm để tự điền):</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditedVoiceQuery("Quay về sảnh")}
                  className="bg-slate-950 hover:bg-slate-850 text-slate-350 hover:text-slate-100 text-left px-2.5 py-1.5 rounded border border-slate-850 text-[11px] font-sans truncate cursor-pointer transition-colors"
                >
                  🏠 "Quay về sảnh"
                </button>
                <button
                  type="button"
                  onClick={() => setEditedVoiceQuery("Vào làm bài")}
                  className="bg-slate-950 hover:bg-slate-850 text-slate-350 hover:text-slate-100 text-left px-2.5 py-1.5 rounded border border-slate-850 text-[11px] font-sans truncate cursor-pointer transition-colors"
                >
                  ⚔️ "Vào làm bài arena"
                </button>
                <button
                  type="button"
                  onClick={() => setEditedVoiceQuery("Sạc oxy nhịp thở")}
                  className="bg-slate-950 hover:bg-slate-850 text-slate-350 hover:text-slate-100 text-left px-2.5 py-1.5 rounded border border-slate-850 text-[11px] font-sans truncate cursor-pointer transition-colors"
                >
                  🔋 "Sạc oxy thư giãn"
                </button>
                <button
                  type="button"
                  onClick={() => setEditedVoiceQuery("Cố vấn ơi giải thích")}
                  className="bg-slate-950 hover:bg-slate-850 text-slate-350 hover:text-slate-100 text-left px-2.5 py-1.5 rounded border border-slate-850 text-[11px] font-sans truncate cursor-pointer transition-colors"
                >
                  🤖 "Cố vấn ơi..."
                </button>
              </div>
            </div>

            {/* Confirmation workflow triggers */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setPendingVoiceTranscript(null);
                  startVoiceControl(); // restart recording
                }}
                className="flex-1 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 font-mono text-xs font-bold py-2.5 rounded-xl border border-slate-805 transition-all text-center cursor-pointer"
              >
                🎙️ NÓI LẠI
              </button>

              <button
                type="button"
                onClick={() => {
                  const finalQuery = editedVoiceQuery.trim();
                  setPendingVoiceTranscript(null);
                  if (finalQuery) {
                    if (isChatConversationalMode) {
                      setCurrentScreen("lobby");
                      setActiveTab("chat");
                      setChatbotVoiceQuery(finalQuery);
                      triggerSpeak(
                        "Consulting AI companion.",
                        "Cố vấn AI kín đang lắng nghe tâm sự riêng tư của Giang. Phản hồi sẽ hiển thị ngay tại bảng tin trò chuyện bảo mật nhé con!"
                      );
                    } else {
                      handleVoiceCommand(finalQuery);
                    }
                  }
                }}
                className={`flex-1 font-sans text-xs font-extrabold py-2.5 rounded-xl transition-all active:scale-95 cursor-pointer shadow-lg uppercase tracking-wider text-center ${
                  isChatConversationalMode 
                    ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-amber-950/20" 
                    : "bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 shadow-cyan-950/20"
                }`}
              >
                {isChatConversationalMode ? "GỬI TÂM SỰ CHO AI 💬" : "XÁC NHẬN CHẠY LỆNH 🚀"}
              </button>
            </div>

            {isChatConversationalMode && (
              <div className="mt-3 p-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[9.5px] text-amber-300 font-sans text-center leading-normal select-none">
                🔒 <strong>RÀO CHẮN BẢO MẬT:</strong> Tâm sự phòng trò chuyện của con hoạt động hoàn toàn bảo mật cục bộ ở local. Không lưu trữ trên máy chủ phụ, cam kết an toàn tuyệt đối 100%.
              </div>
            )}

            <div className="text-center mt-3">
              <button
                type="button"
                onClick={() => {
                  setPendingVoiceTranscript(null);
                  triggerSpeak("Voice command canceled.", "Đã hủy lệnh giọng nói rồi nhé Giang.");
                }}
                className="text-[10px] font-mono text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-wider underline cursor-pointer"
              >
                HỦY BỎ & ĐÓNG
              </button>
            </div>

          </motion.div>
        </div>
      )}

      {/* 🔮 FLOATING LIVE MICROPHONE DASHBOARD */}
      {isVoiceControlling && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            className="bg-slate-900/95 backdrop-blur-md border border-cyan-500/50 rounded-2xl p-4 shadow-[0_0_20px_rgba(6,182,212,0.15)] text-sans relative overflow-hidden"
          >
            {/* Visual audio wave simulation */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-amber-400 to-cyan-500 animate-pulse animate-duration-1000"></div>

            <div className="flex items-start gap-3">
              <div className="relative">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-400">
                  <Mic size={18} className="animate-pulse" />
                </span>
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-mono text-cyan-400 font-extrabold tracking-wider uppercase">
                    BÀN PHÍM GIỌNG NÓI ĐANG NGHE...
                  </h4>
                  <span className="text-[9px] font-mono text-red-400 font-extrabold animate-pulse">
                    LIVE MIC
                  </span>
                </div>
                
                {/* Live Real-Time Transcript Preview */}
                <p className="text-xs text-slate-100 font-sans mt-1.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 line-clamp-2 min-h-[44px]">
                  {interimText.trim() ? (
                    <span className="italic font-medium">"{interimText}"</span>
                  ) : (
                    <span className="text-slate-500 italic">"Giang cứ nói tự nhiên nhé! Tớ đang chờ..."</span>
                  )}
                </p>

                {/* Spectacular Responsive Equalizer / Soundwave Visualizer */}
                <div className="my-3 p-2 bg-slate-950/80 rounded-xl border border-slate-800 flex flex-col items-center justify-center gap-2">
                  <div className="flex items-end justify-center gap-1.5 h-12 w-full px-4">
                    {micVolumeBars.map((height, i) => (
                      <div
                        key={i}
                        className="w-1.5 rounded-full transition-all duration-75 bg-gradient-to-t from-cyan-500 via-emerald-400 to-amber-400 shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between w-full px-1 text-[9px] font-mono text-slate-400 select-none">
                    <div className="flex items-center gap-1">
                      <span className={`h-1.5 w-1.5 rounded-full ${micPermissionState === 'granted' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
                      <span>
                        {micPermissionState === "granted" 
                          ? "MIC: ACTIVE (ĐANG ĐÓN SÓNG ÂM)" 
                          : "⚠️ CHROME ĐANG CHẶN MIC TRONG KHUNG NHỎ"}
                      </span>
                    </div>
                    <span>FREQ METER</span>
                  </div>
                </div>

                {/* Interactive Iframe Mic Bypass Guide */}
                {micPermissionState === "denied" && (
                  <div className="mb-2.5 p-2 bg-amber-500/10 border border-amber-500/30 rounded-xl text-[10px] text-amber-300 leading-normal font-sans shadow-inner select-none space-y-2">
                    <p>
                      💡 <strong>MẸO CHẠY MIC:</strong> Khung hiển thị nhỏ bị trình duyệt hạn chế Microphone. Giang hãy bấm nút <strong>"Open in Premium New Tab ↗️"</strong> ở góc trên bên phải để bật Mic nói tẹt ga nhé con! Hoặc sử dụng bảng giả lập dưới dây:
                    </p>
                    
                    {/* Integrated simulator typing & click panel inside guide */}
                    <div className="p-2 bg-slate-950/90 border border-slate-800 rounded-lg space-y-2 text-slate-100">
                      <div className="flex items-center justify-between text-[8px] font-mono text-cyan-400 font-extrabold pb-1 border-b border-slate-900 leading-none">
                        <span>⌨️ GIẢ LẬP LỆNH GIỌNG NÓI HOÀN TOÀN:</span>
                      </div>
                      
                      <div className="flex gap-1">
                        <input 
                          type="text"
                          placeholder="Nhập lệnh (về sảnh, làm bài, sạc oxy, hỏi ai...)"
                          value={interimText}
                          onChange={(e) => setInterimText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              latestTranscriptRef.current = interimText;
                              stopVoiceControlAndProcess();
                            }
                          }}
                          className="flex-1 bg-slate-900 text-[10px] font-sans text-slate-100 rounded border border-slate-800 px-1.5 py-1 placeholder-slate-750 focus:outline-none focus:border-cyan-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            latestTranscriptRef.current = interimText;
                            stopVoiceControlAndProcess();
                          }}
                          className="px-2 py-1 bg-cyan-600 hover:bg-cyan-500 text-slate-950 text-[10px] font-mono font-black rounded active:scale-95 transition-all text-center uppercase leading-none"
                        >
                          GỬI 🚀
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-1 pt-0.5">
                        {[
                          { text: "về sảnh", label: "Sảnh 🏠" },
                          { text: "làm bài", label: "Làm bài ⚔️" },
                          { text: "sạc oxy", label: "Sạc Oxy 🧘" },
                          { text: "từ điển", label: "Từ điển 📖" },
                          { text: "cố vấn", label: "Hỏi AI 💬" },
                          { text: "khởi động", label: "Warmup 🎰" }
                        ].map((cmd) => (
                          <button
                            key={cmd.text}
                            type="button"
                            onClick={() => {
                              setInterimText(cmd.text);
                              latestTranscriptRef.current = cmd.text;
                              handleVoiceCommand(cmd.text);
                              setIsVoiceControlling(false);
                            }}
                            className="px-1.5 py-1 text-[8px] font-sans bg-slate-900 hover:bg-slate-850 text-slate-300 rounded border border-slate-800 transition-all cursor-pointer text-center truncate leading-none uppercase font-extrabold"
                          >
                            {cmd.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Compact Trò chuyện / Lệnh switcher */}
                <div className="my-2.5 p-2 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2 select-none">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono text-slate-400">CHẾ ĐỘ MIC:</span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => {
                          setIsChatConversationalMode(false);
                          triggerSpeak("System command controller mode selected.", "Đã chuyển sang chế độ Mic tối ưu Điều khiển các chỉ lệnh hệ thống rồi nhé Giang.");
                        }}
                        className={`px-2 py-1 text-[9px] font-mono font-bold rounded transition-all cursor-pointer ${
                          !isChatConversationalMode 
                            ? "bg-cyan-500 text-slate-950 font-black" 
                            : "bg-slate-900 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        🧭 CHỈ THỊ LỆNH
                      </button>
                      <button
                        onClick={() => {
                          setIsChatConversationalMode(true);
                          triggerSpeak(
                            "Conversational helper mode engaged. Enjoy your private secure local session.",
                            "Kích hoạt chế độ Trò chuyện Tâm sự AI. Phiên đối thoại chạy bảo mật local cục bộ, cam kết không ai có thể can thiệp."
                          );
                        }}
                        className={`px-2 py-1 text-[9px] font-mono font-bold rounded transition-all cursor-pointer ${
                          isChatConversationalMode 
                            ? "bg-amber-500 text-slate-950 font-black shadow-[0_0_8px_rgba(245,158,11,0.4)]" 
                            : "bg-slate-900 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        💬 TRÒ CHUYỆN AI
                      </button>
                    </div>
                  </div>

                  {isChatConversationalMode && (
                    <div className="p-1 px-1.5 bg-amber-500/10 border border-amber-500/20 rounded-md text-[8.5px] text-amber-300 leading-normal font-sans">
                      🔒 <strong>LOCAL DIALOGUES PROT:</strong> Cuộc hội thoại và tâm sự cảm xúc của con được bách hóa bảo mật tại local, không trung gian theo dõi.
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-2.5 p-1 rounded-lg bg-slate-950/45 border border-slate-800/60 select-none">
                  <span className="text-[9px] font-mono text-amber-500 font-bold block">
                    🌈 Nói "Về sảnh", "Làm bài", "Sạc oxy", "Tra từ [từ]" hoặc gõ trực tiếp câu hỏi!
                  </span>
                </div>

                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (recognitionRef.current) {
                        recognitionRef.current.stop();
                      }
                      setIsVoiceControlling(false);
                      triggerSpeak("Voice deactivated.", "Đã tắt chế độ mic rồi nhé Giang.");
                    }}
                    className="flex-1 bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-slate-200 text-[10px] font-mono font-bold py-1.5 rounded-lg border border-slate-800 transition-all text-center cursor-pointer"
                  >
                    HỦY BỎ
                  </button>

                  <button
                    type="button"
                    onClick={stopVoiceControlAndProcess}
                    className="flex-1 bg-gradient-to-r from-red-500 to-amber-500 hover:from-red-400 hover:to-amber-400 text-slate-950 text-[10px] font-sans font-extrabold py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer uppercase tracking-wider text-center flex items-center justify-center gap-1 shadow-lg shadow-red-950/20"
                  >
                    <Square size={10} className="fill-current" />
                    <span>DỪNG NÓI & NẠP LỆNH 🛑</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
