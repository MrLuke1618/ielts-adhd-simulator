import React from "react";
import { Zap, Flame, Target, Trophy, TrendingUp, AlertTriangle } from "lucide-react";

interface DashboardProps {
  score: number;
  streak: number;
  ammoUsed: number;
  accuracy: number;
}

export default function Dashboard({ score, streak, ammoUsed, accuracy }: DashboardProps) {
  // Dynamic rank engine
  const getRank = (scoreVal: number) => {
    if (scoreVal >= 500) return { title: "IELTS Cambridge Overlord 👑", desc: "Giang đã làm chủ hoàn toàn các bẫy Cambridge!", color: "text-amber-400" };
    if (scoreVal >= 300) return { title: "Vinschool Top Sniper 🎯", desc: "Phản xạ bách phát bách rụng, bẫy rơi bẫy rụng!", color: "text-amber-400" };
    if (scoreVal >= 150) return { title: "Tactical Sergeant ⚔️", desc: "Không lọt một chi tiết định lượng mỏ neo nào!", color: "text-cyan-400" };
    return { title: "Rookie Cadet 🛡️", desc: "Lính mới tập sự, đang khởi động Ferrari brain!", color: "text-slate-400" };
  };

  const rank = getRank(score);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 font-sans grid grid-cols-2 md:grid-cols-4 gap-4 relative overflow-hidden">
      
      {/* SCORE PANEL */}
      <div className="bg-slate-950/80 border border-slate-800/80 p-3 rounded-lg relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-500 mb-1">
          <span className="text-[10px] font-mono uppercase tracking-wider">Tổng Điểm Tác Chiến</span>
          <Trophy size={14} className="text-amber-400" />
        </div>
        <div>
          <span className="text-2xl font-mono font-black text-white leading-none">
            {score}
          </span>
          <span className="text-[10px] font-mono text-cyan-400 ml-1">pts</span>
        </div>
        <p className="text-[9px] text-slate-400 font-mono mt-0.5">Xác thực Click & Pay</p>
      </div>

      {/* STREAK */}
      <div className="bg-slate-950/80 border border-slate-800/80 p-3 rounded-lg relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-500 mb-1">
          <span className="text-[10px] font-mono uppercase tracking-wider">Combo Streak</span>
          <Flame size={14} className={streak > 0 ? "text-amber-400 animate-pulse" : "text-slate-600"} />
        </div>
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-mono font-black leading-none ${streak > 0 ? "text-amber-400" : "text-slate-400"}`}>
            {streak}
          </span>
          {streak > 2 && (
            <span className="bg-cyan-500/20 text-cyan-300 text-[8px] font-mono font-extrabold px-1 border border-cyan-500/30 rounded animate-bounce">
              BOOST X2
            </span>
          )}
        </div>
        <p className="text-[9px] text-slate-400 font-mono mt-0.5">Làm đúng liên tục tăng dopamine!</p>
      </div>

      {/* AMMO */}
      <div className="bg-slate-950/80 border border-slate-800/80 p-3 rounded-lg relative overflow-hidden flex flex-col justify-between">
        <div className="flex items-center justify-between text-slate-500 mb-1">
          <span className="text-[10px] font-mono uppercase tracking-wider">Đạn Đã Bắn (Ammo)</span>
          <Target size={14} className="text-cyan-400" />
        </div>
        <div>
          <span className="text-2xl font-mono font-black text-white leading-none">
            {ammoUsed}
          </span>
          <span className="text-[10px] font-mono text-slate-400 ml-1">viên</span>
        </div>
        <p className="text-[9px] text-slate-400 font-mono mt-0.5">Thanh toán chuẩn định lượng!</p>
      </div>

      {/* DYNAMIC CAMBRIDGE RANK */}
      <div className="bg-slate-950/80 border border-slate-800/80 p-3 rounded-lg relative overflow-hidden flex flex-col justify-between col-span-2 md:col-span-1">
        <div className="flex items-center justify-between text-slate-500 mb-1">
          <span className="text-[10px] font-mono uppercase tracking-wider">Cấp Bậc Chiến Thuật</span>
          <TrendingUp size={14} className="text-cyan-400" />
        </div>
        <div>
          <h4 className={`text-xs font-black uppercase font-mono ${rank.color} truncate`}>
            {rank.title}
          </h4>
          <p className="text-[9px] text-slate-400 font-mono mt-0.5 leading-tight truncate">
            {rank.desc}
          </p>
        </div>
      </div>

    </div>
  );
}
