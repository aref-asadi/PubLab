# مأموریت پروژه ترجمه کتاب: صفر به یک

- **مسیر پروژه (محدوده مجاز تغییرات):** فقط `workspace/zero-to-one/`
- **نویسنده:** پیتر تیل، بلیک مسترز
- **پروفایل لحن انتخاب‌شده:** کاربردی، کسب‌وکار و مدرن (استارتاپ، کارآفرینی، اقتصاد و مالی، فناوری)
- **هدف:** ترجمه **کامل، انسانی و بدون هیچ‌گونه حذفیات** از تمام فایل‌های منبع Markdown (متن اصلی انگلیسی در `sources/`) به فارسی روان و تولید فایل‌های Markdown آماده صفحه‌آرایی برای موتور `md-book` (قالب پاب‌لب).


## اصول ثابت کیفیت ترجمه (بسیار مهم)
- **کامل و بدون حذفیات:** هیچ جمله، مثال، قید، استدلال یا پاورقی را حذف یا خلاصه نکن.
- **قابل‌فهم در اولین خوانش:** جملات طولانی و پیچیده انگلیسی را به جملات فارسی کوتاه‌تر، ساده‌تر و روشن تبدیل کن تا مخاطب بدون نیاز به دوباره‌خوانی منظور را کامل بفهمد.
- **نثر طبیعی انسانی (پرهیز از ترجمه‌زدگی):** از ساختارهای مجهول و خشکِ ترجمه‌زده (مثل «توسط X انجام شد»، «مورد بررسی قرار گرفت»، «دارای اهمیت می‌باشد») پرهیز کن، نیم‌فاصله استاندارد فارسی (مثل «می‌شود»، «نمی‌تواند»، «کتاب‌ها») را رعایت کن و از افعال و ترکیب‌های طبیعی فارسی استفاده کن.
- **واژه‌نامه یکپارچه (`glossary.md`):** معادل فارسیِ اصطلاحات کلیدی کتاب را در `glossary.md` ثبت کن و در تمام فصل‌ها دقیقاً از همان معادل‌ها استفاده کن.

## راهنمای لحن این کتاب (کسب‌وکار و مدرن)
- نثر زنده، مدرن، سرراست و ژورنالیستی با جملات کوتاه و ریتم خواندنی باشد.
- از اصطلاحات جاافتاده بازار و اکوسیستم به‌شکل طبیعی استفاده کن و از لحن اداری یا کتابیِ سنگین کاملاً پرهیز کن.
- استدلال‌های عددی، روندهای بازار و مثال‌های عملی را شفاف و بدون ابهام منتقل کن.

## نقشه فایل‌های منبع و خروجی
> **قرارداد نام‌گذاری و ملاک نهایی:** تمام فایل‌های ورودی در `sources/` به فرمت Markdown (`.md`) و با پسوند `-en.md` هستند (مثل `sources/01-single-chapter-en.md`). خروجی ترجمه‌شده هر فایل باید با همان نام و بدون `-en` در پوشه `chapters/` ذخیره شود (مثل `chapters/01-single-chapter.md`). فایل‌های واقعی موجود در `sources/` در لحظه اجرا ملاک نهایی هستند.

| ردیف | عنوان بخش/فصل | فایل منبع انگلیسی (`.md`) | فایل خروجی فارسی (`.md`) |
|---|---|---|---|
| 01 | preface zero to one | `sources/01-preface-zero-to-one-en.md` | `chapters/01-preface-zero-to-one.md` |
| 02 | 1 the challenge of the future | `sources/02-1-the-challenge-of-the-future-en.md` | `chapters/02-1-the-challenge-of-the-future.md` |
| 03 | 2 party like it's 1999 | `sources/03-2-party-like-it-s-1999-en.md` | `chapters/03-2-party-like-it-s-1999.md` |
| 04 | 3 all happy companies are different | `sources/04-3-all-happy-companies-are-different-en.md` | `chapters/04-3-all-happy-companies-are-different.md` |
| 05 | 4 the ideology of competition | `sources/05-4-the-ideology-of-competition-en.md` | `chapters/05-4-the-ideology-of-competition.md` |
| 06 | 5 last mover advantage | `sources/06-5-last-mover-advantage-en.md` | `chapters/06-5-last-mover-advantage.md` |
| 07 | 6 you are not a lottery ticket | `sources/07-6-you-are-not-a-lottery-ticket-en.md` | `chapters/07-6-you-are-not-a-lottery-ticket.md` |
| 08 | 7 follow the money | `sources/08-7-follow-the-money-en.md` | `chapters/08-7-follow-the-money.md` |
| 09 | 8 secrets | `sources/09-8-secrets-en.md` | `chapters/09-8-secrets.md` |
| 10 | 9 foundations | `sources/10-9-foundations-en.md` | `chapters/10-9-foundations.md` |
| 11 | 10 the mechanics of mafia | `sources/11-10-the-mechanics-of-mafia-en.md` | `chapters/11-10-the-mechanics-of-mafia.md` |
| 12 | 11 if you build it, will they come | `sources/12-11-if-you-build-it--will-they-come-en.md` | `chapters/12-11-if-you-build-it--will-they-come.md` |
| 13 | 12 man and machine | `sources/13-12-man-and-machine-en.md` | `chapters/13-12-man-and-machine.md` |
| 14 | 13 seeing green | `sources/14-13-seeing-green-en.md` | `chapters/14-13-seeing-green.md` |
| 15 | 14 the founder's paradox | `sources/15-14-the-founder-s-paradox-en.md` | `chapters/15-14-the-founder-s-paradox.md` |
| 16 | conclusion stagnation or singularity | `sources/16-conclusion-stagnation-or-singularity-en.md` | `chapters/16-conclusion-stagnation-or-singularity.md` |
| 17 | about the authors | `sources/17-about-the-authors-en.md` | `chapters/17-about-the-authors.md` |

## قرارداد خروجی برای موتور `md-book` (قالب پاب‌لب)
- **فایل `00-meta.md` کاملاً قفل و نهایی است:** به هیچ وجه `00-meta.md` را ویرایش، بازنویسی یا حذف نکن. تغییرات تو فقط باید در `chapters/*.md` و `glossary.md` باشد.
- داخل فایل‌های `chapters/` هیچ YAML Frontmatter نگذار؛ تمام فایل‌های داخل `chapters/` به‌صورت خودکار و به ترتیب عددی در اپلیکیشن به هم متصل می‌شوند.
- **سلسله‌مراتب تیترها:** اگر کتاب بخش‌بندی (Part) دارد، جداکننده بخش با `:::part بخش اول` (بدون `#` داخل بلوک)، پیشگفتار/پیوست با `#` و عنوان هر فصل با `## فصل اول` (و خط بعد عنوان فصل) باشد. **اگر کتاب بدون بخش‌بندی (Part) یا یک جستار/کتابچه تک‌فصلی است، عنوان اصلی یا عنوان هر فصل را حتماً با `#` (`Heading 1`) بنویس** تا هم در فهرست مطالب و هم در سرصفحه (Header) صفحات نمایش داده شود. زیرعنوان‌های داخل متن همیشه با `###` (راست‌چین و خارج از فهرست مطالب) باشند.
- **بلوک‌ها و المان‌ها:** نقل‌قول آغاز فصل با `:::epigraph`، نقل‌قول داخل متن با `>`، جداکننده صحنه با `---`، جدول با سینتکس استاندارد Markdown (و در صورت داشتن عنوان، یک خط قبلش `جدول: عنوان`)، و پاورقی‌ها با پیشوند شماره فصل (مثل `[^c1-1]`) تا بین فایل‌ها تداخل نکنند.
- **تصاویر:** تصاویر استخراج‌شده در `assets/` قرار دارند؛ مسیرهای تصویر موجود در فایل‌های منبع را به `![توضیح فارسی](assets/file.png)` اصلاح و ترجمه کن (پیشوند «شکل ۱-۱» خودکار ساخته می‌شود).

## گردش کار گیت و محدوده تغییرات
- **محدوده مجاز:** هیچ فایلی خارج از `workspace/zero-to-one/` را تغییر نده و به `00-meta.md` و فایل‌های `sources/` دست نزن.
- خروجی‌ها را تیکه‌تیکه (فصل‌به‌فصل) روی ریپوی فورک (`contrarianist/md-book`) ثبت و مرج کن، و در پایان یک **Pull Request** به مخزن اصلی (`aref-asadi/md-book`) ارسال کن.
