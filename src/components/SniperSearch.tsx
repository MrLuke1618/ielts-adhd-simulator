import React, { useState, useEffect } from "react";
import { Search, X, BookOpen, Clipboard, Sparkles, Loader2 } from "lucide-react";
import { sniperDictionary, DictionaryEntry } from "../questsData";

interface SniperSearchProps {
  onHighlightTerm?: string;
  onClose?: () => void;
  customDictionary?: Record<string, DictionaryEntry>;
  passageText?: string;
}

export default function SniperSearch({ onHighlightTerm, onClose, customDictionary, passageText }: SniperSearchProps) {
  const [searchTerm, setSearchTerm] = useState(onHighlightTerm || "");
  const [isLoading, setIsLoading] = useState(false);
  const [searchedData, setSearchedData] = useState<DictionaryEntry | null>(null);

  const getDict = () => {
    return { ...sniperDictionary, ...(customDictionary || {}) };
  };

  const handleSearch = async (termToSearch: string) => {
    const rawVal = termToSearch.toLowerCase().trim();
    if (!rawVal) return;
    
    setSearchTerm(termToSearch);
    setIsLoading(true);

    const dict = getDict();

    if (dict[rawVal]) {
      // Local vocab is instantly available for quick action
      setSearchedData(dict[rawVal]);
      setIsLoading(false);
      if (window.speakIeltsCoach) {
        window.speakIeltsCoach(`Academic vocabulary found in dictionary: ${termToSearch}.`);
      }
    } else {
      // Fetch dynamic contextual lookup with 2 synonyms using local API
      try {
        const cleanPassage = passageText ? passageText.replace(/<[^>]*>/g, "") : "";
        const savedKey = localStorage.getItem("giang_gemini_api_key") || "";
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (savedKey) {
          headers["X-API-Key"] = savedKey;
        }

        const response = await fetch("/api/lookup-word", {
          method: "POST",
          headers,
          body: JSON.stringify({
            word: termToSearch,
            passage: cleanPassage
          })
        });

        if (response.ok) {
          const data = await response.json();
          setSearchedData({
            meaning: data.meaning,
            context: data.context,
            synonyms: data.synonyms,
            example: data.example
          });
          if (window.speakIeltsCoach) {
            window.speakIeltsCoach(`Unlocking context and synonyms for ${termToSearch}.`);
          }
        } else {
          throw new Error("API failure");
        }
      } catch (err) {
        console.warn("Fallback to offline layout for term:", termToSearch);
        setSearchedData({
          meaning: `Giải nghĩa từ vựng: ${termToSearch} 📚`,
          context: `Để giải nghĩa chi tiết bối cảnh thực tế cho học sinh giỏi Giang, con nạp khóa Gemini cá nhân ở nút API KEY phía trên nhé!`,
          example: `Ví dụ áp dụng: "Expanding vocabulary is the best strategy to enhance baseline reading skills." (Mở rộng vốn từ vựng là chiến thuật tốt nhất để nâng cao kỹ năng đọc nền tảng.)`,
          synonyms: [`${termToSearch} concept`, `alternative ${termToSearch}`]
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Sync on highlight term props triggers
  useEffect(() => {
    if (onHighlightTerm) {
      handleSearch(onHighlightTerm);
    }
  }, [onHighlightTerm]);

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl p-4 w-full text-sans relative overflow-hidden shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center gap-1.5 text-amber-400">
          <BookOpen size={16} />
          <h3 className="font-mono text-xs uppercase tracking-wider font-extrabold">
            SNIPER SEARCH: BẺ KHÓA MỤC TIÊU
          </h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-300 transition-colors p-1 cursor-pointer"
            title="Đóng bảng tìm kiếm"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Gõ từ khóa tự do hoặc bôi đen văn bản để quét..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch(searchTerm)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-lg py-1.5 pl-8 pr-3 text-xs text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-amber-500 transition-colors"
          />
          <Search size={14} className="absolute left-2.5 top-2.5 text-slate-600" />
        </div>
        <button
          onClick={() => handleSearch(searchTerm)}
          disabled={isLoading || !searchTerm.trim()}
          className="bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-black font-mono text-xs px-3.5 py-1.5 rounded-lg active:scale-95 transition-transform cursor-pointer"
        >
          {isLoading ? <Loader2 size={13} className="animate-spin inline" /> : "QUÉT"}
        </button>
      </div>

      <div className="bg-slate-950/60 border border-slate-950 rounded-lg p-3 min-h-[140px] flex flex-col justify-center">
        {isLoading ? (
          <div className="text-center p-3 space-y-2 animate-pulse">
            <Loader2 size={24} className="text-amber-500 mx-auto animate-spin" />
            <p className="text-xs text-slate-400 font-mono">
              Đang phân tích bối cảnh & bẻ khóa nguồn song ngữ...
            </p>
          </div>
        ) : searchedData ? (
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-mono text-amber-500 font-bold uppercase tracking-wider block mb-1">
                ① Nghĩa Tiếng Việt 🇻🇳
              </span>
              <p className="text-sm text-slate-100 font-semibold pl-2 border-l-2 border-amber-500 leading-normal">
                {searchedData.meaning}
              </p>
            </div>

            <div>
              <span className="text-[11px] font-mono text-cyan-400 font-bold uppercase tracking-wider block mb-1">
                ② Bẻ khóa Ngữ Cảnh thực tế 🧠
              </span>
              <p className="text-sm text-slate-300 pl-2 border-l-2 border-cyan-500 leading-relaxed font-sans">
                {searchedData.context}
              </p>
            </div>

            {searchedData.example && (
              <div>
                <span className="text-[11px] font-mono text-pink-400 font-bold uppercase tracking-wider block mb-1">
                  ③ Ví dụ thực tế 🛡️
                </span>
                <p className="text-sm text-pink-100 italic bg-pink-500/5 p-2 rounded-lg border border-pink-500/10 border-l-2 border-l-pink-500 pl-2 leading-relaxed font-sans">
                  {searchedData.example}
                </p>
              </div>
            )}

            <div>
              <span className="text-[11px] font-mono text-emerald-400 font-bold uppercase tracking-wider block mb-1">
                ④ Synonyms cao cấp để nâng band 💎
              </span>
              <div className="flex flex-wrap gap-2 pl-2 border-l-2 border-emerald-500">
                {searchedData.synonyms && searchedData.synonyms.map((syn, idx) => (
                  <span
                    key={idx}
                    className="bg-emerald-500/10 text-emerald-300 text-xs font-mono px-2.5 py-0.5 rounded border border-emerald-500/20"
                  >
                    {syn}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center p-3">
            <Sparkles size={20} className="text-slate-700 mx-auto mb-2 animate-pulse" />
            <p className="text-xs text-slate-500 font-mono leading-relaxed">
              Bôi đen bất kỳ từ vựng nào trong bài đọc hoặc gõ phím tìm kiếm để kích hoạt Sniper Search bẻ khóa 4 dòng cực nét nhé Giang ơi!
            </p>
          </div>
        )}
      </div>

      {/* Suggested hot words footer */}
      <div className="mt-3">
        <p className="text-[9px] uppercase font-mono text-slate-600 mb-1">
          Từ vựng nóng có sẵn trong tài liệu:
        </p>
        <div className="flex flex-wrap gap-1">
          {Object.keys(sniperDictionary).slice(0, 6).map((term) => (
            <button
              key={term}
              onClick={() => handleSearch(term)}
              className="text-[9px] font-mono bg-slate-800 text-slate-400 hover:text-white px-2 py-0.5 rounded border border-slate-700/60 hover:bg-slate-700/80 transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

