import React, { useState, useEffect, useRef } from "react";
import { Zap, Play, Trophy, RotateCcw, Target, Award, ShieldAlert, Sparkles } from "lucide-react";

interface SniperWarmupGameProps {
  onAddScore: (points: number) => void;
  onSpeak: (en: string, vi?: string) => void;
}

interface TargetItem {
  id: number;
  word: string;
  isCorrect: boolean;
  x: number; // grid position percentage
  y: number; // grid position percentage
}

// Synonyms vocabulary map for fast Matching
const gameVocab = [
  { term: "constraint", match: "limitation", viet: "ràng buộc" },
  { term: "resilience", match: "durability", viet: "sức bật" },
  { term: "retention", match: "preservation", viet: "lưu giữ" },
  { term: "sustainable", match: "viable", viet: "bền vững" },
  { term: "pedagogy", match: "education", viet: "sư phạm" },
  { term: "divert", match: "redirect", viet: "chuyển hướng" },
  { term: "pioneered", match: "initiated", viet: "tiên phong" },
  { term: "spectacular", match: "stunning", viet: "kỳ vĩ" },
  { term: "scrutiny", match: "inspection", viet: "soi kỹ" },
  { term: "solitary", match: "isolated", viet: "đơn độc" },
  { term: "abundance", match: "profusion", viet: "dồi dào" },
];

export default function SniperWarmupGame({ onAddScore, onSpeak }: SniperWarmupGameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPrompt, setCurrentPrompt] = useState<{ term: string; match: string; viet: string } | null>(null);
  const [targets, setTargets] = useState<TargetItem[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showResult, setShowResult] = useState(false);
  const [laserEffect, setLaserEffect] = useState<{ x: number; y: number } | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState("");

  const timerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Play synthesized retro arcade sounds via Web Audio API (Zero dependencies, incredibly reliable!)
  const playSynthSound = (frequency: number, type: OscillatorType, duration: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      // Sweep frequency for cool effects!
      if (type === "triangle") {
        osc.frequency.exponentialRampToValueAtTime(frequency * 2, ctx.currentTime + duration);
      } else {
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + duration);
      }
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context sound failed to play", e);
    }
  };

  const startNewRound = () => {
    // 1. Pick a random word from the vocabulary list
    const randomIdx = Math.floor(Math.random() * gameVocab.length);
    const chosen = gameVocab[randomIdx];
    setCurrentPrompt(chosen);

    // 2. Generate targets: 1 correct option + 3 random decoys
    const decoyPool = gameVocab.filter(v => v.term !== chosen.term).map(v => v.match);
    const shuffledDecoys = [...decoyPool].sort(() => 0.5 - Math.random()).slice(0, 3);
    
    const rawOptions = [
      { text: chosen.match, isCorrect: true },
      ...shuffledDecoys.map(d => ({ text: d, isCorrect: false }))
    ];

    // Shuffle raw options
    const shuffledOptions = rawOptions.sort(() => 0.5 - Math.random());

    // Allocate spatial grid layout percentages to float nicely inside ADHD dashboard
    const generatedTargets: TargetItem[] = shuffledOptions.map((opt, idx) => {
      // Divide coordinates nicely to prevent overlaps
      const x = 12 + (idx % 2) * 55 + Math.floor(Math.random() * 16);
      const y = 15 + Math.floor(idx / 2) * 40 + Math.floor(Math.random() * 12);
      return {
        id: Date.now() + idx,
        word: opt.text,
        isCorrect: opt.isCorrect,
        x,
        y
      };
    });

    setTargets(generatedTargets);
    setFeedbackMsg("");
  };

  const startGame = () => {
    setIsPlaying(true);
    setScore(0);
    setCombo(0);
    setTimeLeft(30);
    setShowResult(false);
    playSynthSound(440, "sawtooth", 0.4);
    
    onSpeak?.(
      "Speed warm-up shooter triggered. Fire rapidly at correct synonyms, Giang!",
      "Trùm xạ thủ phản xạ khởi động. Giang hãy bắn nhanh các từ đồng nghĩa đúng nhé!"
    );

    // Initial round setup
    startNewRound();

    // Start 30 seconds timer loop
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsPlaying(false);
          setShowResult(true);
          // Play endgame synthesis chime
          playSynthSound(880, "sine", 0.85);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleTargetClick = (target: TargetItem, e: React.MouseEvent) => {
    if (!isPlaying || showResult) return;

    // Get touch/click position relative to container for visual laser ray trace
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      setLaserEffect({ x: clickX, y: clickY });
      setTimeout(() => setLaserEffect(null), 180);
    }

    if (target.isCorrect) {
      // HIT! Correct answer
      const roundScore = 50 + combo * 10;
      setScore(prev => prev + roundScore);
      setCombo(prev => prev + 1);
      setFeedbackMsg(`🔥 HIT! Sát thương +${roundScore} PTS!`);
      playSynthSound(587.33, "triangle", 0.2); // high pitched clean chirp
      
      onAddScore?.(roundScore); // direct state feedback back to global ADHD score state!
      
      // Load next targets
      setTimeout(() => {
        startNewRound();
      }, 350);
    } else {
      // MISS! Decoy hit
      setCombo(0);
      setFeedbackMsg("💨 MISS! Bị bốc khói rồi con dâu!");
      playSynthSound(120, "sawtooth", 0.3); // low flat laser explosion rumble
      
      // Stagger slightly so her brain processes the miss
      setTimeout(() => {
        startNewRound();
      }, 500);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return (
    <div 
      id="adhd-warmup-combat-arena" 
      className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl relative overflow-hidden"
    >
      {/* Background structural glow */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-cyan-500/10 rounded-full filter blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-36 h-36 bg-amber-500/10 rounded-full filter blur-2xl pointer-events-none"></div>

      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500 flex items-center justify-center text-cyan-400">
            <Zap size={18} className="animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-mono font-black text-cyan-400 uppercase tracking-wider">
              ADHD NEURO-SNIPER SPEED SHOOTER
            </h3>
            <p className="text-[9px] font-mono text-slate-500">
              LUYỆN PHẢN XẠ SYNONYM ĐỌC HIỂU CAMBRIDGE TRONG 30 GIÂY
            </p>
          </div>
        </div>

        {isPlaying && (
          <div className="flex items-center gap-3">
            <div className="bg-slate-950 px-2.5 py-1 rounded-md border border-rose-500/30 text-rose-400 font-mono text-xs font-bold animate-pulse">
              ⏱️ {timeLeft}s
            </div>
            <div className="bg-slate-950 px-2.5 py-1 rounded-md border border-cyan-500/30 text-cyan-400 font-mono text-xs font-bold">
              ⚡ POINTS: {score}
            </div>
          </div>
        )}
      </div>

      {/* Non-playing Idle State Lobby */}
      {!isPlaying && !showResult && (
        <div className="text-center py-10 px-5 space-y-5">
          <div className="w-16 h-16 rounded-full bg-slate-950 flex items-center justify-center mx-auto border border-dashed border-cyan-500/40">
            <Target size={30} className="text-cyan-400 animate-spin" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h4 className="font-mono text-xs font-black text-amber-400 uppercase">
              Bật chế độ Ferrari Brain
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Một phần mềm nhỏ giúp thỏa mãn tính tăng động tập trung cao độ của Giang! Một từ khóa mỏ neo học thuật sẽ xuất hiện ở trên. Giang hãy bấm nổ ngay <strong className="text-cyan-400 font-bold">từ đồng nghĩa tiếng Anh (Synonym)</strong> rải rác lơ lửng dưới đáy mục tiêu thật nhanh để nhận điểm!
            </p>
          </div>
          <button
            onClick={startGame}
            className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-950 font-mono font-black rounded-xl text-xs uppercase tracking-widest active:scale-95 transition-all shadow-lg cursor-pointer flex items-center gap-1.5 mx-auto"
          >
            <Play size={14} fill="currentColor" /> BẮT ĐẦU CHƠI KHỞI ĐỘNG (30s)
          </button>
        </div>
      )}

      {/* Active gameplay screen */}
      {isPlaying && currentPrompt && (
        <div 
          ref={containerRef}
          className="relative bg-slate-950/80 border border-slate-800 rounded-xl h-[280px] w-full cursor-crosshair overflow-hidden select-none"
        >
          {/* Grid pattern background */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:16px_16px] opacity-40 pointer-events-none"></div>

          {/* Current prompting instruction word */}
          <div className="absolute top-3 left-1/2 transform -translate-x-1/2 bg-slate-900 border border-cyan-500/30 px-4 py-1.5 rounded-full flex items-center gap-1.5 shadow-md">
            <span className="text-[10px] font-mono text-cyan-400">TÌM ĐỒNG NGHĨA CỦA:</span>
            <span className="text-xs font-sans font-black text-white uppercase tracking-wider">
              &quot;{currentPrompt.term}&quot; <span className="text-[10px] text-amber-400">({currentPrompt.viet})</span>
            </span>
          </div>

          {/* Shooting visual laser line effect */}
          {laserEffect && (
            <svg className="absolute inset-0 pointer-events-none w-full h-full z-20">
              <line 
                x1="50%" 
                y1="100%" 
                x2={laserEffect.x} 
                y2={laserEffect.y} 
                stroke="#06b6d4" 
                strokeWidth="3.5" 
                strokeLinecap="round"
                className="opacity-90 animate-pulse"
              />
              <line 
                x1="50%" 
                y1="100%" 
                x2={laserEffect.x} 
                y2={laserEffect.y} 
                stroke="#ffffff" 
                strokeWidth="1.5" 
                strokeLinecap="round"
              />
              <circle cx={laserEffect.x} cy={laserEffect.y} r="10" fill="none" stroke="#22d3ee" strokeWidth="2" className="animate-ping" />
            </svg>
          )}

          {/* Render target bubbles */}
          {targets.map((tgt) => (
            <button
              key={tgt.id}
              onClick={(e) => handleTargetClick(tgt, e)}
              style={{ left: `${tgt.x}%`, top: `${tgt.y}%` }}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 group outline-none cursor-pointer"
            >
              <div className="relative">
                {/* Visual pulsating target rings */}
                <div className="absolute -inset-2.5 bg-cyan-400/5 rounded-full border border-cyan-400/10 animate-ping group-hover:bg-cyan-400/15"></div>
                
                {/* Circular target button itself */}
                <div className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border hover:border-cyan-400 text-slate-100 hover:text-cyan-300 font-sans font-bold text-xs flex items-center justify-center shadow-lg transition-all active:scale-90 border-slate-700/80">
                  {tgt.word}
                </div>

                <div className="absolute -top-1.5 -right-1 bg-slate-950 text-[7px] text-slate-500 font-mono px-1 rounded border border-slate-800">
                  TARGET
                </div>
              </div>
            </button>
          ))}

          {/* Realtime scoring combat pop-up label */}
          {feedbackMsg && (
            <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 bg-slate-900/90 border border-slate-800 rounded px-3 py-1 font-mono text-[10px] text-amber-400 shadow-md animate-bounce z-10">
              {feedbackMsg}
            </div>
          )}

          {/* Focus Combo Multiply scale */}
          {combo > 1 && (
            <div className="absolute left-3 bottom-3 bg-red-950/80 border border-red-500/30 px-2.5 py-1 rounded text-[10px] font-mono text-red-400 uppercase tracking-widest font-black animate-pulse">
              🔥 COMBO STREAK X{combo}
            </div>
          )}
        </div>
      )}

      {/* Game Over - End Results Screen */}
      {showResult && (
        <div className="text-center py-8 px-4 space-y-5 bg-slate-950/80 border border-slate-800 rounded-xl relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] bg-[size:16px_16px] opacity-20 pointer-events-none"></div>

          <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500 flex items-center justify-center mx-auto text-amber-400">
            <Trophy size={32} />
          </div>

          <div className="space-y-1.5">
            <h4 className="font-mono text-sm font-black text-amber-400 uppercase tracking-widest animate-pulse">
              🎮 TẬP TRẬN CHUNG CUỘC HOÀN TẤT!
            </h4>
            <div className="text-xs text-slate-300 leading-relaxed font-sans max-w-sm mx-auto">
              Giang đã bẻ khóa tuyệt vời! Tổng điểm kiếm được là <strong className="text-cyan-400 font-mono font-black">{score} PTS</strong>. Điểm này đã được nạp trực tiếp vào <span className="text-amber-400 font-bold">Ferrari Brain HP</span> trên HUD của Giang!
            </div>
          </div>

          {/* Simple achievement category */}
          <div className="bg-slate-900 border border-slate-800 max-w-xs mx-auto p-3 rounded-lg flex items-center justify-between text-xs font-mono text-slate-400">
            <span>HUY CHƯƠNG ĐẠT ĐƯỢC:</span>
            {score >= 600 ? (
              <span className="text-amber-400 font-black flex items-center gap-1">⚔️ CHUẨN SNIPER</span>
            ) : score >= 300 ? (
              <span className="text-cyan-400 font-bold flex items-center gap-1">🏅 CHUYÊN NGHIỆP</span>
            ) : (
              <span className="text-slate-500 flex items-center gap-1">🛡️ TÂN BINH</span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
            <button
              onClick={startGame}
              className="px-5 py-2 bg-slate-900 border hover:border-cyan-400 text-cyan-400 text-xs font-mono rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <RotateCcw size={13} /> CHƠI LẠI TRẬN MỚI
            </button>
            <button
              onClick={() => {
                setShowResult(false);
                setIsPlaying(false);
              }}
              className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs font-sans rounded-lg transition-colors active:scale-95 cursor-pointer"
            >
              TIẾP TỤC ĐỌC BÀI BANH BẰNG KHO ĐỀ
            </button>
          </div>
        </div>
      )}

      {/* Educational glossary snippet foot */}
      <div className="mt-3 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/80">
        <span className="text-[8.5px] uppercase font-mono text-amber-500 font-bold block mb-1">
          💡 DANH SÁCH MỎ NEO PHẢN XẠ ĐỒNG NGHĨA (IELTS WRITING / SPEAKING CONTEXTS)
        </span>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 text-[9px] font-mono text-slate-500 leading-normal">
          {gameVocab.slice(0, 4).map((item, idx) => (
            <div key={idx} className="bg-slate-950/60 p-1 border border-slate-900 rounded">
              <span className="text-slate-300 font-bold">{item.term}</span> → <span className="text-emerald-400 font-extrabold">{item.match}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
