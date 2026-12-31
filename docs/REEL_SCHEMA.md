# PubLab Book Reel Schema (`docs/REEL_SCHEMA.md`)

Every chapter reel lives inside the book's workspace folder as a **single self-contained JSON file**:
`workspace/<book-slug>/content/<reel-slug>.json`

Optional local media files (user's self-recorded or NotebookLM voice `<reel-slug>.mp3/.wav/.m4a`, editable subtitles `<reel-slug>.srt`, background music, or optional clips) live in:
`workspace/<book-slug>/content/media/`

## Top-Level Fields

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | Unique slug (e.g. `zero-to-one-three-secrets`). |
| `book` | `object` | Yes | `{ title, author, chapterLabel, chapterTitle }` in Persian. |
| `theme` | `object` | Yes | `{ background, surface, accent, secondaryAccent?, text, muted }` hex colors (colorful dark editorial palette — brand default accent `#00C882`). |
| `fps` | `number` | Yes | Must be `30`. |
| `audio` | `string` | No | Optional voiceover filename inside `content/media/` (auto-detected if named `<reel-slug>.mp3/.wav/.m4a` or `voice.mp3`). |
| `music` | `string` | No | Optional background music filename inside `content/media/` (omit for NotebookLM voices that already include music). |
| `musicVolume` | `number` | No | Background music volume `0.0`–`1.0` (default `0.14`). |
| `captionStyle` | `object` | No | `{ wordsPerLine?: number, highlightBg?: string, highlightText?: string }`. |
| `brandOutro` | `object` | No | Optional override for the automatic 3.4s PubLab animated logo + contact end-card (`{ enabled?, durationSec?, website?, handle?, tagline? }`). |
| `hook` | `object` | Yes | `{ headline, subheadline?, durationSec, visual, narration }`. |
| `scenes` | `array` | Yes | 3 to 7 scenes: `{ type, tag?, title, body, highlight?, durationSec, visual, narration }`. `type` is `"insight"` or `"quote"`. |
| `outro` | `object` | Yes | `{ headline, cta, durationSec, visual, narration }`. |
| `narration` | `string` | Yes | Full combined conversational Persian script. |
| `caption` | `string` | Yes | Instagram post caption + website (`https://publab.startuplab.site`), handle (`@publab_publication`), and relevant Persian hashtags. |

## Visual-First Motion Graphics (`visual` Object Per Slide)

Prefer **visual-first vector & diagram modules** (the first 8 below) over text-heavy lists whenever captions are enabled, so the screen illustrates ideas visually rather than repeating the subtitles:

| `visual.type` | Fields | Best Used For |
| :--- | :--- | :--- |
| `"axis-progress"` | `xLabel?`, `yLabel?` | Animated X/Y coordinate chart (e.g. horizontal 1→n blocks vs. vertical 0→1 arrow) |
| `"contrarian-crowd"` | `label?` | Animated grey conformist crowd moving one way vs. ONE glowing outlier |
| `"competition-vs-monopoly"` | `leftTitle?`, `rightTitle?` | Crowded red swarm fighting over a tiny profit vs. towering emerald monolith |
| `"spotlight-icon"` | `icon`, `label?` | Animated vector metaphor scene: `gem`, `split-city`, `rocket`, `monolith`, `book`, `target`, `lightbulb`, `crown`, `shield`, `compass` |
| `"bar-chart"` | `bars: [{ label, value, highlight? }]` | Animated glowing vertical data bars (2–5 items, value 0–100) |
| `"venn-overlap"` | `items` (2–3 short labels), `label?` | Animated overlapping translucent circles (market intersection vs. union) |
| `"dot-matrix"` | `metric?`, `totalDots?`, `highlightDots?`, `secondaryDots?`, `label?` | Colorful animated dot-grid data storytelling (ratios, rarity, 0→1 vs 1→N) |
| `"grid-multiply"` | `totalDots?`, `highlightDots?`, `label?` | Animated glowing 10×10 square grid multiplication |
| `"kinetic-stat"` | `metric`, `label?`, `badge?` | Big animated metric inside a minimal drawing ring |
| `"versus-split"` | `rightTitle`, `rightSubtitle?`, `leftTitle`, `leftSubtitle?` | Clean floating two-way contrast (no nested boxes) |
| `"concept-diagram"` | `items` (2–4 short strings) | Glowing connected step/flow pills |
| `"quote-spotlight"` | `attribution?` | Minimalist editorial quote marks + accent rule |
| `"key-points"` | `items` (2–4 short strings) | Floating kinetic points with glowing dots |
| `"kinetic-headline"` | `metric?`, `label?` | Bold luminous emblem + gradient underline |
