# خط تولید محتوا و ریلز در `PubLab` (`docs/CONTENT_PIPELINE.md`)

این سند معماری یکپارچه تولید ریلز اینستاگرام (۹:۱۶) از فصل‌های کتاب‌های `workspace/` در ریپوی `PubLab` را توضیح می‌دهد.

## جریان کار از ابتدا تا خروجی MP4

1. **انتخاب فصل در وب‌اپ `PubLab`:**
   - روی دکمه **«پرامپت محتوا»** در نوار بالای اپلیکیشن `PubLab` کلیک کنید.
   - پروژه/کتاب و یک یا چند فصل دلخواه را از لیست زنده گیت‌هاب تیک بزنید.
   - نوع ایجنت (Gemini MCP / Gemini Task / ChatGPT Codex) و سبک بصری (تصویر مدل داخلی / کلیپ Veo و Sora / SVG) را انتخاب و پرامپت را کپی کنید.
2. **تولید سناریو و مدیا توسط ایجنت:**
   - ایجنت بر اساس `AGENTS.md` و `.agents/skills/persian-book-reels/SKILL.md`، فایل سناریو را در `workspace/<book-slug>/content/<reel>.json` روی فورک `contrarianist/PubLab` ثبت و به `aref-asadi/PubLab` پول ریکوئست می‌زند.
   - تصاویر (Nano Banana / GPT Image)، کلیپ‌های کوتاه (Veo / Sora) و فایل صوتی گویندگی را در `workspace/<book-slug>/content/media/` قرار دهید.
3. **رندر تک‌دستوری روی سیستم شما (VS Code):**
   - فقط یک‌بار در پوشه `reels-engine/`:
     ```bash
     cd reels-engine
     npm install
     ```
   - برای هر ریلز (حتی روی فایل نمونه):
     ```bash
     npm run render -- ../workspace/sample-publab/content/00-sample-reel.json
     ```
   - خروجی نهایی استاندارد اینستاگرام (`1080x1920`، `30fps`، `H.264 / yuv420p`، زیرنویس وایرال هایلایت‌دار و فونت آفلاین `Vazirmatn`) در مسیر `reels-engine/out/<book-slug>/<reel>.mp4` ذخیره می‌شود.

## سینک دقیق زیرنویس وایرال با فایل صوتی آماده
- اگر همراه فایل صوتی (مثلاً `voice.mp3` یا `hook.mp3`) یک فایل زیرنویس هم‌نام `.vtt` یا `.srt` در پوشه `media/` باشد، `render-reel.mjs` زمان دقیق تک‌تک کلمات را از آن استخراج می‌کند.
- در غیر این صورت، `<ViralCaptions />` بر اساس وزن کاراکتری کلمات در `narration` و `durationSec` هر سکانس، هایلایت متحرک کلمه‌به‌کلمه را به‌صورت خودکار و روان اجرا می‌کند.
