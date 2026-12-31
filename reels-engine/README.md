# PubLab Reels Engine (`reels-engine/`)

موتور مستقل رندر ویدیوهای عمودی اینستاگرام (**۹:۱۶ — 1080×1920 — 30fps**) مبتنی بر **Remotion** برای مخزن یکپارچه `PubLab`.

این پوشه به‌طور عمدی دارای `package.json` مستقل است تا هیچ تداخلی با بیلد سبک وب‌اپلیکیشن اصلی `PubLab` روی GitHub Pages نداشته باشد.

## ویژگی‌ها
- **بدون API خارجی و بدون `edge-tts`:** طراحی‌شده برای استفاده مستقیم از خروجی مدل‌های داخلی جمینای و GPT (تصاویر Nano Banana / GPT Image، کلیپ‌های ویدیویی Veo / Sora و صوت آماده).
- **زیرنویس متحرک وایرال (`ViralCaptions.tsx`):** نمایش ۳ تا ۴ کلمه در هر خط با هایلایت رنگی و انیمیشن فنری روی کلمه فعال.
- **فونت کاملاً آفلاین:** بارگذاری محلی `Vazirmatn` از طریق `@fontsource/vazirmatn` (بدون نیاز به دسترسی اینترنت در زمان رندر).
- **مناطق امن اینستاگرام (Safe Zones):** رعایت دقیق حاشیه بالا، پایین و دکمه‌های سمت راست ریلز.

## راه‌اندازی و رندر (فقط یک دستور)

نصب وابستگی‌ها (فقط یک‌بار):
```bash
cd reels-engine
npm install
```

رندر هر فایل سناریو از پوشه `workspace/`:
```bash
npm run render -- ../workspace/<book-slug>/content/<reel>.json
```

تست روی فایل نمونه:
```bash
npm run render -- ../workspace/sample-publab/content/00-sample-reel.json
```

پیش‌نمایش زنده در مرورگر (Remotion Studio):
```bash
npm run studio
```

خروجی نهایی در مسیر `reels-engine/out/<book-slug>/<reel>.mp4` ذخیره می‌شود.
