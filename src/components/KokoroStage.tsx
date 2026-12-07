import React, { useMemo } from "react";

export type KokoroMood = "idle" | "speaking" | "loading" | "correct" | "wrong";
export type KokoroScene =
  | "listening"
  | "reading"
  | "writing_t1"
  | "writing_t2"
  | "speaking"
  | "vocab";

export interface KokoroStageProps {
  mood: KokoroMood;
  scene: KokoroScene;
  subtitleText: string;
  subtitleSubtext?: string;
  activeWordIndex?: number;
  highlightLabel?: string;
  lang?: "en" | "vi";
  isRealExamMode?: boolean;
  onTapHero?: () => void;
}

/**
 * Strips disallowed hyphens/dashes from spoken dialogue/subtitle text
 * and normalizes whitespace.
 */
export function sanitizeSpokenText(raw: string): string {
  return raw
    .replace(/[\u2014\u2013—–-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function splitBalancedLines(text: string): {
  line1: string[];
  line2: string[];
  allWords: string[];
} {
  const clean = sanitizeSpokenText(text);
  if (!clean) {
    return { line1: [], line2: [], allWords: [] };
  }
  const words = clean.split(" ").filter(Boolean);
  if (words.length <= 3) {
    return { line1: words, line2: [], allWords: words };
  }

  const totalChars = words.reduce((acc, w) => acc + w.length + 1, 0);
  let bestSplit = Math.ceil(words.length / 2);
  let bestDiff = Infinity;

  let leftChars = 0;
  for (let i = 0; i < words.length - 1; i++) {
    leftChars += words[i].length + 1;
    const rightChars = totalChars - leftChars;
    const diff = Math.abs(leftChars - rightChars);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i + 1;
    }
  }

  return {
    line1: words.slice(0, bestSplit),
    line2: words.slice(bestSplit),
    allWords: words,
  };
}

/**
 * Speaks text via Web Speech API with deterministic word-by-word karaoke
 * timing and a watchdog timer so UI states never hang.
 * Returns a cancel function.
 */
export function speakBalancedText(
  text: string,
  lang: "en" | "vi" = "en",
  options?: {
    rate?: number;
    onWordIndex?: (idx: number) => void;
    onComplete?: () => void;
  }
): () => void {
  const clean = sanitizeSpokenText(text);
  const words = clean.split(" ").filter(Boolean);
  const rate = Math.max(0.65, Math.min(1.2, options?.rate ?? 0.92));

  if (!clean || words.length === 0) {
    options?.onWordIndex?.(-1);
    options?.onComplete?.();
    return () => {};
  }

  let cancelled = false;
  let fallbackInterval: ReturnType<typeof setInterval> | null = null;
  let watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  let currentIdx = 0;

  const finish = () => {
    if (cancelled) return;
    cancelled = true;
    if (fallbackInterval) clearInterval(fallbackInterval);
    if (watchdogTimer) clearTimeout(watchdogTimer);
    options?.onWordIndex?.(-1);
    options?.onComplete?.();
  };

  options?.onWordIndex?.(0);

  const msPerWord = Math.round(390 / rate);
  fallbackInterval = setInterval(() => {
    if (cancelled) return;
    currentIdx += 1;
    if (currentIdx < words.length) {
      options?.onWordIndex?.(currentIdx);
    } else if (fallbackInterval) {
      clearInterval(fallbackInterval);
    }
  }, msPerWord);

  const maxDurationMs = Math.max(2600, words.length * msPerWord + 1500);
  watchdogTimer = setTimeout(finish, maxDurationMs);

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = lang === "vi" ? "vi-VN" : "en-US";
      utterance.rate = rate;
      utterance.pitch = 1.04;

      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = lang === "vi" ? "vi" : "en";
      const preferredVoice =
        voices.find(
          (v) =>
            v.lang.toLowerCase().startsWith(targetPrefix) &&
            (v.name.includes("Natural") ||
              v.name.includes("Samantha") ||
              v.name.includes("Google") ||
              v.name.includes("Siri") ||
              v.name.includes("Karen"))
        ) || voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));

      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (cancelled || event.name !== "word") return;
        const charIdx = event.charIndex ?? 0;
        let running = 0;
        for (let i = 0; i < words.length; i++) {
          if (charIdx <= running + words[i].length) {
            currentIdx = i;
            options?.onWordIndex?.(i);
            break;
          }
          running += words[i].length + 1;
        }
      };

      utterance.onend = () => finish();
      utterance.onerror = () => finish();

      window.speechSynthesis.speak(utterance);
    } catch {
      // Watchdog handles completion
    }
  }

  return () => {
    cancelled = true;
    if (fallbackInterval) clearInterval(fallbackInterval);
    if (watchdogTimer) clearTimeout(watchdogTimer);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    options?.onWordIndex?.(-1);
  };
}

function renderSceneBackdrop(scene: KokoroScene, highlightLabel?: string) {
  switch (scene) {
    case "listening":
      return (
        <g className="pointer-events-none">
          {/* Tactical Radar Rings & Audio Waveform */}
          <circle cx="200" cy="130" r="96" fill="none" stroke="#06B6D4" strokeWidth="1" strokeDasharray="4 6" opacity="0.28" />
          <circle cx="200" cy="130" r="68" fill="none" stroke="#22D3EE" strokeWidth="1" opacity="0.2" />
          {/* Left & Right Live Waveform Bars */}
          {[
            { x: 46, h: 28 },
            { x: 56, h: 48 },
            { x: 66, h: 36 },
            { x: 76, h: 58 },
            { x: 86, h: 30 },
            { x: 306, h: 30 },
            { x: 316, h: 58 },
            { x: 326, h: 36 },
            { x: 336, h: 48 },
            { x: 346, h: 28 },
          ].map((bar, i) => (
            <rect
              key={i}
              x={bar.x}
              y={132 - bar.h / 2}
              width="5"
              height={bar.h}
              rx="2.5"
              fill={i % 2 === 0 ? "#22D3EE" : "#34D399"}
              opacity="0.55"
            />
          ))}
          <rect x="28" y="34" width="112" height="24" rx="6" fill="#0F172A" stroke="#06B6D4" strokeWidth="1.4" opacity="0.9" />
          <text x="84" y="50" textAnchor="middle" fill="#67E8F9" fontSize="10" fontWeight="700" fontFamily="monospace">
            AUDIO LOCK
          </text>
        </g>
      );

    case "reading":
      return (
        <g className="pointer-events-none">
          {/* Focus Reticle */}
          <circle cx="200" cy="118" r="82" fill="none" stroke="#22D3EE" strokeWidth="1.4" strokeDasharray="8 6" opacity="0.35" />
          <line x1="108" y1="118" x2="130" y2="118" stroke="#22D3EE" strokeWidth="2" opacity="0.6" />
          <line x1="270" y1="118" x2="292" y2="118" stroke="#22D3EE" strokeWidth="2" opacity="0.6" />
          <line x1="200" y1="26" x2="200" y2="44" stroke="#22D3EE" strokeWidth="2" opacity="0.6" />
          {/* Floating Passage Scroll */}
          <g transform="translate(274, 62)">
            <rect x="0" y="0" width="96" height="72" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.6" />
            <line x1="12" y1="16" x2="82" y2="16" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="12" y1="28" x2="72" y2="28" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
            <line x1="12" y1="40" x2="80" y2="40" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="12" y1="52" x2="64" y2="52" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      );

    case "writing_t1":
      return (
        <g className="pointer-events-none">
          {/* Live Chart Panel */}
          <g transform="translate(264, 52)">
            <rect x="0" y="0" width="108" height="82" rx="8" fill="#0F172A" stroke="#34D399" strokeWidth="1.6" />
            <rect x="16" y="46" width="12" height="24" rx="2" fill="#22D3EE" />
            <rect x="36" y="34" width="12" height="36" rx="2" fill="#34D399" />
            <rect x="56" y="24" width="12" height="46" rx="2" fill="#FBBF24" />
            <rect x="76" y="18" width="12" height="52" rx="2" fill="#38BDF8" />
            <path d="M 16 44 L 42 32 L 62 22 L 82 14" fill="none" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
          </g>
          {/* Quill Accent */}
          <path d="M 86 150 Q 62 118 46 76 Q 74 96 92 144 Z" fill="#FBBF24" opacity="0.28" stroke="#FBBF24" strokeWidth="1.4" />
        </g>
      );

    case "writing_t2":
      return (
        <g className="pointer-events-none">
          {/* Essay Desk */}
          <rect x="72" y="198" width="256" height="12" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1.4" />
          <rect x="272" y="164" width="52" height="34" rx="4" fill="#0F172A" stroke="#FBBF24" strokeWidth="1.5" />
          <line x1="280" y1="174" x2="316" y2="174" stroke="#FDE68A" strokeWidth="2" />
          <line x1="280" y1="183" x2="310" y2="183" stroke="#94A3B8" strokeWidth="2" />
          {/* Timer Badge */}
          <circle cx="84" cy="76" r="26" fill="#0F172A" stroke="#F59E0B" strokeWidth="2" />
          <line x1="84" y1="76" x2="84" y2="58" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="84" y1="76" x2="98" y2="82" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </g>
      );

    case "speaking":
      return (
        <g className="pointer-events-none">
          {/* Overhead Spotlight */}
          <polygon points="150,0 250,0 300,248 100,248" fill="url(#kokoroSpotlight)" opacity="0.34" />
          {/* Studio Mic Stand */}
          <line x1="106" y1="114" x2="106" y2="236" stroke="#64748B" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="106" cy="238" rx="18" ry="5" fill="#334155" />
          <rect x="97" y="92" width="18" height="28" rx="9" fill="#0F172A" stroke="#22D3EE" strokeWidth="2" />
          <path d="M 90 108 Q 106 126 122 108" fill="none" stroke="#FBBF24" strokeWidth="2" />
        </g>
      );

    case "vocab":
    default:
      return (
        <g className="pointer-events-none">
          {/* Flashcard Target */}
          <g transform="translate(268, 52)">
            <rect x="0" y="0" width="104" height="68" rx="10" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.8" />
            <circle cx="88" cy="16" r="7" fill="none" stroke="#22D3EE" strokeWidth="1.5" />
            <circle cx="88" cy="16" r="2.5" fill="#FBBF24" />
            <text x="52" y="34" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="800" fontFamily="monospace">
              {(highlightLabel || "ANCHOR").slice(0, 12).toUpperCase()}
            </text>
            <text x="52" y="52" textAnchor="middle" fill="#67E8F9" fontSize="9" fontWeight="600" fontFamily="monospace">
              SNIPER TARGET
            </text>
          </g>
          <circle cx="84" cy="96" r="28" fill="none" stroke="#22D3EE" strokeWidth="1.4" strokeDasharray="4 4" opacity="0.45" />
          <circle cx="84" cy="96" r="14" fill="none" stroke="#FBBF24" strokeWidth="1.4" opacity="0.6" />
        </g>
      );
  }
}

function renderMoodOverlay(mood: KokoroMood) {
  switch (mood) {
    case "speaking":
      return (
        <g className="pointer-events-none">
          <path d="M 244 88 Q 256 98 244 108" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 254 80 Q 270 98 254 116" fill="none" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="270" cy="70" r="4" fill="#FDE68A" />
        </g>
      );
    case "loading":
      return (
        <g className="pointer-events-none">
          <circle cx="242" cy="64" r="4" fill="#38BDF8" opacity="0.85" />
          <circle cx="256" cy="54" r="5" fill="#818CF8" opacity="0.9" />
          <circle cx="272" cy="48" r="6" fill="#2DD4BF" opacity="0.95" />
        </g>
      );
    case "correct":
      return (
        <g className="pointer-events-none">
          <circle cx="140" cy="62" r="5" fill="#FBBF24" />
          <circle cx="262" cy="66" r="5" fill="#34D399" />
          <path d="M 152 46 L 158 54 L 170 40" fill="none" stroke="#34D399" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 246 42 L 250 34 L 254 42 L 262 46 L 254 50 L 250 58 L 246 50 L 238 46 Z" fill="#FDE68A" />
        </g>
      );
    case "wrong":
      return (
        <g className="pointer-events-none">
          <ellipse cx="256" cy="64" rx="22" ry="12" fill="#1E293B" stroke="#FB7185" strokeWidth="1.6" />
          <text x="256" y="68" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="700">
            Retry!
          </text>
        </g>
      );
    case "idle":
    default:
      return (
        <g className="pointer-events-none">
          <circle cx="248" cy="72" r="3" fill="#2DD4BF" opacity="0.55" />
          <circle cx="152" cy="78" r="2.5" fill="#FBBF24" opacity="0.5" />
        </g>
      );
  }
}

/**
 * Renders Kokoro as a centered stick-figure tutor with full female hair crown & side-locks.
 */
function drawHero(mood: KokoroMood, scene: KokoroScene) {
  const isHappy = mood === "correct" || mood === "speaking";
  const isWrong = mood === "wrong";

  const leftArmPath =
    mood === "correct"
      ? "M 184 146 Q 154 128 142 98"
      : mood === "speaking"
      ? "M 184 146 Q 160 144 150 124"
      : "M 184 146 Q 164 166 158 184";

  const rightArmPath =
    mood === "correct"
      ? "M 216 146 Q 246 128 258 98"
      : scene === "reading" || scene === "vocab" || scene === "writing_t1"
      ? "M 216 146 Q 246 138 262 118"
      : "M 216 146 Q 238 166 242 184";

  return (
    <g>
      {/* Floor shadow */}
      <ellipse cx="200" cy="246" rx="46" ry="8" fill="#020617" opacity="0.55" />

      {/* Back Hair Silhouette & Flowing Side-Locks */}
      <path
        d="M 164 88 Q 156 126 162 162 Q 174 166 178 146 L 178 100 Z"
        fill="#1E1B4B"
        stroke="#818CF8"
        strokeWidth="1.5"
      />
      <path
        d="M 236 88 Q 244 126 238 162 Q 226 166 222 146 L 222 100 Z"
        fill="#1E1B4B"
        stroke="#818CF8"
        strokeWidth="1.5"
      />

      {/* Legs & Shoes */}
      <line x1="190" y1="192" x2="184" y2="238" stroke="#E2E8F0" strokeWidth="4.2" strokeLinecap="round" />
      <line x1="210" y1="192" x2="216" y2="238" stroke="#E2E8F0" strokeWidth="4.2" strokeLinecap="round" />
      <ellipse cx="180" cy="240" rx="9" ry="4.5" fill="#06B6D4" />
      <ellipse cx="220" cy="240" rx="9" ry="4.5" fill="#06B6D4" />

      {/* Stick-Figure Torso / Tactical Tutor Tunic */}
      <path
        d="M 184 134 L 216 134 L 222 194 L 178 194 Z"
        fill="#0E7490"
        stroke="#22D3EE"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Collar Accent */}
      <path d="M 192 134 L 200 145 L 208 134" fill="none" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />

      {/* Arms */}
      <path d={leftArmPath} fill="none" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
      <path d={rightArmPath} fill="none" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
      <circle
        cx={mood === "correct" ? 142 : mood === "speaking" ? 150 : 158}
        cy={mood === "correct" ? 98 : mood === "speaking" ? 124 : 184}
        r="4.5"
        fill="#FDE68A"
      />
      <circle
        cx={mood === "correct" ? 258 : scene === "reading" || scene === "vocab" || scene === "writing_t1" ? 262 : 242}
        cy={mood === "correct" ? 98 : scene === "reading" || scene === "vocab" || scene === "writing_t1" ? 118 : 184}
        r="4.5"
        fill="#FDE68A"
      />

      {/* Neck */}
      <line x1="200" y1="122" x2="200" y2="134" stroke="#FDE68A" strokeWidth="5" strokeLinecap="round" />

      {/* Head */}
      <circle cx="200" cy="96" r="27" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.2" />

      {/* Full Female Hair Crown & Bangs */}
      <path
        d="M 171 95 C 170 64, 230 64, 229 95 C 222 82, 212 80, 200 84 C 188 80, 178 82, 171 95 Z"
        fill="#1E1B4B"
        stroke="#A5B4FC"
        strokeWidth="1.5"
      />
      {/* Hair Crown Ribbon */}
      <circle cx="220" cy="74" r="5" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.2" />

      {/* Tactical Headset when Listening */}
      {scene === "listening" && (
        <g>
          <path d="M 170 94 C 170 58, 230 58, 230 94" fill="none" stroke="#22D3EE" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="164" y="88" width="9" height="18" rx="4" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.8" />
          <rect x="227" y="88" width="9" height="18" rx="4" fill="#0F172A" stroke="#22D3EE" strokeWidth="1.8" />
          <path d="M 168 102 Q 178 114 192 110" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* Eyes */}
      {isHappy ? (
        <>
          <path d="M 186 95 Q 190 90 194 95" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M 206 95 Q 210 90 214 95" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : isWrong ? (
        <>
          <circle cx="190" cy="96" r="2.6" fill="#1E293B" />
          <circle cx="210" cy="96" r="2.6" fill="#1E293B" />
          <line x1="185" y1="89" x2="194" y2="91" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="215" y1="89" x2="206" y2="91" stroke="#475569" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="190" cy="96" r="2.8" fill="#1E293B" />
          <circle cx="210" cy="96" r="2.8" fill="#1E293B" />
        </>
      )}

      {/* Rosy Cheeks */}
      <circle cx="182" cy="103" r="3.5" fill="#FB7185" opacity="0.38" />
      <circle cx="218" cy="103" r="3.5" fill="#FB7185" opacity="0.38" />

      {/* Mouth */}
      {mood === "speaking" ? (
        <ellipse cx="200" cy="109" rx="5.5" ry="4" fill="#E11D48" />
      ) : mood === "correct" ? (
        <path d="M 192 106 Q 200 116 208 106" fill="none" stroke="#1E293B" strokeWidth="2.4" strokeLinecap="round" />
      ) : isWrong ? (
        <circle cx="200" cy="110" r="3" fill="none" stroke="#1E293B" strokeWidth="2" />
      ) : (
        <path d="M 194 108 Q 200 113 206 108" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </g>
  );
}

export const KokoroStage: React.FC<KokoroStageProps> = ({
  mood,
  scene,
  subtitleText,
  subtitleSubtext,
  activeWordIndex = -1,
  highlightLabel,
  lang = "en",
  isRealExamMode = false,
  onTapHero,
}) => {
  const { line1, line2 } = useMemo(() => splitBalancedLines(subtitleText), [subtitleText]);

  const moodMeta: Record<KokoroMood, { labelEn: string; labelVi: string; dot: string }> = {
    idle: { labelEn: "Focus Ready", labelVi: "Sẵn sàng", dot: "bg-emerald-400" },
    speaking: { labelEn: "Speaking", labelVi: "Đang đọc", dot: "bg-amber-400 animate-ping" },
    loading: { labelEn: "Analyzing", labelVi: "Đang phân tích", dot: "bg-sky-400 animate-pulse" },
    correct: { labelEn: "Target Hit!", labelVi: "Chuẩn xác!", dot: "bg-emerald-400" },
    wrong: { labelEn: "Trap Alert", labelVi: "Cẩn thận bẫy", dot: "bg-rose-400" },
  };

  const sceneLabel: Record<KokoroScene, string> = {
    listening: lang === "vi" ? "CHIẾN TRƯỜNG: LISTENING" : "SCENE: LISTENING",
    reading: lang === "vi" ? "CHIẾN TRƯỜNG: READING" : "SCENE: READING",
    writing_t1: lang === "vi" ? "CHIẾN TRƯỜNG: TASK 1" : "SCENE: WRITING T1",
    writing_t2: lang === "vi" ? "CHIẾN TRƯỜNG: TASK 2" : "SCENE: WRITING T2",
    speaking: lang === "vi" ? "CHIẾN TRƯỜNG: SPEAKING" : "SCENE: SPEAKING",
    vocab: lang === "vi" ? "CHIẾN TRƯỜNG: TỪ VỰNG" : "SCENE: VOCAB SNIPER",
  };

  return (
    <div
      className={`relative flex-1 min-h-0 flex flex-col rounded-2xl border overflow-hidden shadow-inner ${
        isRealExamMode
          ? "border-neutral-400 bg-neutral-100 text-black"
          : "border-slate-800 bg-gradient-to-b from-[#0B1220] via-[#090E1A] to-[#05080F]"
      }`}
    >
      {/* Top Status Strip */}
      <div className="shrink-0 px-3 pt-2 flex items-center justify-between gap-2 z-10">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-900/90 border border-slate-700/80 text-[11px] font-mono font-bold text-cyan-300 tracking-wide">
          <span className={`w-2 h-2 rounded-full ${moodMeta[mood].dot}`} />
          <span>{lang === "vi" ? moodMeta[mood].labelVi : moodMeta[mood].labelEn}</span>
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-900/80 border border-slate-800 text-[11px] font-mono font-semibold text-slate-300">
          {sceneLabel[scene]}
        </span>
      </div>

      {/* Centered SVG Stage with preserveAspectRatio="xMidYMid meet" */}
      <div
        onClick={onTapHero}
        data-guide="Click Kokoro to replay the active English coach cue with word-by-word karaoke highlighting."
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onTapHero?.();
          }
        }}
        className="flex-1 min-h-0 w-full flex items-center justify-center px-2 cursor-pointer focus:outline-none"
      >
        <svg
          viewBox="0 0 400 265"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full max-h-full select-none"
          aria-label="Kokoro live IELTS tutor stage"
        >
          <defs>
            <linearGradient id="kokoroSpotlight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
            </linearGradient>
          </defs>
          {renderSceneBackdrop(scene, highlightLabel)}
          {drawHero(mood, scene)}
          {renderMoodOverlay(mood)}
        </svg>
      </div>

      {/* Balanced 2-Line Karaoke Subtitle Bar */}
      <div className="shrink-0 mx-3 mb-2.5 rounded-xl border border-slate-800/90 bg-slate-950/90 px-3 py-2 text-center space-y-1">
        <div className="min-h-[40px] flex flex-col items-center justify-center gap-0.5 leading-snug">
          {[line1, line2].map((lineWords, lineIdx) => {
            if (lineWords.length === 0) return null;
            const offset = lineIdx === 0 ? 0 : line1.length;
            return (
              <div key={lineIdx} className="flex flex-wrap items-center justify-center gap-x-1.5">
                {lineWords.map((word, wIdx) => {
                  const globalIdx = offset + wIdx;
                  const isActive = activeWordIndex === globalIdx;
                  const isSpokenPast = activeWordIndex > globalIdx && activeWordIndex >= 0;
                  return (
                    <span
                      key={`${globalIdx}-${word}`}
                      className={`text-sm font-bold transition-all duration-150 ${
                        isActive
                          ? "text-amber-300 scale-105 drop-shadow-[0_0_8px_rgba(252,211,77,0.65)]"
                          : isSpokenPast
                          ? "text-emerald-300"
                          : "text-slate-100"
                      }`}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
        {subtitleSubtext && (
          <p className="text-xs font-medium text-cyan-200/85 truncate">
            {sanitizeSpokenText(subtitleSubtext)}
          </p>
        )}
      </div>
    </div>
  );
};

export default KokoroStage;
