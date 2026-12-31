# PubLab Reels Engine (`reels-engine/`)

موتور مستقل رندر ویدیوهای موشن‌گرافیک عمودی اینستاگرام (**۹:۱۶ — 1080×1920 — 30fps**) مبتنی بر **Remotion** برای مخزن یکپارچه `PubLab`.

این پوشه به‌طور عمدی دارای `package.json` مستقل است تا هیچ تداخلی با بیلد سبک وب‌اپلیکیشن اصلی `PubLab` روی GitHub Pages نداشته باشد.

## ویژگی‌ها
- **موشن‌گرافیک تمام‌کد (۶ ماژول متحرک):** `kinetic-stat`، `versus-split`، `concept-diagram`، `quote-spotlight`، `key-points`، `kinetic-headline` به همراه پس‌زمینه جنبشی (`KineticBackdrop`) و اکولایزر متحرک.
- **صدای گوینده فارسی خودکار و بدون API پولی:** در صورت نصب `edge-tts` (`pip install edge-tts`)، اسکریپت رندر به‌صورت خودکار صدای فارسی هر سکانس را در کش موقت `out/.tts-cache/` تولید کرده، مدت‌زمان سکانس را دقیقاً با صدا سینک می‌کند و زمان‌بندی کلمه‌به‌کلمه زیرنویس وایرال را استخراج می‌نماید.
- **زیرنویس متحرک وایرال (`ViralCaptions.tsx`):** نمایش ۳ تا ۴ کلمه در هر خط با هایلایت رنگی و انیمیشن فنری روی کلمه فعال.
- **فونت کاملاً آفلاین:** بارگذاری محلی `Vazirmatn` از طریق `@fontsource/vazirmatn` (بدون نیاز به دسترسی اینترنت در زمان رندر).
- **امنیت حداکثری:** فقط پکیج‌های رسمی و تاییدشده (`.agents/skills/OFFICIAL_SKILLS.md`).

## راه‌اندازی و رندر (فقط یک دستور)

نصب وابستگی‌ها (فقط یک‌بار):
```bash
cd reels-engine
npm install
pip install edge-tts
```

رندر هر فایل سناریو از پوشه `workspace/`:
```bash
npm run render -- ../workspace/<book-slug>/content/<reel>.json
```

تست روی فایل نمونه:
```bash
npm run render -- ../workspace/sample-publab/content/00-sample-reel.json
```

> برای رندر بدون صدا (مثلاً تست سریع گرافیک) کافی است `--no-tts` به انتهای دستور اضافه کنید.

خروجی نهایی در مسیر `reels-engine/out/<book-slug>/<reel>.mp4` ذخیره می‌شود.
