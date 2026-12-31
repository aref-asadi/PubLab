export type ContentAgentMode = 'gemini-mcp' | 'gemini-task' | 'codex';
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

const VISUAL_INSTRUCTIONS: Record<ContentVisualMode, string> = {
  'motion-graphics':
    'رویکرد ۱۰۰٪ **موشن‌گرافیک تمام‌کد در Remotion (بدون عکس AI Slop در چت)**: برای هر سکانس (`hook`، هر `scene` و `outro`) آبجکت `visual` را متنوع و دقیق با ۶ ماژول موشن‌گرافیک موتور پر کن (`kinetic-stat`, `versus-split`, `concept-diagram`, `quote-spotlight`, `key-points`, `kinetic-headline`) مطابق `docs/REEL_SCHEMA.md` تا کل ریلز با جلوه‌های بصری حرفه‌ای رندر شود.',
  'native-video':
    'در کنار آبجکت `visual`، برای هر سکانس `mediaType: "video"` و `mediaPrompt` دقیق (۵ تا ۱۰ ثانیه، ۹:۱۶، بدون متن) برای کلیپ کوتاه (Veo / Sora) بنویس.',
  'editorial-svg':
    'در کنار آبجکت `visual`، برای هر سکانس تصویرسازی برداری ادیتوریال SVG (`viewBox="0 0 1080 1920"`) بساز و مستقیم در `workspace/<book>/content/media/` کامیت کن.',
};

function getAgentModeInstructions(
  mode: ContentAgentMode,
  forkRepo: string,
  upstreamRepo: string,
  bookSlug: string
): string {
  if (mode === 'gemini-mcp') {
    return [
      `حالت اجرا: **Gemini Chat + GitHub MCP (رندر لوکال روی سیستم کاربر)**`,
      `- هیچ عکس AI در چت نساز و هیچ ادعایی درباره ارسال فایل صوتی در چت نکن.`,
      `- فقط فایل JSON کامل موشن‌گرافیک (شامل ` +
        '`visual`، `narration` و `voice`' +
        `) را روی یک برنچ جدید در فورک \`${forkRepo}\` کامیت کن، در \`main\` فورک مرج کن و به \`${upstreamRepo}:main\` Pull Request بزن.`,
      `- در پایان فقط لینک PR و دستور ۲ خطی رندر لوکال را تحویل بده (اسکریپت روی سیستم من خودش صدا، زیرنویس وایرال و موشن‌گرافیک را یک‌جا رندر می‌کند):`,
      `  \`git pull\``,
      `  \`cd reels-engine && npm run render -- ../workspace/${bookSlug}/content/<file>.json\``,
    ].join('\n');
  }

  const envLabel =
    mode === 'gemini-task'
      ? 'Gemini Task (دارای ترمینال + دسترسی شبکه و کلاد — تحویل مستقیم MP4)'
      : 'ChatGPT Codex با دسترسی گیت‌هاب (دارای ترمینال + دسترسی شبکه و کلاد — تحویل مستقیم MP4)';

  return [
    `حالت اجرا: **${envLabel}**`,
    `- از قابلیت‌های داخلی خودت + اسکیل‌های رسمی تاییدشده در \`.agents/skills/OFFICIAL_SKILLS.md\` (فقط \`remotion-dev/skills\` و اسکیل داخلی — مطلقاً هیچ اسکیل سوم‌شخص/متفرقه‌ای نصب نکن) استفاده کن تا خروجی بسیار حرفه‌ای و باکیفیت بسازی.`,
    `- تمام مراحل ساخت و رندر را **خودت در ترمینال کلاد** انجام بده (هیچ کار لوکالی روی سیستم من نگذار):`,
    `  1. فایل JSON موشن‌گرافیک را در \`workspace/${bookSlug}/content/<file>.json\` بساز.`,
    `  2. در پوشه \`reels-engine/\` دستور \`npm install\` (و در صورت نبود صدا، \`pip install edge-tts\`) را اجرا کن.`,
    `  3. رندر نهایی را با \`npm run render -- ../workspace/${bookSlug}/content/<file>.json\` اجرا کن تا ویدیوی MP4 همراه با صدای فارسی، زیرنویس وایرال هایلایت‌دار و موشن‌گرافیک ساخته شود.`,
    `- فقط فایل JSON (و کد/SVG سبک در صورت نیاز — هرگز فایل \`.mp4\` یا کش صدا را کامیت نکن) را روی فورک \`${forkRepo}\` مرج کن و به \`${upstreamRepo}:main\` Pull Request بزن.`,
    `- در پایان **فایل ویدیوی نهایی \`.mp4\` را مستقیم برای دانلود تحویل بده** همراه با لینک PR.`,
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
    ? 'زیرنویس متحرک وایرال (هایلایت کلمه‌به‌کلمه): **فعال** — متن `narration` هر سکانس را کاملاً گفتاری، خوش‌ریتم و کوتاه (۱۵ تا ۲۸ کلمه در هر سکانس) بنویس تا همزمان با صدای گوینده، `<ViralCaptions />` با هایلایت کلمه‌به‌کلمه دقیق اجرا شود.'
    : 'زیرنویس متحرک وایرال: غیرفعال (تمرکز روی موشن‌گرافیک و تیترهای کوتاه).';

  const notesBlock = opts.extraNotes.trim()
    ? `\n### یادداشت و خواسته‌های اختصاصی کاربر\n${opts.extraNotes.trim()}\n`
    : '';

  return [
    `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و کاملاً طبق آن‌ها عمل کن:`,
    `- \`AGENTS.md\` (بخش ۲: سیاست امنیتی اسکیل‌ها و قوانین تولید ریلز)`,
    `- \`.agents/skills/OFFICIAL_SKILLS.md\` (فقط اسکیل‌های رسمی و معتبر — بدون اسکیل متفرقه)`,
    `- \`.agents/skills/persian-book-reels/SKILL.md\``,
    `- \`docs/REEL_SCHEMA.md\``,
    '',
    `### پروژه و فصل‌های انتخاب‌شده`,
    `- کتاب / پروژه: **${opts.bookTitle}** (\`workspace/${opts.bookSlug}/\`)`,
    `- فایل‌های مرجع اجباری: \`workspace/${opts.bookSlug}/00-meta.md\` و (در صورت وجود) \`workspace/${opts.bookSlug}/glossary.md\``,
    `- فصل‌های هدف:`,
    chapterLines,
    '',
    `### مشخصات محتوا و جلوه‌های بصری`,
    `- ${batchInstruction}`,
    `- لحن ریلز: ${TONE_LABELS[opts.tone]}`,
    `- سبک بصری: ${VISUAL_INSTRUCTIONS[opts.visualMode]}`,
    `- صداگذاری و بدون API پولی: برای هر سکانس \`narration\` گفتاری فارسی بنویس و \`voice\` را \`"fa-IR-FaridNeural"\` (یا \`"fa-IR-DilaraNeural"\`) بگذار تا اسکریپت رندر بدون هیچ کلید API صدا و زیرنویس کلمه‌به‌کلمه را خودکار بسازد و سینک کند.`,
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
