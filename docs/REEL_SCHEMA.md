# Reel JSON Schema (`docs/REEL_SCHEMA.md`)

Every chapter reel lives inside the book's workspace folder:
`workspace/<book-slug>/content/<reel-slug>.json`

All local media assets (images, Veo/Sora video clips, voiceover audio, optional `.vtt`/`.srt` subtitles, optional background music) live in:
`workspace/<book-slug>/content/media/`

## Schema Specification

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique slug (e.g. `zero-to-one-ch01`). |
| `book` | `object` | Yes | `{ title, author, chapterLabel, chapterTitle }` in Persian. |
| `theme` | `object` | Yes | `{ background, surface, accent, text, muted }` hex colors. |
| `fps` | `number` | Yes | Must be `30`. |
| `audio` | `string` | No | Optional full-reel voiceover filename inside `content/media/` (e.g. `ch01-voice.mp3`). |
| `music` | `string` | No | Optional background music filename inside `content/media/` (e.g. `ambient.mp3`). |
| `musicVolume` | `number` | No | Background music volume `0.0`–`1.0` (default `0.12`). |
| `captionStyle` | `object` | No | `{ wordsPerLine?: number, highlightBg?: string, highlightText?: string }`. |
| `hook` | `object` | Yes | `{ headline, subheadline?, durationSec, narration, media?, mediaType?, mediaPrompt?, audio? }`. |
| `scenes` | `array` | Yes | 3 to 7 scenes: `{ type, tag?, title, body, highlight?, durationSec, narration, media?, mediaType?, mediaPrompt?, audio? }`. `type` is `"insight"` or `"quote"`. |
| `outro` | `object` | Yes | `{ headline, cta, durationSec, narration, media?, mediaType?, mediaPrompt?, audio? }`. |
| `narration` | `string` | Yes | Full combined Persian voiceover script. |
| `caption` | `string` | Yes | Instagram post caption + relevant Persian hashtags. |

## Media Fields Per Slide
- `media`: filename inside `workspace/<book-slug>/content/media/` (e.g. `"ch01-hook.png"`, `"ch01-scene-01.mp4"`, or `"ch01-hook.svg"`).
- `mediaType`: `"image"` (renders with Ken Burns motion) or `"video"` (renders Veo/Sora clip via Remotion `<OffthreadVideo>`). If omitted, inferred automatically from file extension (`.mp4`/`.webm`/`.mov` → `"video"`).
- `mediaPrompt`: English visual prompt for native Gemini (Nano Banana / Veo) or GPT (Image / Sora).
- `audio`: optional per-slide voiceover filename inside `content/media/` (e.g. `"ch01-hook.mp3"`). If a matching `.vtt` or `.srt` file exists alongside it, word timestamps are parsed automatically.
