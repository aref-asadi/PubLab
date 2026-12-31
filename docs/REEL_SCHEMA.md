# Reel JSON Schema (`docs/REEL_SCHEMA.md`)

Every chapter reel lives inside the book's workspace folder as a **single self-contained JSON file**:
`workspace/<book-slug>/content/<reel-slug>.json`

Optional local media files (e.g. voiceover `.mp3`, `.vtt`/`.srt` subtitles, background music, or optional Veo/Sora `.mp4` clips) live in:
`workspace/<book-slug>/content/media/`

## Top-Level Fields

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique slug (e.g. `zero-to-one-ch01`). |
| `book` | `object` | Yes | `{ title, author, chapterLabel, chapterTitle }` in Persian. |
| `theme` | `object` | Yes | `{ background, surface, accent, secondaryAccent?, text, muted }` hex colors. |
| `fps` | `number` | Yes | Must be `30`. |
| `audio` | `string` | No | Optional full-reel voiceover filename inside `content/media/`. |
| `music` | `string` | No | Optional background music filename inside `content/media/`. |
| `musicVolume` | `number` | No | Background music volume `0.0`–`1.0` (default `0.14`). |
| `captionStyle` | `object` | No | `{ wordsPerLine?: number, highlightBg?: string, highlightText?: string }`. |
| `hook` | `object` | Yes | `{ headline, subheadline?, durationSec, visual, narration }`. |
| `scenes` | `array` | Yes | 3 to 7 scenes: `{ type, tag?, title, body, highlight?, durationSec, visual, narration }`. `type` is `"insight"` or `"quote"`. |
| `outro` | `object` | Yes | `{ headline, cta, durationSec, visual, narration }`. |
| `narration` | `string` | Yes | Full combined Persian voiceover script. |
| `caption` | `string` | Yes | Instagram post caption + relevant Persian hashtags. |

## Programmatic Motion Graphics (`visual` Object Per Slide)

Every slide (`hook`, each `scene`, and `outro`) should define a `visual` object so `reels-engine/` renders rich animated motion graphics directly from JSON with **zero external images**:

| `visual.type` | Fields | Best Used For |
| :--- | :--- | :--- |
| `"kinetic-stat"` | `metric`, `label?`, `badge?` | Big animated number/symbol inside a drawing ring (`0 → 1`, `۹۵٪`) |
| `"versus-split"` | `rightTitle`, `rightSubtitle?`, `leftTitle`, `leftSubtitle?` | Contrasting two opposing ideas (truth vs. myth) |
| `"concept-diagram"` | `items` (2–4 short strings) | Sequential animated cause-and-effect or step flow |
| `"quote-spotlight"` | `attribution?` | Book quotes with animated quote marks & laser accent beam |
| `"key-points"` | `items` (2–4 short strings) | Staggered animated bullet cards / frameworks / Outros |
| `"kinetic-headline"` | `metric?`, `label?` | Bold animated emblem + sweeping accent underline |
