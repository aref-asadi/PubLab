---
name: persian-book-reels
description: Convert one or more translated Persian Markdown book chapters in PubLab (workspace/<book>/chapters/) into a 100% code-driven Remotion Motion Graphics 9:16 Instagram Reel JSON with viral word-by-word captions and zero manual image downloads.
---

# Persian Book Reels Skill (PubLab Motion-Graphics First)

Use this skill whenever asked to turn one or more chapters from `workspace/<book-slug>/chapters/` into Instagram Reels inside `PubLab`.

## Step 1: Read Source Inputs
Always read from `workspace/<book-slug>/`:
1. `00-meta.md` (title, author, metadata)
2. `glossary.md` (if present — mandatory canonical Persian terminology)
3. The selected chapter file(s) under `chapters/`

## Step 2: Motion-Graphics First Visual Direction (NO AI Image Slop!)
- **NEVER generate raster AI images in chat** and never ask the user to manually download/save PNGs into `media/`.
- Instead, design every single slide (`hook`, each `scene`, and `outro`) using the 6 built-in programmatic Remotion motion-graphics modules inside `visual` (see `docs/REEL_SCHEMA.md`):
  1. `kinetic-stat` — Big animated metric/symbol inside a drawing progress ring (`metric`, `label`, `badge`). Great for Hooks or key numbers/formulas (`0 → 1`, `۹۵٪`, `۱ به N`).
  2. `versus-split` — Animated two-card comparison (`rightTitle`, `rightSubtitle`, `leftTitle`, `leftSubtitle`). Great for myths vs. reality or contrasting concepts.
  3. `concept-diagram` — 2 to 4 sequential animated flow nodes (`items: [...]`). Great for cause-and-effect chains or mental models.
  4. `quote-spotlight` — Dramatic editorial quote marks + laser accent beam + author pill (`attribution`). Use for `type: "quote"` scenes.
  5. `key-points` — 2 to 4 staggered animated insight cards (`items: [...]`). Great for frameworks, takeaways, or Outros.
  6. `kinetic-headline` — Bold emblem + sweeping accent bar (`metric`, `label`).
- **Vary the `visual.type` across consecutive scenes** so the reel feels like a rich, dynamic After Effects / Vox-style motion-graphics video.
- Pick a cohesive, high-contrast dark editorial `theme` (`background`, `surface`, `accent`, `secondaryAccent`, `text`, `muted`) tailored to the book's mood.

## Step 3: Editorial & Honest Audio Rules
1. **Glossary Fidelity:** Strictly use the exact Persian equivalents from `glossary.md`.
2. **3-Second Hook (قلاب):** Never open with «در این فصل نویسنده می‌گوید...». Start with a sharp paradox, contrarian question, or vivid tension (max 10 words).
3. **Viral Word-by-Word Caption Narration:** Write natural, punchy spoken Persian in `narration` for EVERY slide (14–28 words per slide) so `<ViralCaptions />` displays brisk 3–4 word chunks with animated highlight.
4. **Honest Audio Delivery (NO Fake Voice Claims):** Never claim you sent a downloadable voiceover/audio file in chat if the chat UI cannot actually provide a downloadable audio attachment. Simply output the clean, ready-to-read Persian script at the end of your reply.
5. **Persian Half-Space Discipline:** Use proper ZWNJ (نیم‌فاصله) everywhere (e.g., «می‌سازند»، «کتاب‌ها»).

## Step 4: Output & Git Protocol
1. Save ONE clean JSON file to `workspace/<book-slug>/content/<output-slug>.json` strictly following `docs/REEL_SCHEMA.md`.
2. Commit on a branch in fork `contrarianist/PubLab`, merge into `contrarianist/PubLab:main`, and open a Pull Request to `aref-asadi/PubLab:main`.
3. Deliver:
   - The PR link
   - Clean, ready-to-read Persian voiceover script (optional for user recording/TTS)
   - The single 2-line render command:
     ```bash
     git pull
     cd reels-engine && npm run render -- ../workspace/<book-slug>/content/<output-slug>.json
     ```
