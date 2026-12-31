---
name: persian-book-reels
description: Convert one or more translated Persian Markdown book chapters in PubLab (workspace/<book>/chapters/) into a viral 9:16 Instagram Reel scenario (JSON + model-native image/video/audio prompts + optional editorial SVGs) with zero external APIs.
---

# Persian Book Reels Skill (PubLab Unified, Model-Native)

Use this skill whenever asked to turn one or more chapters from `workspace/<book-slug>/chapters/` into Instagram Reels inside `PubLab`.

## Step 1: Read Source Inputs
Always read from `workspace/<book-slug>/`:
1. `00-meta.md` (title, author, metadata)
2. `glossary.md` (if present — mandatory canonical Persian terminology)
3. The selected chapter file(s) under `chapters/`

## Step 2: Editorial & Pacing Rules
1. **Glossary Fidelity:** Strictly use the exact Persian equivalents from `glossary.md`.
2. **3-Second Hook (قلاب):** Never open with «در این فصل نویسنده می‌گوید...». Start with a contrarian question, paradox, or vivid tension directly from the chapter (max 10 words).
3. **Viral Word-by-Word Caption Friendly Narration:** Write natural, punchy spoken Persian in `narration` for EVERY slide (`hook`, each `scene`, `outro`). Keep each slide's narration 14–28 words so `<ViralCaptions />` displays brisk, high-retention 3–4 word chunks with animated highlight.
4. **Concise On-Screen Titles:** Because `<ViralCaptions />` carries the spoken script at the bottom, keep slide `title` short (5–9 words) so the background image or video clip shines.
5. **Persian Half-Space Discipline:** Use proper ZWNJ (نیم‌فاصله) everywhere (e.g., «می‌سازند»، «کتاب‌ها»).

## Step 3: Model-Native Visuals & Audio (No External APIs, No edge-tts)
For every slide (`hook`, each `scene`, `outro`), provide:
- `media`: relative filename inside `workspace/<book-slug>/content/media/` (e.g. `ch01-hook.png`, `ch01-scene-01.mp4`, or `ch01-hook.svg`).
- `mediaType`: `"image"` or `"video"`.
- `mediaPrompt`: detailed English visual prompt optimized for **Gemini Nano Banana / Veo** or **GPT Image / Sora** (consistent art direction across all scenes, 9:16 vertical, dramatic lighting, NO embedded text).
- If you have a built-in image/video tool in chat, generate the visuals directly for the user with the exact filenames listed in JSON.
- If you are working in text/MCP-only mode, you may also commit clean `1080x1920` editorial SVG placeholders in `workspace/<book-slug>/content/media/` so the user can test-render immediately and swap in raster/Veo files later.

## Step 4: Output & Git Protocol
1. Save JSON to `workspace/<book-slug>/content/<output-slug>.json` strictly following `docs/REEL_SCHEMA.md`.
2. Commit on a branch in fork `contrarianist/PubLab`, merge into `contrarianist/PubLab:main`, and open a Pull Request to `aref-asadi/PubLab:main`.
3. Provide the user with:
   - The PR link
   - Ready-to-use voiceover script & media checklist (exact filenames for `workspace/<book-slug>/content/media/`)
   - The single render command:
     ```bash
     git pull
     cd reels-engine && npm run render -- ../workspace/<book-slug>/content/<output-slug>.json
     ```
