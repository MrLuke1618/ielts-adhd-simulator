import React, { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Volume2, 
  VolumeX, 
  Headphones, 
  Radio, 
  Flame, 
  Sparkles, 
  CloudRain, 
  Waves, 
  Piano, 
  Bell, 
  Zap, 
  Disc,
  X
} from "lucide-react";

interface FocusAudioProps {
  currentWave: string;
}

export default function FocusAudio({ currentWave }: FocusAudioProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [showSoundpad, setShowSoundpad] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  
  // Audio nodes
  const binauralNodeRef = useRef<{
    oscL: OscillatorNode;
    oscR: OscillatorNode;
    gainNode: GainNode;
  } | null>(null);

  const brownNoiseNodeRef = useRef<{
    source: AudioWorkletNode | ScriptProcessorNode;
    gainNode: GainNode;
  } | null>(null);

  const lofiOscillatorRef = useRef<{
    intervalId: any;
    gainNode: GainNode;
  } | null>(null);

  // Soundpad Multi-channel states
  const [activePads, setActivePads] = useState<Record<string, boolean>>({
    rain: false,
    sea: false,
    keys: false,
    glock: false,
    hum: false,
    vinyl: false,
  });

  const padsRef = useRef<Record<string, { nodes: any[]; gainNode: GainNode } | null>>({});

  // Play text using browser synthesis - English only to train listening habits
  const speakCoach = (text: string, rate = 0.92) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // cancel previous speech
    
    // Clean text of visual markers, emojis, and brackets for a highly natural speech flow
    let cleanSpeechText = text
      .replace(/[🎨🌸🗄️🎹🎯⚖️✓✗✗✗✗✓✓✓✓⚖️👨‍🏫🇬🇧🇻🇳🌱💎🚀💪💼🧠🎯🛡️📻🔊📣⚠️❌🕊️🦁🥑🔑🌟📬🗳️📚📂🔗🏛️🎪🎰🏰🏰🏗️🏭🏙️⛲🎢🛶🚲⛵⚓🚁🚨🛥️🛤️🛫🚢🛫🛬🌍🌎🌏🗺️🏔️⛰️🌋🏝️🌊🌲🌳🌾🍓🍏🍐🍊🍋🍉🍎🍇🥥🍌🍍🍅🥔🍆🥕🌽🥒🥦🥬🧅🍉🍊🍓]/g, "")
      .replace(/\[.*?\]/g, "")
      .trim();

    if (!cleanSpeechText) return;

    // Filter out sentences that contain Vietnamese diacritic marks to speak strictly English
    const sentences = cleanSpeechText.match(/[^.!?]+[.!?]*/g) || [cleanSpeechText];
    const englishSentences = sentences.filter(sentence => {
      const hasViDiacritics = /[đàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹ]/i.test(sentence);
      return !hasViDiacritics;
    });

    let finalSpeechText = englishSentences.join(" ").trim();

    // Fallback: If filtering out Vietnamese leaves nothing, use the original clean speech but synthesise strictly in English
    if (!finalSpeechText) {
      finalSpeechText = cleanSpeechText;
    }

    const utterance = new SpeechSynthesisUtterance(finalSpeechText);
    
    // Strictly English voice engine speaking
    utterance.lang = "en-US";
    utterance.rate = rate; // Slightly relaxed rate for a clear coach persona
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    // Find a premium, pleasant native English spoken voice
    const enVoice = voices.find(v => v.lang.startsWith("en") && (v.name.includes("Google") || v.name.includes("Natural") || v.name.includes("Male") || v.name.includes("David") || v.name.includes("Samantha"))) 
      || voices.find(v => v.lang.startsWith("en"));
    if (enVoice) {
      utterance.voice = enVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  const initAudio = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
  };

  const stopAllNodes = () => {
    // Stop Binaural
    if (binauralNodeRef.current) {
      try {
        binauralNodeRef.current.oscL.stop();
        binauralNodeRef.current.oscR.stop();
      } catch (e) {}
      binauralNodeRef.current = null;
    }

    // Stop Brown Noise
    if (brownNoiseNodeRef.current) {
      try {
        brownNoiseNodeRef.current.source.disconnect();
      } catch (e) {}
      brownNoiseNodeRef.current = null;
    }

    // Stop Lofi loop
    if (lofiOscillatorRef.current) {
      clearInterval(lofiOscillatorRef.current.intervalId);
      lofiOscillatorRef.current = null;
    }
  };

  const playBinaural = (ctx: AudioContext) => {
    stopAllNodes();
    // Binaural focus beats: Left 200Hz, Right 240Hz (Creates exactly 40Hz Gamma waves for hyperfocus!)
    const splitter = ctx.createChannelMerger(2);
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume * 0.15, ctx.currentTime);

    const oscL = ctx.createOscillator();
    oscL.type = "sine";
    oscL.frequency.setValueAtTime(200, ctx.currentTime);
    const pannerL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pannerL) {
      pannerL.pan.setValueAtTime(-1, ctx.currentTime);
      oscL.connect(pannerL);
      pannerL.connect(splitter, 0, 0);
    } else {
      oscL.connect(splitter, 0, 0);
    }

    const oscR = ctx.createOscillator();
    oscR.type = "sine";
    oscR.frequency.setValueAtTime(240, ctx.currentTime);
    const pannerR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pannerR) {
      pannerR.pan.setValueAtTime(1, ctx.currentTime);
      oscR.connect(pannerR);
      pannerR.connect(splitter, 0, 1);
    } else {
      oscR.connect(splitter, 0, 1);
    }

    splitter.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscL.start();
    oscR.start();

    binauralNodeRef.current = { oscL, oscR, gainNode };
  };

  const playBrownNoise = (ctx: AudioContext) => {
    stopAllNodes();
    // Procedural Brown Noise generator using a buffer (to prevent worklet compilation traps)
    const bufferSize = ctx.sampleRate * 2; // 2 seconds
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Brownian filter
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // Gain compensation
    }

    const whiteNoiseSource = ctx.createBufferSource();
    whiteNoiseSource.buffer = noiseBuffer;
    whiteNoiseSource.loop = true;

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume * 0.12, ctx.currentTime);

    whiteNoiseSource.connect(gainNode);
    gainNode.connect(ctx.destination);
    whiteNoiseSource.start();

    brownNoiseNodeRef.current = { source: whiteNoiseSource as any, gainNode };
  };

  const playLofiProgression = (ctx: AudioContext) => {
    stopAllNodes();
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume * 0.08, ctx.currentTime);
    gainNode.connect(ctx.destination);

    // Procedural chill chords: Cmaj7, Am7, Fmaj7, G7 (gentle warm synthesizer)
    const progression = [
      [130.81, 164.81, 196.00, 246.94], // Cmaj3 (C, E, G, B)
      [110.00, 130.81, 164.81, 196.00], // Am7 (A, C, E, G)
      [87.31, 110.00, 130.81, 164.81],  // Fmaj7 (F, A, C, E)
      [98.00, 123.47, 146.83, 174.61],  // G7 (G, B, D, F)
    ];

    let chordIndex = 0;

    const playChord = () => {
      const chord = progression[chordIndex];
      const activeOscillators: OscillatorNode[] = [];

      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        // Tender attack and release envelope
        oscGain.gain.setValueAtTime(0, ctx.currentTime);
        oscGain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 1.5);
        oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 4.8);

        osc.connect(oscGain);
        oscGain.connect(gainNode);
        
        osc.start();
        osc.stop(ctx.currentTime + 5.0);
        activeOscillators.push(osc);
      });

      chordIndex = (chordIndex + 1) % progression.length;
    };

    // Instant trigger first chord
    playChord();
    const intervalId = setInterval(playChord, 5000);

    lofiOscillatorRef.current = { intervalId, gainNode };
  };

  // Soundpad dynamic toggling function
  const toggleSoundpadChannel = (padId: string) => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    const isCurrentlyActive = !!activePads[padId];
    const nextState = !isCurrentlyActive;

    // Mutate state
    setActivePads(prev => ({ ...prev, [padId]: nextState }));

    if (nextState) {
      const nodes: any[] = [];
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
      gainNode.connect(ctx.destination);

      if (padId === "rain") {
        // Procedural bandpass white noise for water sprinkles
        const bufferSize = ctx.sampleRate * 2.5;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1200, ctx.currentTime);
        filter.Q.setValueAtTime(1.0, ctx.currentTime);

        source.connect(filter);
        filter.connect(gainNode);
        source.start();
        nodes.push(source, filter);

      } else if (padId === "sea") {
        // Brownian noise modulated with slow ocean-rolling oscillator wave
        const bufferSize = ctx.sampleRate * 3.5;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        // Low frequency oscillator for wave rollings
        const lfo = ctx.createOscillator();
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(0.15, ctx.currentTime); // slow flow rate

        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.05, ctx.currentTime);

        lfo.connect(lfoGain);
        lfoGain.connect(gainNode.gain);

        source.connect(gainNode);
        lfo.start();
        source.start();
        nodes.push(source, lfo, lfoGain);

      } else if (padId === "keys") {
        // Resonant cozy Fender Rhodes slow chord progressions
        const chordChains = [
          [130.81, 164.81, 196.00, 246.94], // Cmaj7
          [110.00, 130.81, 164.81, 196.00], // Am7
          [110.00, 146.83, 174.61, 220.00], // Fmaj7
          [116.54, 146.83, 174.61, 207.65]  // Bbmaj7 (tender tension)
        ];
        let track = 0;
        const runKeys = () => {
          const base = chordChains[track % chordChains.length];
          track++;
          base.forEach((f) => {
            const osc = ctx.createOscillator();
            const oscGain = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(f, ctx.currentTime);
            
            oscGain.gain.setValueAtTime(0, ctx.currentTime);
            oscGain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 1.0);
            oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 4.5);

            osc.connect(oscGain);
            oscGain.connect(gainNode);
            osc.start();
            osc.stop(ctx.currentTime + 4.8);
          });
        };
        runKeys();
        const intervalId = setInterval(runKeys, 5000);
        nodes.push({ stop: () => clearInterval(intervalId) });

      } else if (padId === "glock") {
        // High twinkling space bell glockenspiels
        const scales = [587.33, 659.25, 783.99, 880.00, 987.77, 1174.66]; // D5, E5, G5, A5, B5, D6
        const runBells = () => {
          const freq = scales[Math.floor(Math.random() * scales.length)];
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, ctx.currentTime);

          oscGain.gain.setValueAtTime(0, ctx.currentTime);
          oscGain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + 0.08);
          oscGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.8);

          osc.connect(oscGain);
          oscGain.connect(gainNode);
          osc.start();
          osc.stop(ctx.currentTime + 3.0);
        };
        runBells();
        const intervalId = setInterval(runBells, 3200);
        nodes.push({ stop: () => clearInterval(intervalId) });

      } else if (padId === "hum") {
        // Continuous 40Hz Gamma-tuned focusing carrier binaural wave
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        const merger = ctx.createChannelMerger(2);

        oscL.type = "sine";
        oscL.frequency.setValueAtTime(150, ctx.currentTime); // L: 150Hz
        oscR.type = "sine";
        oscR.frequency.setValueAtTime(190, ctx.currentTime); // R: 190Hz (Delta 40Hz)

        oscL.connect(merger, 0, 0);
        oscR.connect(merger, 0, 1);
        merger.connect(gainNode);

        oscL.start();
        oscR.start();
        nodes.push(oscL, oscR, merger);

      } else if (padId === "vinyl") {
        // Nostalgic retro vinyl crackling static pops
        const bufferSize = ctx.sampleRate * 2.0;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.03;
          if (Math.random() > 0.9997) {
            data[i] += Math.random() > 0.5 ? 0.6 : -0.6; // crackle pop
          }
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(950, ctx.currentTime);

        source.connect(filter);
        filter.connect(gainNode);
        source.start();
        nodes.push(source, filter);
      }

      padsRef.current[padId] = { nodes, gainNode };
    } else {
      // Clean up previous channel node references carefully
      const handle = padsRef.current[padId];
      if (handle) {
        handle.nodes.forEach(node => {
          if (typeof node.stop === "function") {
            node.stop();
          } else {
            try { node.disconnect(); } catch (e) {}
          }
        });
        try { handle.gainNode.disconnect(); } catch (e) {}
        padsRef.current[padId] = null;
      }
    }
  };

  // Sync state with selected wave type
  useEffect(() => {
    if (isPlaying && audioCtxRef.current) {
      if (currentWave === "BINAURAL") {
        playBinaural(audioCtxRef.current);
      } else if (currentWave === "BROWN") {
        playBrownNoise(audioCtxRef.current);
      } else if (currentWave === "LOFI") {
        playLofiProgression(audioCtxRef.current);
      } else {
        stopAllNodes();
      }
    }
  }, [currentWave, isPlaying]);

  // Handle master volume adjustments across both presets and soundpad
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    
    if (binauralNodeRef.current) {
      binauralNodeRef.current.gainNode.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
    }
    if (brownNoiseNodeRef.current) {
      brownNoiseNodeRef.current.gainNode.gain.setValueAtTime(volume * 0.12, ctx.currentTime);
    }
    if (lofiOscillatorRef.current) {
      lofiOscillatorRef.current.gainNode.gain.setValueAtTime(volume * 0.08, ctx.currentTime);
    }

    // Apply to custom active nodes dynamically
    Object.keys(padsRef.current).forEach(key => {
      const padObj = padsRef.current[key];
      if (padObj) {
        padObj.gainNode.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
      }
    });
  }, [volume]);

  const togglePlayback = () => {
    initAudio();
    if (isPlaying) {
      stopAllNodes();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      // trigger run
      const ctx = audioCtxRef.current;
      if (ctx) {
        if (currentWave === "BINAURAL") playBinaural(ctx);
        if (currentWave === "BROWN") playBrownNoise(ctx);
        if (currentWave === "LOFI") playLofiProgression(ctx);
      }
      speakCoach("Focus audio initialized for Giang. Prepare for hyperfocus!");
    }
  };

  // Safe global voice coach triggers
  window.speakIeltsCoach = (speech: string) => {
    speakCoach(speech);
  };

  return (
    <div className="flex flex-col gap-2.5 w-full select-none">
      
      {/* Primary Wave Control Row */}
      <div className="bg-slate-900/95 border border-slate-800 p-3 rounded-xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 max-w-full shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={togglePlayback}
            className={`p-2.5 rounded-lg transition-transform active:scale-95 flex items-center justify-center ${
              isPlaying ? "bg-amber-500 text-slate-950 animate-pulse" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
            title="Bật/Tắt âm thanh sóng não"
          >
            {isPlaying ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                <Headphones size={13} className="text-amber-400" /> Web Wave Sync
              </span>
              {isPlaying && (
                <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1 border border-cyan-500/30 rounded font-mono animate-pulse">
                  ONLINE
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              {currentWave === "BINAURAL" && "40Hz Binaural Beats (ADHD Cohesion)"}
              {currentWave === "BROWN" && "Brown Noise (Weather Cancellation)"}
              {currentWave === "LOFI" && "Procedural Lo-Fi Chords"}
              {currentWave === "OFF" && "No wave selected (Silent Study)"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 ml-auto sm:ml-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-mono">Gain</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-14 sm:w-16 accent-amber-500 h-1 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          <button
            onClick={() => speakCoach("Hi Giang, I am your loyal IELTS co pilot. Keep up your amazing efforts today!")}
            className="text-slate-400 hover:text-amber-400 p-1.5 hover:bg-slate-800 rounded transition-colors"
            title="Kiểm tra giọng nói Huấn Luyện Viên"
          >
            <Radio size={15} />
          </button>

          {/* Soundpad Toggler - Highlights when active customizable loops run */}
          <button
            onClick={() => {
              setShowSoundpad(!showSoundpad);
              if (!showSoundpad) {
                speakCoach("Opening custom multi channel soundpad controller designed for tablet and mobile tactile mix!");
              }
            }}
            className={`px-2 py-1 flex items-center gap-1 font-mono text-[10px] rounded transition-all active:scale-95 cursor-pointer ${
              showSoundpad 
                ? "bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/20" 
                : "bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-cyan-300 border border-slate-700"
            }`}
            title="Mở bảng phím điều chỉnh và tự mix nhạc tập trung ADHD"
          >
            <Sparkles size={11} className={showSoundpad ? "animate-spin" : ""} />
            <span>{showSoundpad ? "ĐÓNG MIXER" : "🎛️ BÀN PHÍM TẠO NHẠC ADHD"}</span>
          </button>
        </div>
      </div>

      {/* 🎛️ ADHD Custom Touch Soundpad Matrix Panel (Responsive & Touch-Optimized for Mobile/Tablet) */}
      {showSoundpad && (
        <motion.div 
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-slate-950 border border-cyan-500/25 rounded-xl space-y-2.5 relative shadow-inner"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest block">
                🎛️ ADHD MULTI-CHANNEL SOUNDPAD COLLABORATOR (TABLET & MOBILE READY)
              </span>
            </div>
            <button 
              onClick={() => {
                // Instantly quiet down all soundpad loops
                const next = { rain: false, sea: false, keys: false, glock: false, hum: false, vinyl: false };
                setActivePads(next);
                Object.keys(padsRef.current).forEach(id => {
                  const handle = padsRef.current[id];
                  if (handle) {
                    handle.nodes.forEach(node => {
                      if (typeof node.stop === "function") node.stop();
                      else { try { node.disconnect(); } catch (e) {} }
                    });
                    try { handle.gainNode.disconnect(); } catch (e) {}
                    padsRef.current[id] = null;
                  }
                });
                speakCoach("Soundpad reset to silent.");
              }}
              className="text-[9px] font-mono text-slate-400 hover:text-cyan-400 hover:underline cursor-pointer"
            >
              [TẮT HẾT PHÍM]
            </button>
          </div>

          <p className="text-[10px] text-slate-400 leading-normal font-sans">
            Giang ơi! Con có thể tự chạm, bật tắp kết hợp nhiều kênh thanh âm tự nhiên bên dưới để <strong>tạo bệ phóng âm thanh tập trung tuyệt đối</strong> phù hợp cho cả iPad, iPhone và hệ máy Android của con nhé!
          </p>

          {/* Sound Pad Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { id: "rain", label: "Mưa Rơi", desc: "Mưa rào procedural", icon: <CloudRain size={14} />, border: "border-cyan-500/40", color: "text-cyan-400" },
              { id: "sea", label: "Sóng Biển", desc: "Sóng điều tần LFO", icon: <Waves size={14} />, border: "border-cyan-500/40", color: "text-cyan-400" },
              { id: "keys", label: "Fender Keys", desc: "Hợp âm Rhodes ấm", icon: <Piano size={14} />, border: "border-amber-500/40", color: "text-amber-400" },
              { id: "glock", label: "Twinkle Bell", desc: "Chuông sao lấp lánh", icon: <Bell size={14} />, border: "border-amber-500/40", color: "text-amber-400" },
              { id: "hum", label: "Binaural 40Hz", desc: "Sóng liên kết Gamma", icon: <Zap size={14} />, border: "border-cyan-500/40", color: "text-cyan-400" },
              { id: "vinyl", label: "Vinyl Static", desc: "Đĩa than hoài niệm", icon: <Disc size={14} />, border: "border-slate-500/30", color: "text-slate-300" },
            ].map((pad) => {
              const isActive = activePads[pad.id];
              return (
                <button
                  key={pad.id}
                  onClick={() => toggleSoundpadChannel(pad.id)}
                  className={`relative p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all select-none cursor-pointer active:scale-95 duration-200 min-h-[64px] ${
                    isActive 
                      ? `bg-slate-900 ${pad.border} ${pad.color} shadow-lg shadow-cyan-950/10 scale-[1.02] scale-pulse` 
                      : "bg-slate-950/50 hover:bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {/* Glowing active notch */}
                  {isActive && (
                    <span className="absolute top-2 right-2 flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-400"></span>
                    </span>
                  )}

                  <div className="flex items-center gap-1">
                    {pad.icon}
                    <span className="text-[12px] font-sans font-bold leading-none">{pad.label}</span>
                  </div>
                  <span className="text-[9px] font-mono opacity-80 leading-none">{pad.desc}</span>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}

// Global declaration to hook speech synthesis on component actions
declare global {
  interface Window {
    speakIeltsCoach: (speech: string) => void;
  }
}
