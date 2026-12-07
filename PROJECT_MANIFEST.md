# PROJECT MANIFEST — IELTS SNIPER SIMULATOR (2027 HUD)

## Live File Tree & Module Responsibilities
- `src/App.tsx` — 16:9 zero-scrollbar Game-HUD (`40fr/60fr` split, Bento + Carousel, Focus Pomodoro timer, XP/Combo/Ammo, Reading/Listening/Mock/Uplink/Vocab/Mentor/Warmup modes, On-Hover Guide Zone, `[F10]` portfolio exit).
- `src/components/KokoroStage.tsx` — Context-aware Kokoro stick-figure SVG renderer (`drawHero`, `renderMoodOverlay`, `speakBalancedText`) with 6 IELTS Sniper scenes (`listening`, `reading`, `writing_t1`, `writing_t2`, `speaking`, `vocab`) and 2-line karaoke subtitles.
- `src/questsData.ts` — 20 Cambridge IELTS Reading & Listening quests + `sniperDictionary`.
- `src/components/FocusAudio.tsx` — Web Audio API 40Hz Binaural / Brown Noise / Lo-Fi focus audio engine.
- `src/components/ResetMode.tsx` — 4-4-4 Breathing Oxygen Reset modal.
- `src/components/SniperSearch.tsx` — Academic vocabulary lookup & Vietnamese translation card.
- `src/components/SniperChatbot.tsx` — AI IELTS Mentor chat interface.
- `src/components/SniperWarmupGame.tsx` — Dopamine synonym reflex warmup mini-game.
- `server.ts` — Express + Gemini AI backend (`/api/generate-questions`, `/api/lookup-word`, `/api/chatbot`, `/api/feedback`, `/api/config-status`).

## Asset vs. Procedural Rendering Matrix
| Entity | Pipeline | Notes |
| --- | --- | --- |
| Kokoro Tutor | Procedural SVG (`KokoroStage.tsx`) | `drawHero` with full hair crown, side-locks, headset, `preserveAspectRatio="xMidYMid meet"` |
| Scene Backdrops | Procedural SVG (`renderSceneBackdrop`) | 6 IELTS Sniper scenes (`listening`, `reading`, `writing_t1`, `writing_t2`, `speaking`, `vocab`) |
| UI Icons | `lucide-react` | Vector icon system |

## Open Bugs & Softlock Tracker
- None open.

## Build History
- **2026-12-07:** Upgraded to 2027 Ecosystem Game-HUD standard with `KokoroStage.tsx`, 16:9 zero-scrollbar `40fr/60fr` layout, Bento + Carousel navigation, and Below-Menu On-Hover Guide Zone.
