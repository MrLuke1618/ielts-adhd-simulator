import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Target,
  Volume2,
  VolumeX,
  BookOpen,
  Headphones,
  Trophy,
  Upload,
  Search,
  MessageSquare,
  Gamepad2,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Flame,
  Zap,
  Wind,
  Key,
  Wifi,
  WifiOff,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  Eye,
  EyeOff,
  Clock,
  Send,
  X,
} from "lucide-react";
import { questsData, Quest, sniperDictionary, DictionaryEntry } from "./questsData";
import KokoroStage, {
  KokoroMood,
  KokoroScene,
  speakBalancedText,
  sanitizeSpokenText,
} from "./components/KokoroStage";
import FocusAudio from "./components/FocusAudio";
import ResetMode from "./components/ResetMode";
import SniperSearch from "./components/SniperSearch";
import SniperChatbot from "./components/SniperChatbot";
import SniperWarmupGame from "./components/SniperWarmupGame";

type HubMode = "reading" | "listening" | "mock" | "uplink" | "vocab" | "mentor" | "warmup";

const DEFAULT_GUIDE =
  "Hover or focus any control, quest tab, or answer button to preview its exact action. Press [F10] to exit.";

const localAcademicTermsMap: Record<string, DictionaryEntry> = {
  management: {
    meaning: "Sự quản lý, kiểm soát, vận hành",
    context: "Mô tả cách thức vận hành và bảo tồn đất đai, nguồn lực hữu hạn.",
    synonyms: ["administration", "supervision", "control"],
  },
  development: {
    meaning: "Sự phát triển, tiến trình mở rộng",
    context: "Khoa học hoặc hạ tầng được đầu tư phát triển theo chu kỳ.",
    synonyms: ["evolution", "growth", "expansion"],
  },
  environment: {
    meaning: "Môi trường tự nhiên hoặc sinh quyển",
    context: "Hệ thống các nhân tố tự nhiên tác động trực tiếp đến chất lượng sống.",
    synonyms: ["ecological system", "habitat", "biosphere"],
  },
  traditional: {
    meaning: "Mang tính truyền thống, kế thừa lâu đời",
    context: "Các phương thức canh tác hoặc sản xuất nông nghiệp truyền thống.",
    synonyms: ["conventional", "customary", "long-established"],
  },
  production: {
    meaning: "Sự sản xuất, chế tạo thực phẩm hoặc hàng hóa",
    context: "Vận hành chuỗi cung ứng tạo ra nguyên liệu hoặc hàng hóa.",
    synonyms: ["manufacturing", "creation", "generation"],
  },
};

const stripHtmlTags = (html: string): string => {
  if (!html) return "";
  return html.replace(/<[^>]*>/g, "");
};

const splitPassageChunks = (html: string, maxChars = 460): string[] => {
  const clean = html.trim();
  if (!clean) return [""];
  const sentences = clean.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length > maxChars && current.trim().length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [clean];
};

const formatClock = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function App() {
  // Primary Mode & Carousel Navigation
  const [hubMode, setHubMode] = useState<HubMode>("reading");
  const [questIndex, setQuestIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [passageChunkIndex, setPassageChunkIndex] = useState(0);
  const [filteredType, setFilteredType] = useState<"all" | "input" | "tfng" | "matching" | "mcq">("all");

  // ADHD Focus Timer (25-minute Pomodoro) & Gamification Stats
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [score, setScore] = useState(150);
  const [streak, setStreak] = useState(3);
  const [ammo, setAmmo] = useState(12);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Kokoro Live Stage & Voice Cue State
  const [kokoroMood, setKokoroMood] = useState<KokoroMood>("idle");
  const [cueText, setCueText] = useState(
    "Ready for IELTS Sniper focus! Pick a target and fire your best answer."
  );
  const [cueSubtext, setCueSubtext] = useState(
    "Chào Giang! Chọn một mục tiêu IELTS và bắn hạ bẫy Cambridge nhé."
  );
  const [activeWordIndex, setActiveWordIndex] = useState(-1);
  const [voiceCueEnabled, setVoiceCueEnabled] = useState(true);
  const cancelSpeakRef = useRef<(() => void) | null>(null);

  // Audio Wave & Modals
  const [currentWave, setCurrentWave] = useState<"BINAURAL" | "BROWN" | "LOFI">("BINAURAL");
  const [showResetModal, setShowResetModal] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [customApiKey, setCustomApiKey] = useState(
    () => localStorage.getItem("giang_gemini_api_key") || ""
  );
  const [onlineReady, setOnlineReady] = useState(false);
  const [isRealExamMode, setIsRealExamMode] = useState(false);

  // Hover Guide Zone
  const [guideText, setGuideText] = useState(DEFAULT_GUIDE);

  // Custom Uplink & Dictionary
  const [customQuests, setCustomQuests] = useState<Quest[]>([]);
  const [customDictionary, setCustomDictionary] = useState<Record<string, DictionaryEntry>>({});
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadText, setUploadText] = useState("");
  const [uplinkSubTab, setUplinkSubTab] = useState<"upload" | "library">("upload");
  const [isGenerating, setIsGenerating] = useState(false);
  const [uplinkStatus, setUplinkStatus] = useState<string | null>(null);

  // Answers & AI Examiner Evaluation
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [evalResult, setEvalResult] = useState<
    Record<string, { correct: boolean; critique: string; tip: string } | null>
  >({});
  const [selectedWord, setSelectedWord] = useState<string | null>(null);

  // Listening Audio Player
  const [listeningPlaying, setListeningPlaying] = useState(false);
  const [listeningRate, setListeningRate] = useState(1.0);
  const [listeningProgress, setListeningProgress] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const listeningIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Mock Exam State
  const [mockType, setMockType] = useState<"reading" | "listening">("reading");
  const [mockIdx, setMockIdx] = useState(0);
  const [mockAnswers, setMockAnswers] = useState<Record<string, string>>({});
  const [mockTimeRemaining, setMockTimeRemaining] = useState(3600);
  const [mockRunning, setMockRunning] = useState(false);
  const [mockResult, setMockResult] = useState<{
    correctCount: number;
    maxCount: number;
    band: number;
    notes: string;
  } | null>(null);

  // Vocab Glossary Pagination & Mentor Voice Query
  const [glossaryPage, setGlossaryPage] = useState(0);
  const [chatbotVoiceQuery, setChatbotVoiceQuery] = useState("");

  // Portfolio [F10] Exit Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F10") {
        e.preventDefault();
        window.parent.postMessage({ type: "PORTFOLIO_EXIT_GAME" }, "*");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Backend Gemini config status check
  useEffect(() => {
    const headers: Record<string, string> = {};
    if (customApiKey) headers["x-api-key"] = customApiKey;
    fetch("/api/config-status", { headers })
      .then((r) => r.json())
      .then((d) => setOnlineReady(Boolean(d?.onlineReady)))
      .catch(() => setOnlineReady(false));
  }, [customApiKey]);

  // ADHD Focus Timer Countdown
  useEffect(() => {
    if (!focusRunning) return;
    const id = setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          triggerSpeak(
            "Focus sprint complete! Take a deep breath and recharge oxygen.",
            "Hết phiên tập trung 25 phút rồi! Giang nghỉ ngơi hít thở sâu nhé."
          );
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [focusRunning]);

  // Mock Exam 60-min Timer
  useEffect(() => {
    if (hubMode !== "mock" || !mockRunning || mockResult) return;
    const id = setInterval(() => {
      setMockTimeRemaining((prev) => {
        if (prev <= 1) {
          submitMockExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [hubMode, mockRunning, mockResult]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      cancelSpeakRef.current?.();
      if (listeningIntervalRef.current) clearInterval(listeningIntervalRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Speak helper wired to KokoroStage
  const triggerSpeak = (
    enOrObj: string | { en: string; vi: string },
    maybeVi?: string,
    moodAfter: KokoroMood = "idle"
  ) => {
    const enRaw = typeof enOrObj === "string" ? enOrObj : enOrObj.en;
    const viRaw = typeof enOrObj === "string" ? maybeVi || "" : enOrObj.vi;
    const enClean = sanitizeSpokenText(enRaw);
    const viClean = sanitizeSpokenText(viRaw);

    setCueText(enClean);
    setCueSubtext(viClean);

    cancelSpeakRef.current?.();
    if (!voiceCueEnabled) {
      setKokoroMood(moodAfter);
      setActiveWordIndex(-1);
      return;
    }

    setKokoroMood("speaking");
    cancelSpeakRef.current = speakBalancedText(enClean, "en", {
      rate: 0.94,
      onWordIndex: (idx) => setActiveWordIndex(idx),
      onComplete: () => {
        setActiveWordIndex(-1);
        setKokoroMood(moodAfter);
      },
    });
  };

  // Filtered Quests for Reading / Listening
  const allQuests = useMemo(() => [...customQuests, ...questsData], [customQuests]);

  const activeQuests = useMemo(() => {
    const skillTarget = hubMode === "listening" ? "listening" : "reading";
    return allQuests.filter((q) => {
      const isListening =
        q.id.includes("-l") || q.chapter.toLowerCase().includes("listening");
      const matchesSkill = skillTarget === "listening" ? isListening : !isListening;
      const matchesType =
        filteredType === "all" || q.questions.some((ques) => ques.type === filteredType);
      return matchesSkill && matchesType;
    });
  }, [allQuests, hubMode, filteredType]);

  const safeQuestIndex = activeQuests.length > 0 ? questIndex % activeQuests.length : 0;
  const activeQuest = activeQuests[safeQuestIndex] || allQuests[0];

  const activeQuestions = useMemo(() => {
    if (!activeQuest) return [];
    if (filteredType === "all") return activeQuest.questions;
    const filtered = activeQuest.questions.filter((q) => q.type === filteredType);
    return filtered.length > 0 ? filtered : activeQuest.questions;
  }, [activeQuest, filteredType]);

  const safeQuestionIndex =
    activeQuestions.length > 0 ? questionIndex % activeQuestions.length : 0;
  const activeQuestion = activeQuestions[safeQuestionIndex];

  const passageChunks = useMemo(
    () => splitPassageChunks(activeQuest?.passage || "", 440),
    [activeQuest]
  );
  const safeChunkIndex =
    passageChunks.length > 0 ? passageChunkIndex % passageChunks.length : 0;

  // Reset sub-indices when switching quest or mode
  const selectQuestIndex = (idx: number) => {
    stopListeningAudio();
    const len = activeQuests.length || 1;
    setQuestIndex((idx + len) % len);
    setQuestionIndex(0);
    setPassageChunkIndex(0);
    setSelectedWord(null);
  };

  // Listening Audio Controls
  const stopListeningAudio = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (listeningIntervalRef.current) {
      clearInterval(listeningIntervalRef.current);
      listeningIntervalRef.current = null;
    }
    setListeningPlaying(false);
    setListeningProgress(0);
  };

  const startListeningAudio = (htmlText: string) => {
    cancelSpeakRef.current?.();
    stopListeningAudio();
    const cleanText = sanitizeSpokenText(stripHtmlTags(htmlText));
    if (!cleanText || typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = "en-US";
    utter.rate = listeningRate;
    setListeningPlaying(true);
    setKokoroMood("speaking");

    const wordCount = cleanText.split(/\s+/).length;
    const approxDuration = Math.max(8, (wordCount / (135 * listeningRate)) * 60);
    let elapsed = 0;

    listeningIntervalRef.current = setInterval(() => {
      elapsed += 0.5;
      setListeningProgress(Math.min(99, Math.round((elapsed / approxDuration) * 100)));
    }, 500);

    utter.onend = () => {
      setListeningPlaying(false);
      setListeningProgress(100);
      setKokoroMood("idle");
      if (listeningIntervalRef.current) clearInterval(listeningIntervalRef.current);
    };
    utter.onerror = () => {
      setListeningPlaying(false);
      setKokoroMood("idle");
      if (listeningIntervalRef.current) clearInterval(listeningIntervalRef.current);
    };
    window.speechSynthesis.speak(utter);
  };

  // Evaluate Answer with XP, Combo, Ammo, and Kokoro reaction
  const handleEvaluateAnswer = (qId: string, submitted?: string) => {
    const qObj = activeQuest?.questions.find((q) => q.id === qId);
    if (!qObj) return;
    const answerVal = (submitted ?? userAnswers[qId] ?? "").trim();
    if (!answerVal) return;

    if (submitted !== undefined) {
      setUserAnswers((prev) => ({ ...prev, [qId]: submitted }));
    }

    const normalizedUser = answerVal.toLowerCase();
    const normalizedCorrect = qObj.correctAnswer.trim().toLowerCase();
    const isCorrect =
      normalizedUser === normalizedCorrect ||
      (qObj.type !== "input" && normalizedCorrect.startsWith(normalizedUser));

    setAmmo((prev) => Math.max(0, prev - 1));

    if (isCorrect) {
      setScore((prev) => prev + 50 + streak * 10);
      setStreak((prev) => prev + 1);
      setKokoroMood("correct");
      setEvalResult((prev) => ({
        ...prev,
        [qId]: {
          correct: true,
          critique: "Target hit! +50 XP added to your Ferrari Brain.",
          tip: qObj.examinerTip,
        },
      }));
      triggerSpeak(
        "Direct hit, Giang! You bypassed the Cambridge trap cleanly.",
        "Chuẩn xác tuyệt đối! Bắt bài giám khảo Cambridge rồi Giang ơi.",
        "correct"
      );
    } else {
      setStreak(0);
      setKokoroMood("wrong");
      const checkVar =
        qObj.judgeCheckVar ||
        "Shot missed the Cambridge anchor! Review the examiner tip and fire again.";
      setEvalResult((prev) => ({
        ...prev,
        [qId]: {
          correct: false,
          critique: checkVar,
          tip: qObj.examinerTip,
        },
      }));
      triggerSpeak(
        "Trap alert! Check the examiner tip and reload your focus.",
        checkVar,
        "wrong"
      );
    }
  };

  // Clickable .visual-anchor words in passage
  const handlePassageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest(".visual-anchor") as HTMLElement | null;
    if (!anchor) return;
    const rawWord = (anchor.getAttribute("data-word") || anchor.textContent || "")
      .trim()
      .toLowerCase();
    if (!rawWord) return;
    setSelectedWord(rawWord);
    triggerSpeak(
      `Locked onto anchor word: ${rawWord}.`,
      `Đã khóa mục tiêu từ vựng: ${rawWord}.`
    );
  };

  const lookupWordEntry = (word: string): DictionaryEntry | null => {
    const key = word.toLowerCase().trim();
    const merged = { ...sniperDictionary, ...customDictionary, ...localAcademicTermsMap };
    if (merged[key]) return merged[key];
    const partialKey = Object.keys(merged).find((k) => key.includes(k) || k.includes(key));
    return partialKey ? merged[partialKey] : null;
  };

  // Custom AI Uplink Submit
  const handleUplinkSubmit = async () => {
    if (!uploadText.trim()) return;
    setIsGenerating(true);
    setKokoroMood("loading");
    setUplinkStatus(null);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (customApiKey) headers["x-api-key"] = customApiKey;
      const res = await fetch("/api/generate-questions", {
        method: "POST",
        headers,
        body: JSON.stringify({ title: uploadTitle.trim(), text: uploadText.trim() }),
      });

      if (!res.ok) throw new Error("Offline or API error");
      const data = await res.json();
      const newQuest: Quest = {
        id: `custom-${Date.now()}`,
        title: data.title || uploadTitle || "CUSTOM AI SNIPER PASSAGE",
        arena: "judge",
        chapter: "AI Uplink Passage",
        instruction: data.instruction || "Scan highlighted anchors and defeat the trap.",
        audioDescription: "AI Uplink Active",
        passage: data.passage || uploadText,
        questions: data.questions || [],
      };
      if (data.dictionary) {
        setCustomDictionary((prev) => ({ ...prev, ...data.dictionary }));
      }
      setCustomQuests((prev) => [newQuest, ...prev]);
      setUplinkStatus("Generated Gemini AI quest! Switching to Reading Arena.");
      setHubMode("reading");
      setQuestIndex(0);
      setQuestionIndex(0);
      triggerSpeak(
        "Gemini processed your document and locked new academic anchors.",
        "AI đã phân tích xong tài liệu và tạo bộ câu hỏi bẫy cho Giang!",
        "correct"
      );
    } catch {
      // Clean deterministic offline fallback
      const words = uploadText.trim().split(/\s+/);
      const anchorWord =
        words.find((w) => w.length > 6)?.replace(/[^a-zA-Z]/g, "") || "academic";
      const offlineQuest: Quest = {
        id: `local-${Date.now()}`,
        title: uploadTitle.trim() || "LOCAL FOCUS CHUNK",
        arena: "judge",
        chapter: "Local Uplink",
        instruction: "Scan the highlighted anchor term and verify the claim.",
        audioDescription: "Offline Focus Mode",
        passage: uploadText.replace(
          new RegExp(`\\b(${anchorWord})\\b`, "i"),
          `<span class="visual-anchor bg-cyan-500/20 text-cyan-300 font-bold px-1 rounded">$1</span>`
        ),
        questions: [
          {
            id: `loc-q-${Date.now()}`,
            text: `Type the key highlighted anchor term from this excerpt: _______`,
            type: "input",
            correctAnswer: anchorWord,
            examinerTip: `The anchor term is "${anchorWord}".`,
            judgeCheckVar: `Look closely at the highlighted cyan word: "${anchorWord}".`,
          },
        ],
      };
      setCustomQuests((prev) => [offlineQuest, ...prev]);
      setUplinkStatus("Created local focus quest (offline mode).");
      setHubMode("reading");
      setQuestIndex(0);
      setQuestionIndex(0);
      triggerSpeak(
        "Local study chunk ready! Anchors highlighted.",
        "Đã nạp tài liệu chế độ Offline siêu tốc cho Giang!"
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Mock Exam Flat Question List
  const mockQuestions = useMemo(() => {
    const list: { questTitle: string; question: Quest["questions"][number] }[] = [];
    for (const q of questsData) {
      const isL = q.id.includes("-l") || q.chapter.toLowerCase().includes("listening");
      if ((mockType === "listening" && isL) || (mockType === "reading" && !isL)) {
        for (const item of q.questions) {
          list.push({ questTitle: q.title, question: item });
        }
      }
    }
    return list;
  }, [mockType]);

  const safeMockIdx = mockQuestions.length > 0 ? mockIdx % mockQuestions.length : 0;
  const activeMockItem = mockQuestions[safeMockIdx];

  const submitMockExam = () => {
    let correctCount = 0;
    for (const item of mockQuestions) {
      const userAns = (mockAnswers[item.question.id] || "").trim().toLowerCase();
      const corr = item.question.correctAnswer.trim().toLowerCase();
      if (
        userAns &&
        (userAns === corr || (item.question.type !== "input" && corr.startsWith(userAns)))
      ) {
        correctCount += 1;
      }
    }
    const ratio = mockQuestions.length > 0 ? correctCount / mockQuestions.length : 0;
    const band = Math.max(4.0, Math.min(9.0, Math.round((4.0 + ratio * 5.0) * 2) / 2));
    setMockRunning(false);
    setMockResult({
      correctCount,
      maxCount: mockQuestions.length,
      band,
      notes:
        band >= 7.5
          ? "Elite Sniper precision! Ready for Cambridge exam day."
          : "Solid momentum! Review missed traps in Reading or Listening mode.",
    });
    triggerSpeak(
      `Mock exam complete! Estimated Band ${band.toFixed(1)}.`,
      `Hoàn thành bài thi thử! Band điểm ước tính của Giang là ${band.toFixed(1)}.`,
      band >= 6.5 ? "correct" : "idle"
    );
  };

  // Glossary Pagination (4 items per page, zero scrollbars)
  const glossaryEntries = useMemo(() => Object.entries(sniperDictionary), []);
  const GLOSSARY_PER_PAGE = 4;
  const glossaryTotalPages = Math.max(
    1,
    Math.ceil(glossaryEntries.length / GLOSSARY_PER_PAGE)
  );
  const safeGlossaryPage = glossaryPage % glossaryTotalPages;
  const visibleGlossary = glossaryEntries.slice(
    safeGlossaryPage * GLOSSARY_PER_PAGE,
    (safeGlossaryPage + 1) * GLOSSARY_PER_PAGE
  );

  // Context-Aware Kokoro Scene Mapping
  const kokoroScene: KokoroScene = useMemo(() => {
    if (hubMode === "listening" || (hubMode === "mock" && mockType === "listening")) {
      return "listening";
    }
    if (hubMode === "vocab" || selectedWord) return "vocab";
    if (hubMode === "mentor") return "speaking";
    if (hubMode === "uplink") return "writing_t2";
    if (hubMode === "warmup") return "writing_t1";
    return "reading";
  }, [hubMode, mockType, selectedWord]);

  // Hover/Focus Delegation for Below-Menu Guide Zone
  const handleGuideCapture = (e: React.SyntheticEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    const el = target?.closest("[data-guide]") as HTMLElement | null;
    if (el) {
      const msg = el.getAttribute("data-guide");
      if (msg) setGuideText(msg);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const navTabs: { id: HubMode; label: string; icon: React.ReactNode; guide: string }[] = [
    {
      id: "reading",
      label: "Reading",
      icon: <BookOpen size={13} />,
      guide: "Practice chunked Cambridge Reading passages with clickable vocabulary anchors.",
    },
    {
      id: "listening",
      label: "Listening",
      icon: <Headphones size={13} />,
      guide: "Train Cambridge Listening gap-fills and MCQs with the live cassette audio deck.",
    },
    {
      id: "mock",
      label: "Mock Exam",
      icon: <Trophy size={13} />,
      guide: "Take a timed 60-minute IELTS Mock Exam and calculate your estimated Band score.",
    },
    {
      id: "uplink",
      label: "AI Uplink",
      icon: <Upload size={13} />,
      guide: "Paste any article or notes to generate custom IELTS anchor questions with Gemini AI.",
    },
    {
      id: "vocab",
      label: "Vocab",
      icon: <Search size={13} />,
      guide: "Look up academic IELTS vocabulary traps, synonyms, and Vietnamese meanings.",
    },
    {
      id: "mentor",
      label: "Mentor",
      icon: <MessageSquare size={13} />,
      guide: "Chat with your AI IELTS Coach for strategy advice and ADHD anti-procrastination tips.",
    },
    {
      id: "warmup",
      label: "Warmup",
      icon: <Gamepad2 size={13} />,
      guide: "Boost dopamine before studying with a fast synonym reflex mini-game.",
    },
  ];

  return (
    <div
      onMouseOver={handleGuideCapture}
      onFocusCapture={handleGuideCapture}
      onMouseLeave={() => setGuideText(DEFAULT_GUIDE)}
      className={`h-screen w-screen overflow-hidden flex flex-col font-sans select-none transition-colors ${
        isRealExamMode
          ? "bg-neutral-100 text-neutral-900 grayscale contrast-125"
          : "bg-[#060913] text-slate-100"
      }`}
    >
      {/* ═══ TOP COMPACT HUD BAR ═══ */}
      <header className="shrink-0 h-12 px-3 border-b border-slate-800/90 bg-slate-950/95 flex items-center justify-between gap-2 z-30">
        {/* Brand Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-amber-400 flex items-center justify-center text-slate-950 shadow">
            <Target size={16} />
          </div>
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="font-mono text-xs font-black tracking-widest text-cyan-300">
              IELTS SNIPER
            </span>
            <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
              2027 HUD
            </span>
          </div>
        </div>

        {/* Quest / Skill Mode Tabs */}
        <nav className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          {navTabs.map((tab) => {
            const active = hubMode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setHubMode(tab.id);
                  setQuestionIndex(0);
                  setPassageChunkIndex(0);
                  setSelectedWord(null);
                }}
                data-guide={tab.guide}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-cyan-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:text-white hover:bg-slate-800"
                }`}
              >
                {tab.icon}
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Focus Timer & XP Pill + Fullscreen */}
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            data-guide="Live ADHD Focus stats: Pomodoro timer, XP points, streak combo, and laser shells."
            className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono"
          >
            <span className="flex items-center gap-1 text-cyan-300 font-bold">
              <Clock size={12} />
              {formatClock(focusSeconds)}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-amber-300 font-black">{score} XP</span>
            <span className="hidden xl:inline text-emerald-400 font-bold">
              <Flame size={12} className="inline mr-0.5" />
              x{streak}
            </span>
            <span className="hidden xl:inline text-sky-300 font-bold">
              <Zap size={12} className="inline mr-0.5" />
              {ammo}
            </span>
          </div>

          <button
            onClick={() => setIsRealExamMode((v) => !v)}
            data-guide="Toggle high-contrast monochrome Computer-Delivered IELTS Real Exam simulation mode."
            className={`px-2 py-1 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-all ${
              isRealExamMode
                ? "bg-black text-white border-white"
                : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600"
            }`}
          >
            B&W
          </button>

          <button
            onClick={() => setShowApiKeyModal(true)}
            data-guide="Configure your personal Gemini API key for online AI passage generation and mentor chat."
            className={`p-1.5 rounded-lg border cursor-pointer transition-all ${
              onlineReady
                ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
                : "bg-slate-900 border-slate-800 text-amber-300 hover:border-amber-500/40"
            }`}
            aria-label="Configure Gemini API Key"
          >
            <Key size={14} />
          </button>

          <button
            onClick={toggleFullscreen}
            data-guide="Toggle fullscreen mode for distraction-free 16:9 IELTS focus."
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 cursor-pointer transition-all"
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </header>

      {/* ═══ MAIN STAGE: 40% LEFT (KOKORO) / 60% RIGHT (BENTO + CAROUSEL) ═══ */}
      <main className="flex-1 min-h-0 p-2.5 grid grid-cols-1 lg:grid-cols-[40fr_60fr] gap-2.5 overflow-hidden">
        {/* LEFT 40%: Kokoro Live Stage + Compact Hear / Focus Dock */}
        <section className="min-h-0 flex flex-col gap-2 overflow-hidden">
          <KokoroStage
            mood={kokoroMood}
            scene={kokoroScene}
            subtitleText={cueText}
            subtitleSubtext={cueSubtext}
            activeWordIndex={activeWordIndex}
            highlightLabel={selectedWord || activeQuest?.chapter}
            isRealExamMode={isRealExamMode}
            onTapHero={() => triggerSpeak(cueText, cueSubtext)}
          />

          {/* Compact Hear / Focus Bar Docked Underneath */}
          <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-900/90 px-2.5 py-2 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => triggerSpeak(cueText, cueSubtext)}
                data-guide="Replay Kokoro's current coaching cue aloud with word-by-word karaoke highlighting."
                className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-black flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
              >
                <Volume2 size={13} /> Hear
              </button>

              <button
                onClick={() => {
                  const next = !voiceCueEnabled;
                  setVoiceCueEnabled(next);
                  if (!next) {
                    cancelSpeakRef.current?.();
                    setKokoroMood("idle");
                  }
                }}
                data-guide="Switch Kokoro spoken voice cues between Short Cue audio and Silent subtitle mode."
                className={`px-2 py-1.5 rounded-lg border font-mono text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                  voiceCueEnabled
                    ? "bg-slate-950 border-cyan-500/40 text-cyan-300"
                    : "bg-slate-950 border-slate-700 text-slate-400"
                }`}
              >
                {voiceCueEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
                <span>{voiceCueEnabled ? "Cue On" : "Silent"}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setFocusRunning((r) => !r)}
                data-guide="Start or pause the 25-minute ADHD Hyperfocus Pomodoro sprint timer."
                className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                  focusRunning
                    ? "bg-amber-500/20 border-amber-400 text-amber-300"
                    : "bg-slate-950 border-slate-700 text-slate-200 hover:border-cyan-500/40"
                }`}
              >
                {focusRunning ? <Pause size={12} /> : <Play size={12} />}
                <span>Focus</span>
              </button>

              <button
                onClick={() => {
                  setFocusRunning(false);
                  setFocusSeconds(25 * 60);
                }}
                data-guide="Reset the ADHD Focus Pomodoro timer back to 25:00."
                className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Reset Focus Timer"
              >
                <RotateCcw size={12} />
              </button>

              <div
                data-guide="Toggle 40Hz Binaural, Brown Noise, or Lo-Fi focus audio stream."
                className="flex items-center gap-1"
              >
                <FocusAudio currentWave={currentWave} />
              </div>

              <button
                onClick={() => setShowResetModal(true)}
                data-guide="Open the 4-4-4 Breathing Oxygen Reset modal to calm exam anxiety and reload laser shells."
                className="px-2 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs font-black flex items-center gap-1 cursor-pointer"
              >
                <Wind size={12} /> O2
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT 60%: Bento Box + Carousel (Zero Scrollbars) */}
        <section className="min-h-0 flex flex-col gap-2 overflow-hidden">
          {/* ── MODE 1 & 2: READING / LISTENING ARENA ── */}
          {(hubMode === "reading" || hubMode === "listening") && activeQuest && (
            <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
              {/* Top Bento Control Strip: Quest Carousel + Question Type Filter */}
              <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => selectQuestIndex(safeQuestIndex - 1)}
                    data-guide="Switch to the previous Cambridge IELTS passage in this skill track."
                    className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-black">
                    Quest {safeQuestIndex + 1} / {activeQuests.length}
                  </span>
                  <button
                    onClick={() => selectQuestIndex(safeQuestIndex + 1)}
                    data-guide="Advance to the next Cambridge IELTS passage in this skill track."
                    className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "tfng", label: "TFNG" },
                      { id: "input", label: "Fill" },
                      { id: "matching", label: "Match" },
                      { id: "mcq", label: "MCQ" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => {
                        setFilteredType(f.id);
                        setQuestIndex(0);
                        setQuestionIndex(0);
                      }}
                      data-guide={`Filter quests to show ${f.label} question formats.`}
                      className={`px-2 py-1 rounded-md text-xs font-mono font-bold cursor-pointer transition-all ${
                        filteredType === f.id
                          ? "bg-amber-400 text-slate-950"
                          : "bg-slate-950 text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Bento Content Grid: Passage/Deck + 1 Focused Question & AI Examiner */}
              <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-2 gap-2 overflow-hidden">
                {/* Bento Cell A: Chunked Passage OR Listening Tape Deck */}
                <div className="min-h-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 flex flex-col justify-between gap-2 overflow-hidden">
                  <div className="shrink-0 flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono font-bold text-cyan-400 uppercase block">
                        {activeQuest.chapter}
                      </span>
                      <h2 className="text-sm font-extrabold text-slate-100 truncate">
                        {activeQuest.title}
                      </h2>
                    </div>
                    {passageChunks.length > 1 && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() =>
                            setPassageChunkIndex(
                              (safeChunkIndex - 1 + passageChunks.length) %
                                passageChunks.length
                            )
                          }
                          data-guide="Read the previous chunk of this passage without scrolling."
                          className="p-1 rounded bg-slate-950 border border-slate-700 text-slate-200 cursor-pointer"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        <span className="text-xs font-mono text-slate-300 px-1">
                          {safeChunkIndex + 1}/{passageChunks.length}
                        </span>
                        <button
                          onClick={() =>
                            setPassageChunkIndex(
                              (safeChunkIndex + 1) % passageChunks.length
                            )
                          }
                          data-guide="Read the next chunk of this passage without scrolling."
                          className="p-1 rounded bg-slate-950 border border-slate-700 text-slate-200 cursor-pointer"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    )}
                  </div>

                  {hubMode === "listening" ? (
                    <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
                      {/* Compact Listening Deck */}
                      <div className="rounded-xl border border-cyan-500/30 bg-slate-950/90 p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-cyan-300 font-bold">
                            IELTS TAPE DECK
                          </span>
                          <span className="text-emerald-400 font-bold">
                            {listeningPlaying ? "PLAYING" : `${listeningProgress}%`}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all"
                            style={{ width: `${listeningProgress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() =>
                                listeningPlaying
                                  ? stopListeningAudio()
                                  : startListeningAudio(activeQuest.passage)
                              }
                              data-guide="Play or stop the IELTS Listening audio track."
                              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-black cursor-pointer"
                            >
                              {listeningPlaying ? "Stop Tape" : "Play Tape"}
                            </button>
                            <button
                              onClick={() => setShowTranscript((v) => !v)}
                              data-guide="Reveal or hide the audio transcript to verify anchor keywords."
                              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 font-mono text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              {showTranscript ? <EyeOff size={12} /> : <Eye size={12} />}
                              <span>{showTranscript ? "Hide Script" : "Script"}</span>
                            </button>
                          </div>
                          <div className="flex items-center gap-1">
                            {[0.8, 1.0, 1.2].map((rate) => (
                              <button
                                key={rate}
                                onClick={() => setListeningRate(rate)}
                                data-guide={`Set Listening playback speed to ${rate}x.`}
                                className={`px-1.5 py-1 rounded text-xs font-mono font-bold cursor-pointer ${
                                  listeningRate === rate
                                    ? "bg-amber-400 text-slate-950"
                                    : "bg-slate-900 text-slate-300"
                                }`}
                              >
                                {rate}x
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {showTranscript ? (
                        <div
                          onClick={handlePassageClick}
                          className="flex-1 min-h-0 rounded-xl bg-slate-950/70 border border-slate-800 p-2.5 text-sm leading-relaxed text-slate-200 overflow-hidden"
                          dangerouslySetInnerHTML={{
                            __html: passageChunks[safeChunkIndex] || "",
                          }}
                        />
                      ) : (
                        <div className="flex-1 min-h-0 rounded-xl bg-slate-950/50 border border-dashed border-slate-800 p-3 flex items-center justify-center text-center text-xs font-mono text-slate-400">
                          Listen carefully for numbers, dates, and anchor nouns. Click Script if you need visual verification.
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Reading Chunked Passage */
                    <div
                      onClick={handlePassageClick}
                      data-guide="Read the focused passage chunk. Click any highlighted cyan or amber anchor word for instant Vietnamese translation."
                      className="flex-1 min-h-0 rounded-xl bg-slate-950/75 border border-slate-800 p-3 text-sm leading-relaxed text-slate-200 overflow-hidden cursor-pointer"
                      dangerouslySetInnerHTML={{
                        __html: passageChunks[safeChunkIndex] || "",
                      }}
                    />
                  )}

                  {/* Inline Anchor Word Lookup Pill */}
                  {selectedWord && (
                    <div className="shrink-0 rounded-xl border border-amber-500/40 bg-amber-950/30 px-3 py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-mono font-black text-amber-300 uppercase">
                          {selectedWord}
                        </span>
                        <p className="text-xs text-slate-200 truncate">
                          {lookupWordEntry(selectedWord)?.meaning ||
                            "Academic anchor term highlighted in passage."}
                        </p>
                      </div>
                      <button
                        onClick={() => setSelectedWord(null)}
                        data-guide="Dismiss the active vocabulary anchor card."
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Bento Cell B: 1 Focused Question + AI Examiner Output */}
                <div className="min-h-0 rounded-2xl border border-slate-800 bg-slate-900/80 p-3 flex flex-col justify-between gap-2 overflow-hidden">
                  {/* Question Carousel Header */}
                  <div className="shrink-0 flex items-center justify-between border-b border-slate-800 pb-1.5">
                    <span className="text-xs font-mono font-black text-amber-400 uppercase">
                      Target Question
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() =>
                          setQuestionIndex(
                            (safeQuestionIndex - 1 + activeQuestions.length) %
                              Math.max(1, activeQuestions.length)
                          )
                        }
                        data-guide="Move to the previous question in this quest."
                        className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono font-bold cursor-pointer"
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <span className="text-xs font-mono font-bold text-slate-200 px-1.5">
                        {safeQuestionIndex + 1} / {activeQuestions.length}
                      </span>
                      <button
                        onClick={() =>
                          setQuestionIndex(
                            (safeQuestionIndex + 1) % Math.max(1, activeQuestions.length)
                          )
                        }
                        data-guide="Move to the next question in this quest."
                        className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono font-bold cursor-pointer"
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Active Question Prompt & Answer Controls */}
                  {activeQuestion && (
                    <div className="flex-1 min-h-0 flex flex-col justify-between gap-2 overflow-hidden">
                      <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 uppercase">
                            {activeQuestion.type}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">
                            +50 XP
                          </span>
                        </div>
                        <p className="text-sm font-bold text-slate-100 leading-snug">
                          {activeQuestion.text}
                        </p>

                        {activeQuestion.type === "input" ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={userAnswers[activeQuestion.id] || ""}
                              onChange={(e) =>
                                setUserAnswers((prev) => ({
                                  ...prev,
                                  [activeQuestion.id]: e.target.value,
                                }))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleEvaluateAnswer(activeQuestion.id);
                                }
                              }}
                              placeholder="Type exact anchor word..."
                              data-guide="Type your exact IELTS answer word or number and press Enter or click Fire."
                              className="flex-1 bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                            />
                            <button
                              onClick={() => handleEvaluateAnswer(activeQuestion.id)}
                              data-guide="Submit your typed answer to check against the Cambridge Examiner key."
                              className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono text-xs font-black cursor-pointer"
                            >
                              Fire
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-1.5">
                            {(activeQuestion.options || []).map((opt) => {
                              const chosen = userAnswers[activeQuestion.id] === opt;
                              return (
                                <button
                                  key={opt}
                                  onClick={() =>
                                    handleEvaluateAnswer(activeQuestion.id, opt)
                                  }
                                  data-guide={`Select "${opt}" and evaluate immediately against the Cambridge key.`}
                                  className={`text-left px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                                    chosen
                                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                                      : "bg-slate-900 border-slate-800 text-slate-200 hover:border-cyan-500/50"
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* AI Examiner Output / Judge Check-Var Panel */}
                      <div className="shrink-0 rounded-xl border border-slate-800 bg-slate-950/90 p-3 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-black text-cyan-300 flex items-center gap-1">
                            <Sparkles size={13} /> AI EXAMINER OUTPUT
                          </span>
                          {evalResult[activeQuestion.id] && (
                            <span
                              className={`text-xs font-mono font-black flex items-center gap-1 ${
                                evalResult[activeQuestion.id]?.correct
                                  ? "text-emerald-400"
                                  : "text-rose-400"
                              }`}
                            >
                              {evalResult[activeQuestion.id]?.correct ? (
                                <>
                                  <CheckCircle size={13} /> PASS
                                </>
                              ) : (
                                <>
                                  <AlertTriangle size={13} /> TRAP
                                </>
                              )}
                            </span>
                          )}
                        </div>
                        {evalResult[activeQuestion.id] ? (
                          <div className="space-y-1 text-xs leading-snug">
                            <p className="text-slate-100 font-semibold">
                              {evalResult[activeQuestion.id]?.critique}
                            </p>
                            {!isRealExamMode && (
                              <p className="text-amber-300/90">
                                Tip: {evalResult[activeQuestion.id]?.tip}
                              </p>
                            )}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-400">
                            Fire your answer above to receive instant Cambridge Judge Check-Var critique and examiner tip.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── MODE 3: MOCK EXAM (1 QUESTION CAROUSEL + BAND SCORE) ── */}
          {hubMode === "mock" && (
            <div className="flex-1 min-h-0 rounded-2xl border border-slate-800 bg-slate-900/85 p-3 flex flex-col justify-between gap-2 overflow-hidden">
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setMockType("reading");
                      setMockIdx(0);
                      setMockResult(null);
                    }}
                    data-guide="Switch Mock Exam bank to Cambridge Academic Reading questions."
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                      mockType === "reading"
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-950 text-slate-300"
                    }`}
                  >
                    Reading Mock
                  </button>
                  <button
                    onClick={() => {
                      setMockType("listening");
                      setMockIdx(0);
                      setMockResult(null);
                    }}
                    data-guide="Switch Mock Exam bank to Cambridge Listening questions."
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                      mockType === "listening"
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-950 text-slate-300"
                    }`}
                  >
                    Listening Mock
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-black text-amber-300">
                    {formatClock(mockTimeRemaining)}
                  </span>
                  <button
                    onClick={() => setMockRunning((r) => !r)}
                    data-guide="Start or pause the 60-minute IELTS Mock Exam countdown."
                    className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono font-bold cursor-pointer"
                  >
                    {mockRunning ? "Pause" : "Start Timer"}
                  </button>
                  <button
                    onClick={submitMockExam}
                    data-guide="Finish the Mock Exam now and calculate your estimated IELTS Band score."
                    className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs font-black cursor-pointer"
                  >
                    Submit Mock
                  </button>
                </div>
              </div>

              {mockResult ? (
                <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center gap-3 p-4 rounded-xl bg-slate-950/90 border border-emerald-500/40">
                  <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
                    Cambridge Mock Assessment Complete
                  </span>
                  <div className="text-4xl font-mono font-black text-amber-300">
                    BAND {mockResult.band.toFixed(1)}
                  </div>
                  <p className="text-sm text-slate-200">
                    Score: {mockResult.correctCount} / {mockResult.maxCount} correct
                  </p>
                  <p className="text-xs text-slate-400 max-w-md">{mockResult.notes}</p>
                  <button
                    onClick={() => {
                      setMockResult(null);
                      setMockAnswers({});
                      setMockTimeRemaining(3600);
                      setMockIdx(0);
                    }}
                    data-guide="Clear mock answers and start a fresh 60-minute IELTS Mock Exam."
                    className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-mono text-xs font-black cursor-pointer"
                  >
                    Retry Mock Exam
                  </button>
                </div>
              ) : (
                activeMockItem && (
                  <div className="flex-1 min-h-0 flex flex-col justify-between gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-cyan-300 font-bold">
                        {activeMockItem.questTitle}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            setMockIdx(
                              (safeMockIdx - 1 + mockQuestions.length) %
                                Math.max(1, mockQuestions.length)
                            )
                          }
                          data-guide="Go to the previous Mock Exam question."
                          className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono font-bold cursor-pointer"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        <span className="text-xs font-mono font-bold px-2">
                          {safeMockIdx + 1} / {mockQuestions.length}
                        </span>
                        <button
                          onClick={() =>
                            setMockIdx(
                              (safeMockIdx + 1) % Math.max(1, mockQuestions.length)
                            )
                          }
                          data-guide="Go to the next Mock Exam question."
                          className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono font-bold cursor-pointer"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 min-h-0 rounded-xl bg-slate-950/90 border border-slate-800 p-4 flex flex-col justify-center gap-3">
                      <p className="text-base font-bold text-slate-100">
                        {activeMockItem.question.text}
                      </p>
                      {activeMockItem.question.type === "input" ? (
                        <input
                          type="text"
                          value={mockAnswers[activeMockItem.question.id] || ""}
                          onChange={(e) =>
                            setMockAnswers((prev) => ({
                              ...prev,
                              [activeMockItem.question.id]: e.target.value,
                            }))
                          }
                          placeholder="Type your answer..."
                          data-guide="Type your mock exam answer; it is saved automatically as you navigate."
                          className="w-full max-w-md bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                        />
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {(activeMockItem.question.options || []).map((opt) => (
                            <button
                              key={opt}
                              onClick={() =>
                                setMockAnswers((prev) => ({
                                  ...prev,
                                  [activeMockItem.question.id]: opt,
                                }))
                              }
                              data-guide={`Save "${opt}" as your Mock Exam answer for this item.`}
                              className={`px-3 py-2 rounded-lg border text-xs font-bold cursor-pointer text-left ${
                                mockAnswers[activeMockItem.question.id] === opt
                                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                                  : "bg-slate-900 border-slate-800 text-slate-200 hover:border-cyan-500/40"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {/* ── MODE 4: AI UPLINK ── */}
          {hubMode === "uplink" && (
            <div className="flex-1 min-h-0 rounded-2xl border border-slate-800 bg-slate-900/85 p-3 flex flex-col justify-between gap-2 overflow-hidden">
              <div className="shrink-0 flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setUplinkSubTab("upload")}
                    data-guide="Paste or upload an academic article to generate IELTS questions."
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                      uplinkSubTab === "upload"
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-950 text-slate-300"
                    }`}
                  >
                    Generate Quest
                  </button>
                  <button
                    onClick={() => setUplinkSubTab("library")}
                    data-guide="Browse your custom uploaded passages."
                    className={`px-3 py-1 rounded-lg font-mono text-xs font-bold cursor-pointer ${
                      uplinkSubTab === "library"
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-950 text-slate-300"
                    }`}
                  >
                    Custom Library ({customQuests.length})
                  </button>
                </div>
                <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                  {onlineReady ? <Wifi size={12} className="text-emerald-400" /> : <WifiOff size={12} />}
                  {onlineReady ? "Gemini Online" : "Local Fallback"}
                </span>
              </div>

              {uplinkSubTab === "upload" ? (
                <div className="flex-1 min-h-0 flex flex-col gap-2">
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="Document title (e.g., Renewable Energy Grid)"
                    data-guide="Enter a short title for your custom IELTS study passage."
                    className="shrink-0 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                  <textarea
                    value={uploadText}
                    onChange={(e) => setUploadText(e.target.value)}
                    placeholder="Paste an English paragraph or article here (100 to 300 words works best)..."
                    data-guide="Paste English study text here for Gemini AI or offline anchor extraction."
                    className="flex-1 min-h-0 resize-none bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 focus:border-cyan-400 focus:outline-none"
                  />
                  <div className="shrink-0 flex items-center justify-between gap-2">
                    <span className="text-xs text-emerald-300 font-mono">
                      {uplinkStatus || "Extracts vocabulary anchors + 2–3 Cambridge traps."}
                    </span>
                    <button
                      onClick={handleUplinkSubmit}
                      disabled={isGenerating || !uploadText.trim()}
                      data-guide="Generate interactive IELTS questions and anchor words from your pasted text."
                      className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-mono text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send size={13} />
                      {isGenerating ? "Analyzing..." : "Generate Quest"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-hidden">
                  {customQuests.length === 0 ? (
                    <div className="col-span-full flex items-center justify-center text-xs font-mono text-slate-400 border border-dashed border-slate-800 rounded-xl">
                      No custom quests yet. Generate one in the Generate Quest tab!
                    </div>
                  ) : (
                    customQuests.slice(0, 4).map((cq) => (
                      <button
                        key={cq.id}
                        onClick={() => {
                          setHubMode("reading");
                          setQuestIndex(0);
                        }}
                        data-guide={`Launch custom quest "${cq.title}" in the Reading Arena.`}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/50 text-left flex flex-col justify-between cursor-pointer"
                      >
                        <span className="text-xs font-bold text-cyan-300">{cq.title}</span>
                        <span className="text-xs font-mono text-slate-400">
                          {cq.questions.length} Questions
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── MODE 5: VOCAB SNIPER ── */}
          {hubMode === "vocab" && (
            <div className="flex-1 min-h-0 rounded-2xl border border-slate-800 bg-slate-900/85 p-3 flex flex-col justify-between gap-2 overflow-hidden">
              <div className="shrink-0">
                <SniperSearch
                  onHighlightTerm={selectedWord || undefined}
                  customDictionary={customDictionary}
                  passageText={activeQuest?.passage}
                />
              </div>

              <div className="shrink-0 flex items-center justify-between pt-1 border-t border-slate-800">
                <span className="text-xs font-mono font-bold text-amber-300">
                  CORE IELTS GLOSSARY
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() =>
                      setGlossaryPage(
                        (safeGlossaryPage - 1 + glossaryTotalPages) % glossaryTotalPages
                      )
                    }
                    data-guide="View previous 4 IELTS academic vocabulary cards."
                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono cursor-pointer"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <span className="text-xs font-mono px-1.5">
                    {safeGlossaryPage + 1} / {glossaryTotalPages}
                  </span>
                  <button
                    onClick={() =>
                      setGlossaryPage((safeGlossaryPage + 1) % glossaryTotalPages)
                    }
                    data-guide="View next 4 IELTS academic vocabulary cards."
                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-xs font-mono cursor-pointer"
                  >
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-hidden">
                {visibleGlossary.map(([word, entry]) => (
                  <button
                    key={word}
                    onClick={() => {
                      setSelectedWord(word);
                      triggerSpeak(
                        `${word}. ${entry.synonyms[0] || ""}`,
                        `${word}: ${entry.meaning}`
                      );
                    }}
                    data-guide={`Pronounce "${word}" with Kokoro and inspect its Cambridge synonyms.`}
                    className="rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-400/50 p-2.5 text-left flex flex-col justify-between cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-black text-cyan-300 uppercase">
                        {word}
                      </span>
                      <Volume2 size={12} className="text-amber-300" />
                    </div>
                    <p className="text-xs text-slate-200 line-clamp-2">{entry.meaning}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── MODE 6: MENTOR CHAT ── */}
          {hubMode === "mentor" && (
            <div className="flex-1 min-h-0 rounded-2xl border border-slate-800 bg-slate-900/85 p-3 flex flex-col gap-2 overflow-hidden">
              <div className="shrink-0 flex flex-wrap items-center gap-1.5">
                {[
                  {
                    label: "Beat Procrastination",
                    prompt: "I feel stuck and procrastinating on IELTS Reading. Give me a 2-minute ADHD reset plan.",
                  },
                  {
                    label: "TFNG 3-Step Trap",
                    prompt: "Explain the 3-step strategy to distinguish False vs Not Given.",
                  },
                  {
                    label: "Listening Calm",
                    prompt: "How do I stay calm when IELTS Listening speakers talk fast?",
                  },
                ].map((tpl) => (
                  <button
                    key={tpl.label}
                    onClick={() => setChatbotVoiceQuery(tpl.prompt)}
                    data-guide={`Ask the AI IELTS Mentor: "${tpl.label}".`}
                    className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-cyan-300 cursor-pointer"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <SniperChatbot
                  onSpeak={triggerSpeak}
                  voiceQuery={chatbotVoiceQuery}
                  onClearVoiceQuery={() => setChatbotVoiceQuery("")}
                />
              </div>
            </div>
          )}

          {/* ── MODE 7: WARMUP REFLEX GAME ── */}
          {hubMode === "warmup" && (
            <div className="flex-1 min-h-0 rounded-2xl border border-slate-800 bg-slate-900/85 p-3 flex flex-col justify-between gap-2 overflow-hidden">
              <div className="shrink-0 flex items-center justify-between gap-2 border-b border-slate-800 pb-1.5">
                <span className="text-xs font-mono font-black text-cyan-300">
                  DOPAMINE REFLEX & FOCUS SOUNDSCAPE
                </span>
                <div className="flex items-center gap-1">
                  {(["BINAURAL", "BROWN", "LOFI"] as const).map((w) => (
                    <button
                      key={w}
                      onClick={() => setCurrentWave(w)}
                      data-guide={`Switch background focus audio stream to ${w}.`}
                      className={`px-2 py-0.5 rounded text-xs font-mono font-bold cursor-pointer ${
                        currentWave === w
                          ? "bg-cyan-500 text-slate-950"
                          : "bg-slate-950 text-slate-300"
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex-1 min-h-0 overflow-hidden">
                <SniperWarmupGame
                  onAddScore={(pts) => setScore((prev) => prev + pts)}
                  onSpeak={triggerSpeak}
                />
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ═══ BOTTOM BAR: ON-HOVER GUIDE ZONE + CREATOR WATERMARK ═══ */}
      <footer className="shrink-0 h-11 px-3 border-t border-slate-800/90 bg-slate-950/95 flex items-center justify-between gap-3 z-30">
        <div className="min-w-0 flex items-center gap-2">
          <span className="shrink-0 px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
            GUIDE
          </span>
          <p className="text-sm sm:text-base font-medium text-slate-100 truncate">
            {guideText}
          </p>
        </div>
        <span className="shrink-0 text-xs font-mono text-slate-400">
          @2026 Developed by MrLuke1618.
        </span>
      </footer>

      {/* ═══ MODALS: O2 BREATHING RESET & API KEY ═══ */}
      {showResetModal && (
        <ResetMode
          onClose={() => {
            setShowResetModal(false);
            setAmmo(12);
            triggerSpeak(
              "Oxygen recharged and laser clip reloaded to 12 shells!",
              "Đã sạc đầy bình oxy và nạp lại 12 viên đạn tập trung!"
            );
          }}
        />
      )}

      {showApiKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-black text-amber-300 uppercase">
                Gemini AI Satellite Key
              </h3>
              <button
                onClick={() => setShowApiKeyModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Optional: Enter your Gemini API key to enable live AI passage generation and Mentor responses. Saved only in your browser.
            </p>
            <input
              type="password"
              value={customApiKey}
              onChange={(e) => setCustomApiKey(e.target.value)}
              placeholder="AIza..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  localStorage.removeItem("giang_gemini_api_key");
                  setCustomApiKey("");
                  setShowApiKeyModal(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono font-bold cursor-pointer"
              >
                Clear
              </button>
              <button
                onClick={() => {
                  localStorage.setItem("giang_gemini_api_key", customApiKey.trim());
                  setShowApiKeyModal(false);
                }}
                className="px-4 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-xs font-mono font-black cursor-pointer"
              >
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
