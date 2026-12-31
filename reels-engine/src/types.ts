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

export interface SlideMediaFields {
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
