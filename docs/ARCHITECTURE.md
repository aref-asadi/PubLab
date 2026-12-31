# معماری سیستم `PubLab`

## نمای کلی
`PubLab` یک مخزن یکپارچه (Monorepo سبک) شامل دو لایه کاملاً مستقل است:
1. **وب‌اپلیکیشن اصلی (`src/`):** یک اپلیکیشن React + TypeScript + Vite (۱۰۰٪ سمت کاربر، بدون نیاز به سرور بک‌اند، آماده استقرار روی GitHub Pages) برای تبدیل فایل‌های Markdown چندبخشی به Word استاندارد (`.docx` / OpenXML) و تولید پرامپت‌های ساخت محتوای ویدیویی از فصل‌های گیت‌هاب.
2. **موتور مستقل تولید ریلز (`reels-engine/`):** یک پکیج مجزای Remotion با `package.json` جداگانه برای رندر لوکال ریلزهای عمودی ۹:۱۶ (MP4) از فایل‌های JSON و مدیای هر کتاب، بدون ایجاد هیچ‌گونه وابستگی یا سنگینی در بیلد وب‌اپ اصلی.

---

## ۱. ماژول‌های وب‌اپ (`src/`)
- **`src/App.tsx` + `src/styles/studio-lite.css`:** پوسته سبک ۲ستونه (سایدبار تنظیمات + ادیتور تمام‌عرض CodeMirror 6) بهینه‌شده برای موبایل و دسکتاپ.
- **`src/components/WorkspaceStudioModal.tsx` + `src/services/githubWorkspace.ts`:**
  - اتصال مستقیم به GitHub REST API (خواندن زنده درخت `workspace/`، دریافت و تجمیع خودکار فایل‌های `.md` به ترتیب عددی، دانلود تصاویر `assets/` و `references.json`).
  - ویزارد ساخت پروژه کتاب (آپلود چندتایی فصل‌ها + مرتب‌سازی + جلد) و پروژه پایان‌نامه (پروپوزال + متریال‌ها) و ثبت `00-meta.md` + `TASK.md` در گیت‌هاب.
- **`src/components/ContentPromptStudio.tsx` + `src/services/contentPromptGenerator.ts`:**
  - دکمه «پرامپت محتوا» در نوار بالای اپلیکیشن (متصل از طریق `src/main.tsx`).
  - خواندن زنده پروژه‌ها و فایل‌های `chapters/*.md` از گیت‌هاب، انتخاب تکی/چندتایی فصل‌ها و ساخت پرامپت ساختاریافته برای ۳ محیط ایجنت (Gemini MCP، Gemini Task و ChatGPT Codex).
- **`src/engine/docxCompiler.ts` + `src/engine/docxPostProcessor.ts`:**
  - کامپایلر Markdown به OpenXML (پشتیبانی کامل RTL/BiDi، تیترهای چندسطحی، `TOC`، فیلدهای `SEQ`، جداول سه‌خطی و شبکه‌ای، نقل‌قول‌های تحریریه‌ای، کپشن‌ها، پاورقی‌های چندپاراگرافی، فرمول‌های OMML از طریق `mathToOmml.ts`، منابع Vancouver/APA/Chicago و جاسازی فونت‌های `.odttf`).
- **`src/engine/docxImporter.ts` + `src/engine/referenceDocxParser.ts`:** ورود فایل‌های Word موجود به Markdown و استخراج استایل از قالب مرجع `.docx`.
- **`src/presets/index.ts`:** پریست‌های آماده از جمله `book-startuplab-editorial` (پاب‌لب) و `academic-alborz-thesis` (پایان‌نامه علوم پزشکی البرز).
- **`src/storage/db.ts` + `src/services/fontVault.ts` + `src/services/mediaVault.ts`:** ذخیره‌سازی محلی پروژه‌ها، فونت‌ها و تصاویر در IndexedDB مرورگر.

---

## ۲. ماژول‌های موتور ریلز (`reels-engine/`)
- **`reels-engine/src/compositions/BookReel.tsx`:** ترکیب اصلی عمودی (`1080×1920`، `30fps`، RTL) با رعایت دقیق مناطق امن رابط کاربری اینستاگرام (Safe Zones)، فونت کاملاً آفلاین `@fontsource/vazirmatn`، پشتیبانی از کلیپ‌های ویدیویی کوتاه Veo/Sora (`<OffthreadVideo/>`)، تصاویر مدل داخلی با حرکت Ken Burns، صوت آماده و موسیقی پس‌زمینه.
- **`reels-engine/src/components/ViralCaptions.tsx`:** زیرنویس متحرک وایرال کلمه‌به‌کلمه با انیمیشن فنری (`spring`) و هایلایت رنگی روی کلمه فعال.
- **`reels-engine/scripts/render-reel.mjs`:** اسکریپت واحد، قابل‌ممیزی و سازگار با ویندوز (Node.js 22+) برای اعتبارسنجی JSON، انتقال موقت مدیای `workspace/<book>/content/media/` به پوشه رندر، خواندن زمان‌بندی اختیاری `.vtt`/`.srt` و رندر نهایی MP4 در `reels-engine/out/`.
