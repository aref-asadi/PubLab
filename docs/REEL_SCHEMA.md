# Reel JSON Schema (`docs/REEL_SCHEMA.md`)

Every chapter reel lives inside the book's workspace folder as a **single self-contained JSON file**:
`workspace/<book-slug>/content/<reel-slug>.json`

Optional local media files (user's self-recorded voice `<reel-slug>.mp3/.wav/.m4a`, editable subtitles `<reel-slug>.srt`, background music, or optional clips) live in:
`workspace/<book-slug>/content/media/`

## Top-Level Fields

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique slug (e.g. `zero-to-one-ch01`). |
| `book` | `object` | Yes | `{ title, author, chapterLabel, chapterTitle }` in Persian. |
| `theme` | `object` | Yes | `{ background, surface, accent, secondaryAccent?, text, muted }` hex colors (colorful dark editorial palette — NOT stark monochrome B&W). |
| `fps` | `number` | Yes | Must be `30`. |
| `audio` | `string` | No | Optional voiceover filename inside `content/media/` (auto-detected if named `<reel-slug>.mp3/.wav/.m4a` or `voice.mp3`). |
| `music` | `string` | No | Optional background music filename inside `content/media/`. |
| `musicVolume` | `number` | No | Background music volume `0.0`–`1.0` (default `0.14`). |
| `captionStyle` | `object` | No | `{ wordsPerLine?: number, highlightBg?: string, highlightText?: string }`. |
| `hook` | `object` | Yes | `{ headline, subheadline?, durationSec, visual, narration }`. |
| `scenes` | `array` | Yes | 3 to 7 scenes: `{ type, tag?, title, body, highlight?, durationSec, visual, narration }`. `type` is `"insight"` or `"quote"`. |
| `outro` | `object` | Yes | `{ headline, cta, durationSec, visual, narration }`. |
| `narration` | `string` | Yes | Full combined conversational Persian script (ready to read aloud). |
| `caption` | `string` | Yes | Instagram post caption + relevant Persian hashtags. |

## Programmatic Editorial Motion Graphics (`visual` Object Per Slide)

Every slide defines a `visual` object rendered cleanly on an open colorful editorial canvas (zero clunky dashboard boxes):

| `visual.type` | Fields | Best Used For |
| :--- | :--- | :--- |
| `"dot-matrix"` | `metric?`, `totalDots?`, `highlightDots?`, `secondaryDots?`, `label?` | Colorful animated dot-grid data storytelling (ratios, rarity, 0→1 vs 1→N) |
| `"grid-multiply"` | `totalDots?`, `highlightDots?`, `label?` | Animated glowing 10×10 square grid multiplication |
| `"kinetic-stat"` | `metric`, `label?`, `badge?` | Big animated metric inside a minimal drawing ring |
| `"versus-split"` | `rightTitle`, `rightSubtitle?`, `leftTitle`, `leftSubtitle?` | Clean floating two-way contrast (no nested boxes) |
| `"concept-diagram"` | `items` (2–4 short strings) | Glowing connected step/flow pills |
| `"quote-spotlight"` | `attribution?` | Minimalist editorial quote marks + accent rule |
| `"key-points"` | `items` (2–4 short strings) | Floating kinetic points with glowing dots |
| `"kinetic-headline"` | `metric?`, `label?` | Bold luminous emblem + gradient underline |
