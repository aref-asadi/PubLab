# Official & Verified Skills Manifest (`PubLab`)

To completely eliminate malware and supply-chain risks (given recent third-party skill security incidents), agents and contributors MUST ONLY use official first-party skills and verified packages listed here.

## 1. Remotion Official Agent Skills (First-Party)
- **Repository:** `https://github.com/remotion-dev/skills`
- **Publisher:** Remotion (`remotion-dev`)
- **Install command (for CLI / Cloud agents):**
  ```bash
  npx skills add remotion-dev/skills
  ```
- **Purpose:** Official best practices for Remotion motion graphics, animations, timing, fonts, and `@remotion/captions`.

## 2. Internal Pure-Markdown Skill (First-Party)
- **Path:** `.agents/skills/persian-book-reels/SKILL.md`
- **Risk level:** Zero (pure Markdown editorial/schema rules — zero executable code).

## 3. Verified Packages Used by `reels-engine/`
- `remotion` & `@remotion/cli` — Official programmatic video & motion-graphics engine.
- `@fontsource/vazirmatn` — Official self-hosted offline Persian font (zero runtime external network requests).
- `edge-tts` (Python PyPI official package, zero API key) — Optional free local/cloud Persian neural TTS (`fa-IR-FaridNeural` / `fa-IR-DilaraNeural`) with automatic `.vtt` word-level timestamps for `<ViralCaptions />`.

## Strictly Prohibited
- **NO** unverified third-party/community skills from random marketplaces or unknown GitHub forks.
- **NO** opaque remote shell scripts (`curl ... | sh` or `wget ... | bash`).
- **NO** paid external API keys required in repository scripts.
