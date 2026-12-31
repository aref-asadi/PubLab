export type ContentAgentMode = 'gemini-mcp' | 'gemini-task' | 'codex';
export type ContentVisualMode = 'native-images' | 'native-video' | 'editorial-svg';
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

const VISUAL_INSTRUCTIONS: Record<ContentVisualMode, string> = {
  'native-images':
    'برای هر سکانس یک تصویر ۹:۱۶ با استایل یکدست و بدون متن داخل تصویر با ابزار تصویرساز داخلی خودت (Nano Banana / GPT Image) تولید کن و نام فایل دقیق (مثلاً ch01-hook.png) و mediaPrompt انگلیسی را در JSON بنویس تا در پوشه media/ قرار دهم.',
  'native-video':
    'برای هر سکانس پرامپت دقیق کلیپ ۵ تا ۱۰ ثانیه‌ای (مناسب Veo / Sora با نسبت ۹:۱۶ و بدون متن) را در mediaPrompt بنویس و mediaType را "video" بگذار (و اگر ابزار ساخت ویدیو داری کلیپ‌ها را با نام فایل دقیق بساز) تا موتور Remotion آن‌ها را پشت‌سرهم به یک ریلز کامل تبدیل کند.',
  'editorial-svg':
    'برای هر سکانس یک تصویرسازی ادیتوریال اختصاصی SVG (با viewBox="0 0 1080 1920" و هماهنگ با پالت رنگی کتاب) بساز و مستقیم در workspace/<book>/content/media/ کامیت کن تا بلافاصله بدون فایل اضافه قابل رندر باشد.',
};

function getAgentModeInstructions(
  mode: ContentAgentMode,
  forkRepo: string,
  upstreamRepo: string,
  bookSlug: string
): string {
  if (mode === 'gemini-mcp') {
    return [
      `حالت اجرا: **Gemini Chat + GitHub MCP (بدون دسترسی ترمینال)**`,
      `- تغییرات را روی یک برنچ جدید در فورک \`${forkRepo}\` کامیت کن، در \`main\` فورک مرج کن و به \`${upstreamRepo}:main\` Pull Request بزن.`,
      `- نیازی به اجرای رندر نداری؛ در پایان، لینک PR، متن کامل گویندگی، چک‌لیست فایل‌های مدیا برای \`workspace/${bookSlug}/content/media/\` و دستور واحد رندر روی سیستم من (\`npm run render -- ../workspace/${bookSlug}/content/<file>.json\`) را تحویل بده.`,
    ].join('\n');
  }

  if (mode === 'gemini-task') {
    return [
      `حالت اجرا: **Gemini Task (دارای ترمینال — با مدیریت سهمیه ماهانه)**`,
      `- تغییرات را روی فورک \`${forkRepo}\` ثبت، در \`main\` فورک مرج کن و به \`${upstreamRepo}:main\` Pull Request بزن.`,
      `- برای صرفه‌جویی در سهمیه ماهانه، فقط در صورتی که در یادداشت پایین صراحتاً خروجی MP4 خواسته‌ام رندر بگیر؛ در غیر این صورت فایل‌های JSON و مدیا را آماده کن و دستور رندر لوکال را بده. هرگز فایل \`.mp4\` را در گیت کامیت نکن.`,
    ].join('\n');
  }

  return [
    `حالت اجرا: **ChatGPT Codex با دسترسی گیت‌هاب (دارای ترمینال)**`,
    `- فایل‌های JSON (و در صورت انتخاب، SVGها) را در \`workspace/${bookSlug}/content/\` تولید کن.`,
    `- تغییرات را روی یک برنچ در فورک \`${forkRepo}\` ثبت، به \`main\` فورک مرج کن و به \`${upstreamRepo}:main\` Pull Request بزن.`,
    `- در پایان لینک PR و دستور رندر لوکال در پوشه \`reels-engine/\` را اعلام کن.`,
  ].join('\n');
}

export function buildContentProductionPrompt(opts: ContentPromptOptions): string {
  const chapterLines = opts.selectedChapters
    .map((ch) => `- \`workspace/${opts.bookSlug}/chapters/${ch}\``)
    .join('\n');

  const batchInstruction =
    opts.selectedChapters.length === 1
      ? `از این فصل یک ریلز عمودی (۹:۱۶) حدود ${opts.targetDurationSec} ثانیه‌ای بساز.`
      : opts.batchMode === 'per-chapter'
        ? `برای **هر یک از ${opts.selectedChapters.length} فصل انتخاب‌شده یک ریلز مجزا** (هر کدام حدود ${opts.targetDurationSec} ثانیه) با فایل JSON جداگانه در \`workspace/${opts.bookSlug}/content/\` تولید کن.`
        : `تمام ${opts.selectedChapters.length} فصل انتخاب‌شده را ترکیب کن و یک **ریلز جامع و یکپارچه** (حدود ${opts.targetDurationSec} ثانیه) در یک فایل JSON واحد در \`workspace/${opts.bookSlug}/content/\` تولید کن.`;

  const captionLine = opts.includeCaptions
    ? 'زیرنویس متحرک وایرال (هایلایت کلمه‌به‌کلمه): **فعال** — بنابراین متن `narration` هر سکانس را کاملاً گفتاری، روان و خوش‌ریتم (۱۵ تا ۲۸ کلمه در هر سکانس) بنویس تا `<ViralCaptions />` به بهترین شکل اجرا شود.'
    : 'زیرنویس متحرک وایرال: غیرفعال (تمرکز روی تیتر و نکات کوتاه کارت‌ها).';

  const notesBlock = opts.extraNotes.trim()
    ? `\n### یادداشت و خواسته‌های اختصاصی کاربر\n${opts.extraNotes.trim()}\n`
    : '';

  return [
    `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و کاملاً طبق آن‌ها عمل کن:`,
    `- \`AGENTS.md\` (بخش ۲: قوانین تولید محتوا و ریلز)`,
    `- \`.agents/skills/persian-book-reels/SKILL.md\``,
    `- \`docs/REEL_SCHEMA.md\``,
    '',
    `### پروژه و فصل‌های انتخاب‌شده`,
    `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
    `- فایل‌های مرجع اجباری: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
    `- فصل‌های هدف:`,
    chapterLines,
    '',
    `### مشخصات محتوا و خروجی`,
    `- ${batchInstruction}`,
    `- لحن ریلز: ${TONE_LABELS[opts.tone]}`,
    `- سبک بصری (بدون API خارجی، با ابزارهای داخلی مدل): ${VISUAL_INSTRUCTIONS[opts.visualMode]}`,
    `- صداگذاری: بدون \`edge-tts\` و بدون API خارجی؛ متن کامل و گفتاری نریشن را برای هر سکانس در JSON بنویس تا با مدل صوتی داخلی یا صدای من ضبط و در \`workspace/${opts.bookSlug}/content/media/\` قرار گیرد.`,
    `- ${captionLine}`,
    notesBlock,
    `### پروتکل اجرا و گیت`,
    getAgentModeInstructions(opts.agentMode, opts.forkRepo, opts.upstreamRepo, opts.bookSlug),
  ]
    .filter((line) => line !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
