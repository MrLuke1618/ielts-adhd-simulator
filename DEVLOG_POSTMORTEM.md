# DEVLOG POSTMORTEM — IELTS SNIPER SIMULATOR

## `[ERR-01] Long-Scroll Multi-Screen Lobby Clutter`
- **Visual Symptom / What Broke:** The previous 4,300-line `App.tsx` stacked all quests, filters, audio controls, and question lists vertically, causing heavy page scrolling and visual overload for ADHD learners.
- **Why It Happened:** Early prototype accumulated cards and sections in a single scrolling document instead of a fixed-viewport 16:9 HUD.
- **Human Architectural Fix:** Rebuilt `src/App.tsx` as a `h-screen w-screen overflow-hidden` 16:9 zero-scrollbar HUD (`40fr` Kokoro live stage / `60fr` Bento Box + Carousel) with chunked passage pagination, 1-question-at-a-time targeting, and a fixed Below-Menu On-Hover Guide Zone.
- **Devlog Video Hook / B-Roll Note:** Split-screen comparison of the old scrolling wall-of-cards vs. the clean 16:9 Kokoro Game-HUD with live karaoke subtitles.
