# PubLab Reels Engine (`reels-engine/`)

موتور مستقل رندر ویدیوهای موشن‌گرافیک ادیتوریال و رنگی (**۹:۱۶ — 1080×1920 — 30fps — حجم بهینه با CRF 24**) مبتنی بر **Remotion** برای مخزن یکپارچه `PubLab`.

## ویژگی‌های کلیدی
- **موشن‌گرافیک ادیتوریال رنگی و مینیمال (۸ ماژول متحرک):** شامل `dot-matrix`، `grid-multiply`، `kinetic-stat`، `versus-split`، `concept-diagram`، `quote-spotlight`، `key-points` و `kinetic-headline` بدون کادرهای شلوغ.
- **حالت صدای خودتان + بهبود کیفیت استودیویی صدا (Audio Mastering):** فایل صوتی ضبط‌شده با گوشی یا میکروفون را در `workspace/<book>/content/media/` بگذارید؛ اسکریپت هنگام رندر به‌صورت خودکار با FFmpeg نویزگیری، EQ شفافیت صدا، کمپرسور نرم و نرمال‌سازی استاندارد اینستاگرام (`-14 LUFS`) اعمال می‌کند (برای غیرفعال‌کردن: `--no-enhance`).
- **زیرنویس قابل ویرایش (`.srt`) با هایلایت وایرال:** با دستور `npm run transcribe` فایل `.srt` تولید می‌شود تا هر غلط یا زمان‌بندی را در VS Code ویرایش کنید و سپس رندر بگیرید.
- **حجم فایل بهینه:** تنظیم `CRF 24` و `128k AAC` برای خروجی کم‌حجم و شفاف مناسب اینستاگرام.
- **فونت کاملاً آفلاین:** بارگذاری محلی `Vazirmatn` از طریق `@fontsource/vazirmatn`.

## جریان کار با صدای خودتان (۲ دستور ساده)

نصب وابستگی‌ها (فقط یک‌بار):
```bash
cd reels-engine
npm install
```

۱. فایل صوتی ضبط‌شده خودتان را در `workspace/<book-slug>/content/media/<reel>.mp3` (یا `.wav` / `.m4a` یا `voice.mp3`) بگذارید.

۲. تولید فایل زیرنویس قابل ویرایش `.srt` (و ویرایش دلخواه در VS Code):
```bash
npm run transcribe -- ../workspace/<book-slug>/content/<reel>.json
```

۳. رندر نهایی MP4 (با بهبود خودکار کیفیت صدا + زیرنویس وایرال + موشن‌گرافیک):
```bash
npm run render -- ../workspace/<book-slug>/content/<reel>.json
```

خروجی کم‌حجم و آماده انتشار در مسیر `reels-engine/out/<book-slug>/<reel>.mp4` ذخیره می‌شود.
