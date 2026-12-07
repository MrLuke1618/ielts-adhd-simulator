import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Terminal, 
  HelpCircle, 
  Sparkles, 
  Eraser, 
  Bot, 
  User, 
  X, 
  Info, 
  ArrowRight,
  BookOpen
} from "lucide-react";

interface Message {
  role: "user" | "model";
  text: string;
}

interface SniperChatbotProps {
  onSpeak: (text: string | { en: string; vi: string }, maybeVi?: string) => void;
  voiceQuery?: string;
  onClearVoiceQuery?: () => void;
}

// Low-profile markdown / custom formatting renderer
const formatResponseText = (text: string) => {
  if (!text) return "";
  
  // Replace headers: ### Title -> <h4 class="font-bold text-cyan-400 mt-2 mb-1 text-sm font-mono">Title</h4>
  let formatted = text.replace(/^###\s+(.*)$/gm, '<h4 class="font-bold text-cyan-400 mt-2 mb-1 text-sm font-mono">$1</h4>');
  formatted = formatted.replace(/^##\s+(.*)$/gm, '<h3 class="font-bold text-amber-400 mt-3 mb-1 text-sm uppercase font-mono">$1</h3>');
  formatted = formatted.replace(/^#\s+(.*)$/gm, '<h2 class="font-extrabold text-rose-400 mt-3 mb-2 text-sm uppercase font-mono">$1</h2>');
  
  // Replace bullets: - Bullet -> <li class="list-disc pl-4 text-sm text-slate-300 py-0.5">Bullet</li>
  // Double step to wrap them nicely
  formatted = formatted.replace(/^\s*-\s+(.*)$/gm, '<div class="flex items-start gap-1.5 py-0.5 text-sm text-slate-300 font-sans"><span class="text-cyan-400 font-bold shrink-0">▪</span><span>$1</span></div>');
  
  // Replace bold: **text** -> <strong class="text-amber-400 font-extrabold font-mono">text</strong>
  formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong class="text-amber-400 font-extrabold font-mono">$1</strong>');
  
  // Replace italic: *text* -> <em class="text-slate-300 italic">text</em>
  formatted = formatted.replace(/\*(.*?)\*/g, '<em class="text-slate-300 italic">$1</em>');

  // Replace code / highlight: `text` -> <code class="bg-slate-950 text-emerald-400 border border-slate-800 px-1 py-0.5 rounded font-mono text-[10px]">text</code>
  formatted = formatted.replace(/`(.*?)`/g, '<code class="bg-slate-950 text-emerald-400 border border-slate-800/80 px-1 rounded font-mono text-[11px]">$1</code>');

  // Multi-line spacing
  return formatted.split("\n\n").map((p, idx) => {
    if (p.includes("<h4") || p.includes("<div") || p.includes("<h3") || p.includes("<h2")) {
      return `<div key=${idx} class="space-y-1">${p}</div>`;
    }
    return `<p key=${idx} class="text-sm text-slate-200 leading-relaxed py-1 font-sans">${p}</p>`;
  }).join("");
};

export default function SniperChatbot({ onSpeak, voiceQuery, onClearVoiceQuery }: SniperChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      text: "### 🌸 CHÀO GIANG NHÉ!\n\nTớ là Người bạn đồng hành IELTS của Giang đây. Tớ luôn ở đây để giúp Giang bẻ khóa mọi thử thách IELTS, giải đáp các thắc mắc về đề thi, hỗ trợ Giang nạp lại năng lượng thư giãn khi mệt mỏi, và cùng lắng nghe hoặc trò chuyện nhé. \n\nGiang có thể gõ câu hỏi, dùng micro nói, hoặc chọn chủ đề ở trên để bắt đầu trò chuyện cùng tớ nha!"
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isSynthesizerOn, setIsSynthesizerOn] = useState(true);
  const [isLobeSearching, setIsLobeSearching] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [showHandbook, setShowHandbook] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle incoming global voice queries
  useEffect(() => {
    if (voiceQuery && voiceQuery.trim()) {
      handleSendMessage(voiceQuery);
      if (onClearVoiceQuery) {
        onClearVoiceQuery();
      }
    }
  }, [voiceQuery]);

  // Handle native Web Speech API SpeechRecognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "vi-VN"; // Default to Vietnamese, works elegantly for bilingual as well

      rec.onstart = () => {
        setIsListeningMic(true);
        if (window.speakIeltsCoach) {
          window.speakIeltsCoach("Listening now.");
        }
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputVal(prev => prev ? `${prev} ${transcript}` : transcript);
        }
      };

      rec.onerror = (e: any) => {
        console.warn("Speech recognition error:", e);
        setIsListeningMic(false);
      };

      rec.onend = () => {
        setIsListeningMic(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const toggleMicrophone = () => {
    if (!recognitionRef.current) {
      alert("Trình duyệt không hỗ trợ trực tiếp Microphone SpeechRecognition. Giang hãy thử trên Google Chrome nhé con!");
      return;
    }

    if (isListeningMic) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn(err);
      }
    }
  };

  const handleSendMessage = async (customPhrase?: string) => {
    const queryStr = (customPhrase || inputVal).trim();
    if (!queryStr) return;

    if (!customPhrase) {
      setInputVal("");
    }

    // Add user message
    const userMsg: Message = { role: "user", text: queryStr };
    setMessages(prev => [...prev, userMsg]);
    setIsLobeSearching(true);

    try {
      // Gather context history (keep last 8 turns to preserve context nicely)
      const contextHistory = messages.slice(-8);

      const savedKey = localStorage.getItem("giang_gemini_api_key") || "";
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (savedKey) {
        headers["X-API-Key"] = savedKey;
      }

      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers,
        body: JSON.stringify({
          message: queryStr,
          history: contextHistory
        })
      });

      if (!res.ok) {
        throw new Error("Mất kết nối với phi thuyền Gemini. Hãy click kết nối lại.");
      }

      const data = await res.json();
      const botText = data.text;

      setMessages(prev => [...prev, { role: "model", text: botText }]);

      // Trigger automatic TTS if audio feedback is enabled
      if (isSynthesizerOn && window.speakIeltsCoach) {
        // Clean markdown tags for clear spoken synthesis
        const textToSpeak = botText
          .replace(/[#*`_]/g, "")
          .replace(/\[.*?\]\(.*?\)/g, "")
          .substring(0, 150); // limit sound length not to be too spammy
        
        onSpeak({
          en: textToSpeak,
          vi: "Đã bẻ khóa phản hồi của học thuyết IELTS Sniper."
        });
      }

    } catch (error: any) {
      console.error(error);
      setMessages(prev => [...prev, { 
        role: "model", 
        text: `### ⚠️ HỆ THỐNG ANOMALY!\n\nTớ chưa nhận diện được tín hiệu mạng hoàn hảo: [ ${error.message || "Timeout"} ]. Giang thử nhập lại hoặc sử dụng phím nạp offline nhé con!` 
      }]);
    } finally {
      setIsLobeSearching(false);
    }
  };

  // Handbook preset questions for fast click to cope with ADHD
  const handBookPresets = [
    {
      title: "Hết đạn AMMO thì phải làm sao?",
      query: "Tớ bị hết đạn AMMO trong game thì làm sao để nạp lại đầy đạn để tiếp tục làm bài luyện tập?"
    },
    {
      title: "Sóng não 40-Hz Binaural dùng làm gì?",
      query: "Giải thích ngắn gọn lợi ích của việc bật âm thanh 40Hz Binaural Gamma nền trong lúc học bẫy IELTS?"
    },
    {
      title: "Cách nạp file ghi chú trường Vinschool?",
      query: "Hướng dẫn Giang cách dùng tính năng Tự Nạp Tài Liệu (Custom Uplink) để sinh đề thi từ ghi chú ở trường."
    },
    {
      title: "Lọc ồn ADHD bằng cách nào hiệu quả?",
      query: "Làm thế nào để ứng dụng hỗ trợ Giang lọc ồn giảm xao nhãng tâm lý trong chuỗi Combo?"
    },
  ];

  return (
    <div id="ai-sniper-chatbot-panel" className="bg-slate-900 border border-slate-800/80 rounded-2xl flex flex-col h-[540px] shadow-2xl relative overflow-hidden">
      
      {/* Dynamic Header */}
      <div className="bg-slate-950 px-4 py-3 flex items-center justify-between border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping absolute -top-0.5 -right-0.5"></div>
            <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Bot size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-xs font-mono font-black text-cyan-400 uppercase tracking-widest leading-none">
              BẠN ĐỒNG HÀNH IELTS
            </h3>
            <span className="text-[9px] font-mono text-slate-500 leading-none">
              CÙNG GIANG CHINH PHỤC CÁC MỤC TIÊU IELTS
            </span>
          </div>
        </div>

        {/* Action controllers */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsSynthesizerOn(!isSynthesizerOn)}
            className={`p-1.5 rounded-md border text-xs font-mono flex items-center gap-1 transition-all ${
              isSynthesizerOn
                ? "bg-emerald-950/80 text-emerald-400 border-emerald-500/20"
                : "bg-slate-950 text-slate-500 border-slate-800"
            }`}
            title={isSynthesizerOn ? "Tắt giọng nói phản hồi AI" : "Bật giọng nói phản hồi AI"}
          >
            {isSynthesizerOn ? <Volume2 size={13} /> : <VolumeX size={13} />}
            <span className="text-[8px] uppercase font-bold hidden sm:inline">SOUND ON</span>
          </button>
          
          <button
            onClick={() => {
              setMessages([
                {
                  role: "model",
                  text: "### 🤖 CONSOLE REBOOTED\n\nNhật ký đối thoại đã được đặt lại sạch sẽ. Hãy tiếp tục chiến đấu nhé Giang!"
                }
              ]);
            }}
            className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-md transition-all"
            title="Xóa lịch sử chat"
          >
            <Eraser size={13} />
          </button>
        </div>
      </div>

      {/* ADHD Preset Tactics Quickbar */}
      <div className="bg-slate-950/40 border-b border-slate-800 px-3 py-2 flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none">
        <span className="text-[9px] text-amber-400 font-mono font-bold shrink-0 flex items-center gap-1">
          <HelpCircle size={10} /> ADHD Q&A:
        </span>
        {handBookPresets.map((preset, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(preset.query)}
            disabled={isLobeSearching}
            className="text-[9px] bg-slate-900 hover:bg-slate-800 text-slate-300 font-mono font-medium px-2 py-1 rounded-md border border-slate-800 hover:border-cyan-500/30 transition-all shrink-0 active:scale-95 disabled:opacity-50"
          >
            {preset.title}
          </button>
        ))}
      </div>

      {/* Interactive Handbook Pop-Up Modal / Text Trigger on screen */}
      <div className="bg-slate-900 border-b border-slate-800/50 px-4 py-1.5 flex items-center justify-between shrink-0">
        <span className="text-[8.5px] font-mono text-slate-400 flex items-center gap-1">
          <Info size={11} className="text-cyan-400" /> Sổ tay vận hành Sniper (Help Pop Up Text):
        </span>
        <button
          onClick={() => setShowHandbook(!showHandbook)}
          className="text-[9px] text-cyan-400 hover:text-cyan-300 font-mono font-black underline flex items-center gap-1 lowercase"
        >
          {showHandbook ? "[gập lại]" : "[mở chi tiết]"} <BookOpen size={10} />
        </button>
      </div>

      {/* Show static handbook if opened */}
      {showHandbook && (
        <div className="bg-slate-950 border-b border-slate-800 p-3.5 text-xs text-slate-300 space-y-2 max-h-48 overflow-y-auto shrink-0 scrollbar-thin">
          <h4 className="font-mono font-black text-xs text-amber-400 flex items-center gap-1">
            📘 CƠ CHẾ IELTS SNIPER SIMULATOR (ADHD HIGH-ENGAGEMENT DESIGN)
          </h4>
          <p className="text-[11px] leading-relaxed">
            Chào mừng Giang đến với cỗ máy luyện thi cá nhân hóa. Để tối đa hóa khả năng siêu tập trung (hyperfocus), hệ thống vận hành theo các mắt xích sau:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] font-mono pt-1">
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-cyan-400 font-bold block">1. ĐẠN DƯỢC (AMMO) & THỞ RƠI</span>
              Mỗi câu trả lời rút đi 1 viên Ammo. Khi hết 12 viên, Giang sẽ sụp nguồn và phải bấm nút <strong className="text-rose-400">RECALIBRATE</strong> để bước vào nhịp thở thiền 30 giây hồi đạn.
            </div>
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-amber-400 font-bold block">2. TẦN SỐ ÂM THANH NỀN</span>
              Binaural 40Hz kích hoạt nhịp sóng não Gamma giúp tốc độ xử lý thông tin tăng vọt. Brown Noise hoạt động như màn cô lập nhiễu ồn thính giác cực tốt.
            </div>
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-purple-400 font-bold block">3. TỪ ĐIỂN MỎ NEO GLOW</span>
              Các từ học thuật được bọc neon trong bài tự nạp. Con chỉ việc bôi đen hoặc click đúp để nạp nghĩa tiếng Việt tức thì tại sidebar bên phải.
            </div>
            <div className="bg-slate-900 p-1.5 rounded border border-slate-800">
              <span className="text-emerald-400 font-bold block">4. TỰ NẠP TÀI LIỆU (DUAL ROUTE)</span>
              Chế độ Online bóc tách tài liệu thông qua Gemini để thiết kế các câu dập bẫy luật sư hóm hỉnh. Offline chạy lập lờ siêu tốc dựa trên Proper Nouns.
            </div>
          </div>
        </div>
      )}

      {/* Messages Log Panel */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/60 scrollbar-thin">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex gap-2.5 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar icon */}
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border text-xs font-mono ${
              msg.role === "user"
                ? "bg-amber-950/80 border-amber-500/30 text-amber-400"
                : "bg-slate-950/80 border-slate-800 text-cyan-400"
            }`}>
              {msg.role === "user" ? <User size={13} /> : <Bot size={13} />}
            </div>

            {/* Bubble content */}
            <div className={`rounded-2xl px-3.5 py-2.5 font-mono ${
              msg.role === "user"
                ? "bg-amber-950/40 text-amber-200 border border-amber-500/20 rounded-tr-none"
                : "bg-slate-950/60 text-slate-200 border border-slate-800/80 rounded-tl-none"
            }`}>
              {msg.role === "model" ? (
                <div 
                  className="space-y-2 ml-0 text-sm breakout-words"
                  dangerouslySetInnerHTML={{ __html: formatResponseText(msg.text) }}
                />
              ) : (
                <p className="text-sm text-amber-200 font-sans font-medium whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              )}
            </div>
          </div>
        ))}

        {/* Thinking loader */}
        {isLobeSearching && (
          <div className="flex gap-2.5 mr-auto max-w-[80%] animate-pulse">
            <div className="w-7 h-7 rounded-sm bg-cyan-950 flex items-center justify-center text-cyan-400 border border-cyan-800">
              <Sparkles size={13} className="animate-spin" />
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl rounded-tl-none px-3 py-2 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-100"></span>
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-200"></span>
              <span className="text-xs font-mono text-cyan-400">Tớ đang suy nghĩ câu trả lời cho Giang đây...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input panel deck */}
      <div className="bg-slate-950 p-3 border-t border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          {/* Microphone speaking dictation trigger */}
          <button
            onClick={toggleMicrophone}
            className={`p-2.5 rounded-xl border transition-all shrink-0 flex items-center justify-center ${
              isListeningMic
                ? "bg-rose-900 border-rose-600 text-white animate-pulse"
                : "bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-cyan-400 border-slate-800"
            }`}
            title={isListeningMic ? "Đang lắng nghe Giang nói... Click để dừng" : "Nhấn để nói bằng giọng nói"}
          >
            {isListeningMic ? <MicOff size={15} /> : <Mic size={15} />}
          </button>

          <input
            type="text"
            placeholder={isListeningMic ? "Giang ơi đang nghe giọng nói của con..." : "Nhập câu hỏi tại đây (vd: Sóng 40Hz bách chiến bách thắng thế nào?)..."}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isLobeSearching) {
                handleSendMessage();
              }
            }}
            className="flex-1 bg-slate-900 border border-slate-800/80 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 font-mono transition-colors"
          />

          <button
            onClick={() => handleSendMessage()}
            disabled={isLobeSearching || !inputVal.trim()}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 font-black px-3.5 py-2 rounded-xl transition-all active:scale-95 flex items-center justify-center shrink-0"
          >
            <Send size={14} />
          </button>
        </div>
        {isListeningMic && (
          <div className="text-[9px] font-mono text-rose-400 text-center animate-pulse pt-1">
            📢 THU ÂM GIỌNG NÓI HOẠT ĐỘNG: Đang nghe tiếng Việt/tiếng Anh học thuật để băm nhỏ chuyển ngữ...
          </div>
        )}
      </div>

    </div>
  );
}
