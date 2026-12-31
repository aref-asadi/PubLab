export interface BookMeta {
  title: string;
  author: string;
  chapterLabel: string;
  chapterTitle: string;
}

export interface ReelTheme {
  background: string;
  surface: string;
  accent: string;
  text: string;
  muted: string;
  secondaryAccent?: string;
}

export interface CaptionWord {
  text: string;
  startSec: number;
  endSec: number;
}

export interface CaptionStyle {
  wordsPerLine?: number;
  highlightBg?: string;
  highlightText?: string;
}

export type MotionVisualType =
  | 'kinetic-stat'
  | 'versus-split'
  | 'concept-diagram'
  | 'quote-spotlight'
  | 'key-points'
  | 'kinetic-headline';

export interface SlideVisual {
  type: MotionVisualType;
  /** Main big metric/symbol for kinetic-stat (e.g. "0 → 1" or "۹۵٪") */
  metric?: string;
  /** Caption under metric or spotlight label */
  label?: string;
  /** Left/negative side for versus-split */
  leftTitle?: string;
  leftSubtitle?: string;
  /** Right/positive side for versus-split */
  rightTitle?: string;
  rightSubtitle?: string;
  /** Ordered nodes for concept-diagram or staggered bullets for key-points (2-4 short items) */
  items?: string[];
  /** Author/source tag for quote-spotlight */
  attribution?: string;
  /** Optional subtle badge text */
  badge?: string;
}

export interface SlideMediaFields {
  /** Preferred: code-driven programmatic motion graphic (zero external files, zero AI slop) */
  visual?: SlideVisual;
  /** Optional local media file inside workspace/<book>/content/media/ (e.g. Veo/Sora .mp4 or custom .svg) */
  media?: string;
  mediaType?: 'image' | 'video';
  mediaPrompt?: string;
  audio?: string;
  captions?: CaptionWord[];
  narration?: string;
  // Resolved internal paths populated by render-reel.mjs
  resolvedMedia?: string;
  resolvedAudio?: string;
}

export interface HookSlide extends SlideMediaFields {
  headline: string;
  subheadline?: string;
  durationSec: number;
}

export interface ContentScene extends SlideMediaFields {
  type: 'insight' | 'quote';
  tag?: string;
  title: string;
  body: string;
  highlight?: string;
  durationSec: number;
}

export interface OutroSlide extends SlideMediaFields {
  headline: string;
  cta: string;
  durationSec: number;
}

export interface ReelData {
  id: string;
  book: BookMeta;
  theme: ReelTheme;
  fps: number;
  /** Free zero-API Persian neural voice for automatic local/cloud TTS ("fa-IR-FaridNeural" | "fa-IR-DilaraNeural") */
  voice?: string;
  audio?: string;
  music?: string;
  musicVolume?: number;
  resolvedAudio?: string;
  resolvedMusic?: string;
  captionStyle?: CaptionStyle;
  hook: HookSlide;
  scenes: ContentScene[];
  outro: OutroSlide;
  narration: string;
  caption: string;
}

export const getTotalDurationInFrames = (data: ReelData): number => {
  const totalSec =
    data.hook.durationSec +
    data.scenes.reduce((acc, s) => acc + s.durationSec, 0) +
    data.outro.durationSec;
  return Math.max(1, Math.round(totalSec * (data.fps || 30)));
};
