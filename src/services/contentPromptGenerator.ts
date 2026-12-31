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
    'رویکرد ۱۰۰٪ **موشن‌گرافیک تمام‌کد در Remotion (بدون تولید عکس AI در چت!)**: به هیچ وجه عکس رستر (PNG/JPG) داخل چت تولید نکن و از کاربر نخواه عکسی دانلود کند. به جای آن، برای هر سکانس (`hook`, هر `scene` و `outro`) آبجکت `visual` را دقیق و متنوع با یکی از ۶ ماژول موشن‌گرافیک موتور پر کن (`kinetic-stat`, `versus-split`, `concept-diagram`, `quote-spotlight`, `key-points`, `kinetic-headline`) مطابق `docs/REEL_SCHEMA.md` تا کل ریلز تنها با همان یک فایل JSON و بدون هیچ فایل اضافه‌ای با جلوه‌های بصری حرفه‌ای رندر شود.',
  'native-video':
    'در کنار آبجکت `visual` (به‌عنوان پشتیبان)، برای هر سکانس `mediaType: "video"` و `mediaPrompt` دقیق (۵ تا ۱۰ ثانیه، ۹:۱۶، بدون متن) برای ساخت کلیپ کوتاه (Veo / Sora) بنویس.',
  'editorial-svg':
    'در کنار آبجکت `visual`، برای هر سکانس تصویرسازی برداری ادیتوریال SVG (`viewBox="0 0 1080 1920"`, بدون متن اضافه) بساز و مستقیم در `workspace/<book>/content/media/` کامیت کن (هیچ عکس رستر AI در چت نفرست).',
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
      `- فقط فایل JSON (و در صورت انتخاب SVG، فایل‌های SVG) را روی یک برنچ جدید در فورک \`${forkRepo}\` کامیت کن، در \`main\` فورک مرج کن و به \`${upstreamRepo}:main\` Pull Request بزن.`,
      `- **ممنوعیت تولید عکس در چت و ادعای فایل صوتی:** هیچ تصویر AI در چت تولید نکن و هرگز ادعا نکن «فایل صوتی/وویس فرستادم» (چون در چت قابل دانلود نیست).`,
      `- در پایان فقط این ۳ مورد را تحویل بده: ۱) لینک PR، ۲) متن یکپارچه و آماده خوانش نریشن (برای ضبط یا صداگذاری اختیاری)، و ۳) دستور ۲ خطی رندر روی سیستم من:`,
      `  \`git pull\``,
      `  \`cd reels-engine && npm run render -- ../workspace/${bookSlug}/content/<file>.json\``,
    ].join('\n');
  }

  if (mode === 'gemini-task') {
    return [
      `حالت اجرا: **Gemini Task (دارای ترمینال — با مدیریت سهمیه ماهانه)**`,
      `- تغییرات را روی فورک \`${forkRepo}\` ثبت، در \`main\` فورک مرج کن و به \`${upstreamRepo}:main\` Pull Request بزن.`,
      `- برای صرفه‌جویی در سهمیه ماهانه، فقط در صورتی که در یادداشت پایین صراحتاً خروجی MP4 خواسته‌ام رندر بگیر؛ در غیر این صورت فایل JSON موشن‌گرافیک را آماده کن و دستور رندر لوکال را بده. هرگز فایل \`.mp4\` را در گیت کامیت نکن.`,
    ].join('\n');
  }

  return [
    `حالت اجرا: **ChatGPT Codex با دسترسی گیت‌هاب (دارای ترمینال)**`,
    `- فایل JSON موشن‌گرافیک را در \`workspace/${bookSlug}/content/\` تولید کن و از تطابق دقیق آن با \`reels-engine/src/types.ts\` مطمئن شو.`,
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
    ? 'زیرنویس متحرک وایرال (هایلایت کلمه‌به‌کلمه): **فعال** — متن `narration` هر سکانس را کاملاً گفتاری، خوش‌ریتم و کوتاه (۱۵ تا ۲۸ کلمه در هر سکانس) بنویس تا `<ViralCaptions />` با هایلایت کلمه‌به‌کلمه روان اجرا شود.'
    : 'زیرنویس متحرک وایرال: غیرفعال (تمرکز روی موشن‌گرافیک و تیترهای کوتاه).';

  const notesBlock = opts.extraNotes.trim()
    ? `\n### یادداشت و خواسته‌های اختصاصی کاربر\n${opts.extraNotes.trim()}\n`
    : '';

  return [
    `لطفاً ابتدا فایل‌های زیر را در مخزن \`${opts.forkRepo}\` بخوان و کاملاً طبق آن‌ها عمل کن:`,
    `- \`AGENTS.md\` (بخش ۲: قوانین تولید محتوا و موشن‌گرافیک)`,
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
    `- صداگذاری: بدون \`edge-tts\` و بدون API خارجی. **در چت ادعای ارسال فایل صوتی نکن.** فقط متن گفتاری و روان نریشن را برای هر سکانس در JSON بنویس و نسخه کامل آن را در پایان پاسخ نمایش بده تا در صورت نیاز صداگذاری شود یا با موزیک پس‌زمینه رندر گردد.`,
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
