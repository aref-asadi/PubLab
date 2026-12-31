---
name: persian-book-reels
description: Convert one or more translated Persian Markdown book chapters in PubLab (workspace/<book>/chapters/) into a high-craft 9:16 Persian Motion Graphics Instagram Reel with natural narration and viral word-by-word highlighted captions, using only official skills and zero paid external APIs.
---

# Persian Book Reels Skill (PubLab — Secure, Motion-Graphics First)

Use this skill whenever asked to turn one or more chapters from `workspace/<book-slug>/chapters/` into Instagram Reels inside `PubLab`.

## Step 1: Security & Source Inputs
1. Follow `.agents/skills/OFFICIAL_SKILLS.md` strictly (ONLY official first-party skills and trusted packages; zero unverified third-party community skills).
2. Read from `workspace/<book-slug>/`:
   - `00-meta.md` (title, author, metadata)
   - `glossary.md` (if present — mandatory canonical Persian terminology)
   - The selected chapter file(s) under `chapters/`

## Step 2: Editorial & Visual Craft Rules
1. **Glossary Fidelity:** Strictly use the exact Persian equivalents from `glossary.md`.
2. **3-Second Hook (قلاب):** Never open with «در این فصل نویسنده می‌گوید...». Start with a sharp paradox, contrarian question, or vivid tension (max 10 words).
3. **Motion-Graphics First (NO AI Image Slop):** Focus on clean editorial motion graphics, kinetic Persian typography, animated comparisons, diagrams, quote spotlights, and smooth transitions — NOT generic AI-generated raster images.
4. **Spoken Persian Narration & Viral Captions:** Write natural, punchy spoken Persian in `narration` (14–28 words per slide) with proper Persian half-spaces (نیم‌فاصله) everywhere, designed for animated word-by-word highlighted Instagram captions inside safe zones.

## Step 3: Execution Modes (Local vs. Cloud)
- **Local Render Modes (Modes 1, 2 & 4 — Gemini Chat + GitHub MCP):**
  - Follow `docs/REEL_SCHEMA.md` and populate the built-in `reels-engine` `visual` modules.
  - Never generate AI images in chat and never claim you sent a downloadable audio file in chat.
  - Save ONLY the clean JSON to `workspace/<book-slug>/content/<output-slug>.json`, commit on a branch in `contrarianist/PubLab`, merge to fork `main`, open PR to `aref-asadi/PubLab:main`, and deliver the PR link + local render commands.
- **Cloud Autonomous Render Modes (Modes 3 & 5 — Gemini Task & ChatGPT / Codex):**
  - Use your **own best native capabilities/models** and official verified skills to design, narrate (or preserve attached NotebookLM voice in Mode 5), subtitle (viral word-by-word Persian highlight), append the PubLab brand outro, and render the final 9:16 `.mp4` directly in your cloud environment — do NOT require any local work from the user.
  - **Do NOT commit, push, or open a PR to GitHub** (read-only reference from the repo). Deliver the final downloadable `.mp4` and Instagram caption directly to the user.
