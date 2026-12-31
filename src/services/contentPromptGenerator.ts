export type ContentAgentMode = 'local-json' | 'cloud-autonomous';
export type ContentVisualMode = 'motion-graphics' | 'native-video' | 'editorial-svg';
export type ContentTone = 'analytical' | 'contrarian' | 'storytelling';
export type ContentBatchMode = 'per-chapter' | 'combined';

export interface ContentPromptOptions {
  upstreamRepo: string;
  forkRepo: string;
  bookSlug: string;
  bookTitle: string;
  selectedChapters: string[];
  agentMode: ContentAgentMode;
  visualMode: ContentVisualMode;
  tone: ContentTone;
  batchMode: ContentBatchMode;
  targetDurationSec: number;
  includeCaptions: boolean;
  extraNotes: string;
}

const TONE_LABELS: Record<ContentTone, string> = {
  analytical: 'تحلیلی، شفاف و نکته‌محور (آموزشی و کاربردی)',
  contrarian: 'چالشی و خلاف جریان (با قلاب تیز و پرسش تکان‌دهنده)',
  storytelling: 'داستان‌گو و روایی (جذاب، سینمایی و درگیرکننده)',
};

const VISUAL_INSTRUCTIONS_LOCAL: Record<ContentVisualMode, string> = {
  'motion-graphics':
    'موشن‌گرافیک تمام‌کد در Remotion (بدون عکس AI در چت): برای هر سکانس (`hook`، هر `scene` و `outro`) آبجکت `visual` را متنوع و دقیق با ۶ ماژول موشن‌گرافیک موتور پر کن (`kinetic-stat`, `versus-split`, `concept-diagram`, `quote-spotlight`, `key-points`, `kinetic-headline`) مطابق `docs/REEL_SCHEMA.md`.',
  'native-video':
    'در کنار آبجکت `visual`، برای هر سکانس `mediaType: "video"` و `mediaPrompt` دقیق (۵ تا ۱۰ ثانیه، ۹:۱۶، بدون متن) بنویس.',
  'editorial-svg':
    'در کنار آبجکت `visual`، برای هر سکانس تصویرسازی برداری ادیتوریال SVG (`viewBox="0 0 1080 1920"`) بساز و مستقیم در `workspace/<book>/content/media/` کامیت کن.',
};

const VISUAL_INSTRUCTIONS_CLOUD: Record<ContentVisualMode, string> = {
  'motion-graphics':
    'رویکرد اصلی **موشن‌گرافیک حرفه‌ای و جلوه‌های بصری تمیز ادیتوریال** (تایپوگرافی جنبشی فارسی، نمودارها، مقایسه‌ها و ترنزیشن‌های روان — به دور از عکس‌های کلیشه‌ای AI Slop).',
  'native-video':
    'ترکیب موشن‌گرافیک ادیتوریال با کلیپ‌های ویدیویی کوتاه و باکیفیت (۹:۱۶، بدون متن اضافه داخل تصویر).',
  'editorial-svg':
    'موشن‌گرافیک ادیتوریال همراه با تصویرسازی‌های برداری تمیز (SVG) هماهنگ با هویت بصری کتاب.',
};

export function buildContentProductionPrompt(opts: ContentPromptOptions): string {
  const chapterLines = opts.selectedChapters
    .map((ch) => `- \`workspace/${opts.bookSlug}/chapters/${ch}\``)
    .join('\n');

  const batchInstruction =
    opts.selectedChapters.length === 1
      ? `از این فصل یک ریلز عمودی اینستاگرام (۹:۱۶ — 1080×1920) حدود ${opts.targetDurationSec} ثانیه‌ای بساز.`
      : opts.batchMode === 'per-chapter'
        ? `برای **هر یک از ${opts.selectedChapters.length} فصل انتخاب‌شده یک ریلز مجزا** (هر کدام حدود ${opts.targetDurationSec} ثانیه) تولید کن.`
        : `تمام ${opts.selectedChapters.length} فصل انتخاب‌شده را ترکیب کن و یک **ریلز جامع و یکپارچه** (حدود ${opts.targetDurationSec} ثانیه) تولید کن.`;

  const captionLine = opts.includeCaptions
    ? 'زیرنویس متحرک وایرال اینستاگرامی (هایلایت کلمه‌به‌کلمه روی کلمه فعال، راست‌به‌چپ فارسی با فونت خوانا در منطقه امن پایین-میانه کادر): **فعال**.'
    : 'زیرنویس متحرک وایرال: غیرفعال (تمرکز روی موشن‌گرافیک و تیترهای کوتاه).';

  const notesBlock = opts.extraNotes.trim()
    ? `\n### یادداشت و خواسته‌های اختصاصی کاربر\n${opts.extraNotes.trim()}\n`
    : '';

  if (opts.agentMode === 'local-json') {
    return [
      `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و کاملاً طبق آن‌ها عمل کن:`,
      `- \`AGENTS.md\` (بخش ۲ — حالت ۱: چت جمینای + رندر لوکال)`,
      `- \`.agents/skills/OFFICIAL_SKILLS.md\``,
      `- \`.agents/skills/persian-book-reels/SKILL.md\``,
      `- \`docs/REEL_SCHEMA.md\``,
      '',
      `### پروژه و فصل‌های انتخاب‌شده`,
      `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
      `- فایل‌های مرجع اجباری: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
      `- فصل‌های هدف:`,
      chapterLines,
      '',
      `### مشخصات محتوا (حالت ۱: تولید JSON برای رندر لوکال)`,
      `- ${batchInstruction}`,
      `- لحن ریلز: ${TONE_LABELS[opts.tone]}`,
      `- سبک بصری: ${VISUAL_INSTRUCTIONS_LOCAL[opts.visualMode]}`,
      `- متن نریشن: برای هر سکانس \`narration\` گفتاری، روان و خوش‌ریتم فارسی (۱۵ تا ۲۸ کلمه) در JSON بنویس تا موتور رندر لوکال صدا و زیرنویس را روی آن سینک کند.`,
      `- ${captionLine}`,
      notesBlock,
      `### پروتکل اجرا و گیت (بدون رندر در چت)`,
      `- هیچ عکس AI در چت نساز و هیچ ادعایی درباره ارسال فایل صوتی در چت نکن.`,
      `- فقط فایل JSON استاندارد را در \`workspace/${opts.bookSlug}/content/<file>.json\` روی یک برنچ جدید در فورک \`${opts.forkRepo}\` کامیت کن، در \`main\` فورک مرج کن و به \`${opts.upstreamRepo}:main\` Pull Request بزن.`,
      `- در پایان فقط لینک PR و دستور ۲ خطی رندر لوکال روی سیستم من را تحویل بده:`,
      `  \`git pull\``,
      `  \`cd reels-engine && npm run render -- ../workspace/${opts.bookSlug}/content/<file>.json\``,
    ]
      .filter((line) => line !== undefined)
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  // Mode 2: Cloud Autonomous (Gemini Task / ChatGPT & Codex)
  // Does NOT dictate specific TTS/rendering engines so the agent uses its own best native capabilities + official skills.
  return [
    `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و کاملاً طبق اصول محتوایی، واژه‌نامه و سیاست امنیتی آن‌ها عمل کن:`,
    `- \`AGENTS.md\` (بخش ۲ — حالت ۲: تولید و رندر کامل در کلاد)`,
    `- \`.agents/skills/OFFICIAL_SKILLS.md\` (فقط اسکیل‌ها و ابزارهای رسمی و معتبر — مطلقاً هیچ اسکیل سوم‌شخص/متفرقه‌ای نصب نکن)`,
    `- \`.agents/skills/persian-book-reels/SKILL.md\``,
    '',
    `### پروژه و فصل‌های انتخاب‌شده`,
    `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
    `- فایل‌های مرجع اجباری: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
    `- فصل‌های هدف:`,
    chapterLines,
    '',
    `### مشخصات خروجی نهایی (حالت ۲: تولید و رندر کامل در کلاد — تحویل مستقیم MP4)`,
    `- ${batchInstruction}`,
    `- لحن ریلز: ${TONE_LABELS[opts.tone]}`,
    `- سبک بصری: ${VISUAL_INSTRUCTIONS_CLOUD[opts.visualMode]}`,
    `- صدا و زیرنویس: از **بهترین قابلیت‌ها و موتورهای داخلی خودت** (برای گویندگی طبیعی فارسی، هماهنگ‌سازی دقیق زیرنویس و رندر ویدیو — بدون نیاز به کلید API خارجی) و اسکیل‌های رسمی معتبر استفاده کن تا خروجی نهایی کاملاً حرفه‌ای، طبیعی و آماده انتشار در اینستاگرام باشد.`,
    `- ${captionLine}`,
    `- رعایت کامل مناطق امن اینستاگرام (Safe Zones)، راست‌به‌چپ فارسی (RTL)، نیم‌فاصله و وفاداری کامل به اصطلاحات \`glossary.md\`.`,
    notesBlock,
    `### پروتکل تحویل و گیت`,
    `- کل تولید و رندر ویدیو را **خودت در فضای ابری و خط فرمان** انجام بده؛ هیچ کار لوکالی روی سیستم من نگذار.`,
    `- فقط فایل سناریو/کد سبک (مثلاً \`workspace/${opts.bookSlug}/content/<file>.json\`) را روی یک برنچ در فورک \`${opts.forkRepo}\` ثبت و در \`main\` فورک مرج کن و به \`${opts.upstreamRepo}:main\` Pull Request بزن (**هرگز** فایل سنگین \`.mp4\` را در گیت کامیت نکن).`,
    `- در پایان، **فایل ویدیوی نهایی \`.mp4\` را مستقیم برای دانلود در اختیار من بگذار** همراه با لینک PR و کپشن اینستاگرام.`,
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
