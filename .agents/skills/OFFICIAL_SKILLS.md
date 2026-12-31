# Official & Verified Skills Manifest (`PubLab`)

To prevent malware or supply-chain risks, ONLY use official first-party skills and packages listed here.

## 1. Remotion Official Agent Skills (First-Party)
- **Repository:** `https://github.com/remotion-dev/skills`
- **Publisher:** Remotion (`remotion-dev`)
- **Install command (optional for CLI agents):**
  ```bash
  npx skills add remotion-dev/skills
  ```

## 2. Internal Pure-Markdown Skill (First-Party)
- **Path:** `.agents/skills/persian-book-reels/SKILL.md`
- **Risk level:** Zero (pure Markdown instructions, zero executable code).

## 3. Official Packages Used by `reels-engine/`
- `remotion` & `@remotion/cli` — Official programmatic video rendering engine.
- `@fontsource/vazirmatn` — Official self-hosted offline Persian font (zero runtime network dependency).
- `@remotion/captions` (optional) — Official word-level caption utilities.

## Prohibited
- Do NOT install unverified third-party FFmpeg/Whisper skills from community marketplaces.
- Do NOT use `edge-tts` or paid external API wrappers; rely on native platform models (Gemini / GPT) and local Remotion assembly.
