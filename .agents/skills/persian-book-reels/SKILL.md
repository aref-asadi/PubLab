---
name: persian-book-reels
description: Convert one or more translated Persian Markdown book chapters in PubLab (workspace/<book>/chapters/) into a high-craft Remotion Motion Graphics 9:16 Instagram Reel with synced Persian voiceover and viral word-by-word captions, using only official skills and zero external paid APIs.
---

# Persian Book Reels Skill (PubLab — Secure, Motion-Graphics First)

Use this skill whenever asked to turn one or more chapters from `workspace/<book-slug>/chapters/` into Instagram Reels inside `PubLab`.

## Step 1: Security & Source Inputs
1. Follow `.agents/skills/OFFICIAL_SKILLS.md` strictly (ONLY official `remotion-dev/skills` and verified packages; zero third-party community skills).
2. Read from `workspace/<book-slug>/`:
   - `00-meta.md` (title, author, metadata)
   - `glossary.md` (if present — mandatory canonical Persian terminology)
   - The selected chapter file(s) under `chapters/`

## Step 2: Motion-Graphics First Visual Direction (NO AI Image Slop!)
- **NEVER generate generic raster AI images in chat** and never ask the user to manually download/save images.
- Design every single slide (`hook`, each `scene`, and `outro`) using the 6 built-in programmatic Remotion motion-graphics modules inside `visual` (see `docs/REEL_SCHEMA.md`):
  1. `kinetic-stat` — Big animated metric/symbol inside a drawing progress ring (`metric`, `label`, `badge`).
  2. `versus-split` — Animated two-card comparison (`rightTitle`, `rightSubtitle`, `leftTitle`, `leftSubtitle`).
  3. `concept-diagram` — 2 to 4 sequential animated flow nodes (`items: [...]`).
  4. `quote-spotlight` — Editorial quote marks + laser accent beam + author pill (`attribution`).
  5. `key-points` — 2 to 4 staggered animated insight cards (`items: [...]`).
  6. `kinetic-headline` — Bold emblem + sweeping accent bar (`metric`, `label`).
- Vary `visual.type` across consecutive scenes so the reel feels dynamic, crisp, and studio-grade.
- Pick a cohesive, high-contrast dark editorial `theme` (`background`, `surface`, `accent`, `secondaryAccent`, `text`, `muted`).

## Step 3: Editorial, Voiceover & Viral Captions Rules
1. **Glossary Fidelity:** Strictly use the exact Persian equivalents from `glossary.md`.
2. **3-Second Hook (قلاب):** Never open with «در این فصل نویسنده می‌گوید...». Start with a sharp paradox, contrarian question, or vivid tension (max 10 words).
3. **Natural Spoken Narration:** Write crisp, spoken Persian in `narration` for EVERY slide (14–28 words per slide) and set `voice` (`"fa-IR-FaridNeural"` or `"fa-IR-DilaraNeural"`). `render-reel.mjs` automatically synthesizes voiceover, syncs slide durations, and drives `<ViralCaptions />` word-by-word highlight.
4. **Persian Half-Space Discipline:** Use proper ZWNJ (نیم‌فاصله) everywhere (e.g., «می‌سازند»، «کتاب‌ها»).

## Step 4: Mode-Specific Delivery
- **If you are Gemini Chat + GitHub MCP (No Terminal):**
  - Save ONLY the clean JSON to `workspace/<book-slug>/content/<output-slug>.json`.
  - Commit on a branch in `contrarianist/PubLab`, merge to `contrarianist/PubLab:main`, open PR to `aref-asadi/PubLab:main`.
  - Never claim you sent a downloadable audio file in chat. Deliver the PR link + the 2-line local render command (`git pull` & `cd reels-engine && npm run render -- ../workspace/<book-slug>/content/<output-slug>.json`).
- **If you are Gemini Task or ChatGPT Codex (Cloud Terminal + Network):**
  - Use official skills (`remotion-dev/skills`) and native platform capabilities to craft a top-tier reel.
  - Install dependencies in `reels-engine/` (`npm install` + `pip install edge-tts` if missing), run `npm run render -- ../workspace/<book-slug>/content/<output-slug>.json`, verify the output `.mp4` (with Persian voiceover + viral captions + motion graphics).
  - Commit ONLY the JSON (never binary `.mp4` or audio cache) to `contrarianist/PubLab`, merge to fork `main`, open PR to `aref-asadi/PubLab:main`, and **deliver the downloadable `.mp4` file directly to the user** alongside the PR link.
