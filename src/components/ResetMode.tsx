import React, { useState, useEffect } from "react";
import { Sparkles, RefreshCw, Eye, Wind, Zap } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ResetModeProps {
  onClose: () => void;
}

export default function ResetMode({ onClose }: ResetModeProps) {
  const [activeTab, setActiveTab] = useState<"breathe" | "tapping" | "runes">("breathe");
  const [breatheState, setBreatheState] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [breatheCount, setBreatheCount] = useState(4);
  const [tapStep, setTapStep] = useState(1);
  const [tapRound, setTapRound] = useState(1);
  const [foundRunes, setFoundRunes] = useState<number[]>([]);
  const [showComplete, setShowComplete] = useState(false);

  // Breathing loop state machine
  useEffect(() => {
    let timerID: any;
    if (activeTab === "breathe") {
      timerID = setInterval(() => {
        setBreatheCount((prev) => {
          if (prev <= 1) {
            if (breatheState === "inhale") {
              setBreatheState("hold");
              if (window.speakIeltsCoach) window.speakIeltsCoach("Hold it.");
              return 2; // Hold 2s
            } else if (breatheState === "hold") {
              setBreatheState("exhale");
              if (window.speakIeltsCoach) window.speakIeltsCoach("Exhale gently.");
              return 6; // Exhale 6s
            } else {
              setBreatheState("inhale");
              if (window.speakIeltsCoach) window.speakIeltsCoach("Inhale deep.");
              return 4; // Inhale 4s
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerID);
  }, [activeTab, breatheState]);

  // Voice assist trigger on start - Warm and caring companion
  useEffect(() => {
    if (window.speakIeltsCoach) {
      window.speakIeltsCoach("Are you feeling tired, Giang? Let's take a thirty-second breathing rest to relax, adjust focus, and recharge your hyperfocus!");
    }
  }, []);

  const handleTap = (padNum: number) => {
    if (padNum === tapStep) {
      if (tapStep === 5) {
        if (tapRound === 3) {
          setShowComplete(true);
          if (window.speakIeltsCoach) window.speakIeltsCoach("Rhythm synced. Well done, Giang!");
        } else {
          setTapRound((prev) => prev + 1);
          setTapStep(1);
        }
      } else {
        setTapStep((prev) => prev + 1);
      }
    }
  };

  const clickRune = (id: number) => {
    if (!foundRunes.includes(id)) {
      const updated = [...foundRunes, id];
      setFoundRunes(updated);
      if (updated.length === 3) {
        setShowComplete(true);
        if (window.speakIeltsCoach) window.speakIeltsCoach("Good job! Eyes relaxed and ready.");
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center z-50 p-4 font-sans">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative">
        {/* Friendly companion header */}
        <div className="bg-amber-500 p-4 text-center select-none flex items-center justify-center gap-2">
          <Zap size={20} className="text-slate-950 animate-bounce" />
          <h2 className="text-slate-950 uppercase font-mono tracking-widest font-black text-sm">
            GÓC THƯ GIÃN: NẠP NĂNG LƯỢNG CHO GIANG 🌸
          </h2>
        </div>

        <div className="p-6">
          <p className="text-sm text-slate-300 text-center mb-6 leading-relaxed">
            Giang ơi! Chắc con học nãy giờ mỏi mắt rồi đúng không? Hãy chọn nhanh 1 trong 3 trò chơi giải khí thở và vận động nhẹ dưới đây để lấy lại sự sảng khoái và tiếp thu bài tốt hơn nha!
          </p>

          {/* Tab buttons */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            <button
              onClick={() => { setActiveTab("breathe"); setShowComplete(false); }}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-sm font-sans font-bold ${
                activeTab === "breathe"
                  ? "bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse"
                  : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:bg-slate-800"
              }`}
            >
              <Wind size={18} />
              Nhịp thở (4-2-6)
            </button>

            <button
              onClick={() => { setActiveTab("tapping"); setShowComplete(false); setTapStep(1); setTapRound(1); }}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-sm font-sans font-bold ${
                activeTab === "tapping"
                  ? "bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse"
                  : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:bg-slate-800"
              }`}
            >
              <Zap size={18} />
              Gõ nhịp thư giãn
            </button>

            <button
              onClick={() => { setActiveTab("runes"); setShowComplete(false); setFoundRunes([]); }}
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-sm font-sans font-bold ${
                activeTab === "runes"
                  ? "bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse"
                  : "bg-slate-800/50 border-slate-700/50 text-slate-400 hover:bg-slate-800"
              }`}
            >
              <Eye size={18} />
              Thư giãn mắt
            </button>
          </div>

          <div className="bg-slate-800/30 border border-slate-800 rounded-xl p-6 min-h-[220px] flex flex-col items-center justify-center relative">
            <AnimatePresence mode="wait">
              {showComplete ? (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="text-center space-y-2"
                >
                  <div className="w-16 h-16 bg-cyan-500/20 border border-cyan-400 text-cyan-300 rounded-full flex items-center justify-center mx-auto mb-2 animate-bounce">
                    <Sparkles size={28} />
                  </div>
                  <h3 className="font-sans font-extrabold text-cyan-300 uppercase tracking-widest text-base">
                    NẠP NĂNG LƯỢNG THÀNH CÔNG!
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed font-sans max-w-xs mx-auto">
                    Tinh thần của Giang đã sảng khoái và tràn đầy tự tin trở lại rồi nè! Chúng mình cùng quay trở lại học tập thôi con ơi!
                  </p>
                </motion.div>
              ) : activeTab === "breathe" ? (
                <motion.div
                  key="breathe"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center"
                >
                  {/* Expanding Breathing Halo Circle */}
                  <motion.div
                    animate={{
                      scale: breatheState === "inhale" ? 1.4 : breatheState === "hold" ? 1.4 : 0.9,
                    }}
                    transition={{
                      duration: breatheState === "inhale" ? 4 : breatheState === "hold" ? 0.1 : 6,
                      ease: "easeInOut",
                    }}
                    className={`w-28 h-28 rounded-full border-4 flex flex-col items-center justify-center mb-4 transition-colors duration-500 ${
                      breatheState === "inhale"
                        ? "border-cyan-500 bg-cyan-500/10 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                        : breatheState === "hold"
                        ? "border-amber-500 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                        : "border-slate-600 bg-slate-850/10 shadow-[0_0_20px_rgba(71,85,105,0.2)]"
                    }`}
                  >
                    <span className="text-sm font-sans font-bold capitalize text-white">
                      {breatheState === "inhale" && "Hít Vào"}
                      {breatheState === "hold" && "Nín Giữ"}
                      {breatheState === "exhale" && " Thở Ra"}
                    </span>
                    <span className="text-2xl font-mono font-black text-white mt-1">
                      {breatheCount}s
                    </span>
                  </motion.div>

                  <p className="text-sm text-center text-slate-300 max-w-xs leading-relaxed font-sans">
                    {breatheState === "inhale" && "Hít chậm phồng bụng chứa tối đa Oxy bồi bổ cơ thể"}
                    {breatheState === "hold" && "Nín nhẹ nhàng để oxy hòa quyện nuôi dưỡng tinh thần"}
                    {breatheState === "exhale" && "Mím môi thở ra từ từ thổi bay đi mọi nhọc nhằn, căng thẳng"}
                  </p>
                </motion.div>
              ) : activeTab === "tapping" ? (
                <motion.div
                  key="tapping"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full text-center"
                >
                  <p className="text-sm font-sans text-amber-400 mb-4 uppercase tracking-wider">
                    Vòng {tapRound}/3 - Nhấp chuột theo thứ tự tăng phản xạ cơ:
                  </p>

                  <div className="flex justify-center gap-3 mb-4">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleTap(num)}
                        className={`w-12 h-12 rounded-lg border-2 font-mono font-black text-base flex items-center justify-center transition-all cursor-pointer ${
                          tapStep === num
                            ? "bg-amber-500 border-amber-300 text-slate-950 font-black animate-scale-click scale-110 shadow-lg shadow-amber-500/30"
                            : tapStep > num
                            ? "bg-cyan-500/20 border-cyan-500 text-cyan-300"
                            : "bg-slate-800 border-slate-700 text-slate-500"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>

                  <p className="text-xs text-slate-400 font-sans leading-relaxed">
                    Sử dụng chuột click theo đúng thứ tự từ 1 đến 5 để kích thích phản xạ cơ linh hoạt.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="runes"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-full text-center"
                >
                  <p className="text-sm font-sans text-cyan-400 mb-4 uppercase tracking-wider">
                    Nhấp vào 3 tinh linh ẩn phát sáng để giãn cơ mắt nhé:
                  </p>

                  <div className="relative w-full h-32 border border-slate-850 rounded-lg bg-slate-950/80 overflow-hidden">
                    {/* Rune 1 */}
                    <button
                      onClick={() => clickRune(1)}
                      className={`absolute top-4 left-8 w-8 h-8 rounded-sm border flex items-center justify-center font-mono text-sm transition-all cursor-pointer ${
                        foundRunes.includes(1)
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                          : "bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse hover:scale-110"
                      }`}
                    >
                      ★
                    </button>

                    {/* Rune 2 */}
                    <button
                      onClick={() => clickRune(2)}
                      className={`absolute bottom-4 right-12 w-8 h-8 rounded-sm border flex items-center justify-center font-mono text-sm transition-all cursor-pointer ${
                        foundRunes.includes(2)
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                          : "bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse hover:scale-110"
                      }`}
                    >
                      ▲
                    </button>

                    {/* Rune 3 */}
                    <button
                      onClick={() => clickRune(3)}
                      className={`absolute top-10 right-32 w-8 h-8 rounded-sm border flex items-center justify-center font-mono text-sm transition-all cursor-pointer ${
                        foundRunes.includes(3)
                          ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                          : "bg-amber-500/20 border-amber-400 text-amber-300 animate-pulse hover:scale-110"
                      }`}
                    >
                      ◆
                    </button>

                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs font-sans text-slate-500">
                      Đã click: {foundRunes.length}/3 biểu tượng thần kỳ
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Terminate switch */}
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => {
                if (window.speakIeltsCoach) window.speakIeltsCoach("Great choice, Giang. Let's resume your practice now.");
                onClose();
              }}
              className="bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 text-xs px-4 py-2 rounded-xl transition-all font-mono hover:scale-102 cursor-pointer"
            >
              Quay lại học bài ngay
            </button>
            {showComplete && (
              <button
                onClick={onClose}
                className="bg-amber-500 text-slate-950 font-black text-xs px-5 py-2 rounded-xl hover:bg-amber-400 transition-all font-sans cursor-pointer shadow-md shadow-amber-500/20"
              >
                Tiếp tục rèn luyện IELTS!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
