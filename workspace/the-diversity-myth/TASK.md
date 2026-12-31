# مأموریت پروژه ترجمه کتاب: اسطوره تنوع

- **مسیر پروژه (محدوده مجاز تغییرات):** فقط `workspace/the-diversity-myth/`
- **نویسنده:** دیوید ساکس، پیتر تیل
- **پروفایل لحن انتخاب‌شده:** فکری، تحلیلی و علمی (فلسفه، سیاسی، اجتماعی، علمی، اقتصاد نظری)
- **هدف:** ترجمه **کامل، انسانی و بدون هیچ‌گونه حذفیات** از تمام فایل‌های منبع Markdown (متن اصلی انگلیسی در `sources/`) به فارسی روان و تولید فایل‌های Markdown آماده صفحه‌آرایی برای موتور `PubLab` (قالب پاب‌لب).


## اصول ثابت کیفیت ترجمه (بسیار مهم)
- **کامل و بدون حذفیات:** هیچ جمله، مثال، قید، استدلال یا پاورقی را حذف یا خلاصه نکن.
- **قابل‌فهم در اولین خوانش:** جملات طولانی و پیچیده انگلیسی را به جملات فارسی کوتاه‌تر، ساده‌تر و روشن تبدیل کن تا مخاطب بدون نیاز به دوباره‌خوانی منظور را کامل بفهمد.
- **نثر طبیعی انسانی (پرهیز از ترجمه‌زدگی):** از ساختارهای مجهول و خشکِ ترجمه‌زده (مثل «توسط X انجام شد»، «مورد بررسی قرار گرفت»، «دارای اهمیت می‌باشد») پرهیز کن، نیم‌فاصله استاندارد فارسی (مثل «می‌شود»، «نمی‌تواند»، «کتاب‌ها») را رعایت کن و از افعال و ترکیب‌های طبیعی فارسی استفاده کن.
- **واژه‌نامه یکپارچه (`glossary.md`):** معادل فارسیِ اصطلاحات کلیدی کتاب را در `glossary.md` ثبت کن و در تمام فصل‌ها دقیقاً از همان معادل‌ها استفاده کن.

## راهنمای لحن این کتاب (فکری و تحلیلی)
- نثر فصیح، دقیق و روشن (به‌دور از تکلف و نثر خشک دانشگاهی) باشد.
- جملات بلند و تودرتو را بدون افت دقت منطقیِ استدلال به جملات فارسی کوتاه‌تر و شفاف بشکن.
- تمایز دقیق مفاهیم و اصطلاحات تخصصی را حفظ کن و در اولین کاربردِ اصطلاحات کلیدی، معادل انگلیسی آن‌ها را در پرانتز بیاور.

## نقشه فایل‌های منبع و خروجی
> **قرارداد نام‌گذاری و ملاک نهایی:** تمام فایل‌های ورودی در `sources/` به فرمت Markdown (`.md`) و با پسوند `-en.md` هستند (مثل `sources/01-single-chapter-en.md`). خروجی ترجمه‌شده هر فایل باید با همان نام و بدون `-en` در پوشه `chapters/` ذخیره شود (مثل `chapters/01-single-chapter.md`). فایل‌های واقعی موجود در `sources/` در لحظه اجرا ملاک نهایی هستند.

| ردیف | عنوان بخش/فصل | فایل منبع انگلیسی (`.md`) | فایل خروجی فارسی (`.md`) |
|---|---|---|---|
| 01 | foreword | `sources/01-foreword-en.md` | `chapters/01-foreword.md` |
| 02 | preface to the second edition | `sources/02-preface-to-the-second-edition-en.md` | `chapters/02-preface-to-the-second-edition.md` |
| 03 | acknowledgments | `sources/03-acknowledgments-en.md` | `chapters/03-acknowledgments.md` |
| 04 | introduction christopher columbus, the first multiculturalist | `sources/04-introduction-christopher-columbus--the-first-en.md` | `chapters/04-introduction-christopher-columbus--the-first.md` |
| 05 | 1 the west rejected | `sources/05-1-the-west-rejected-en.md` | `chapters/05-1-the-west-rejected.md` |
| 06 | 2 multiculturalism a new word for a new world | `sources/06-2-multiculturalism-a-new-word-for-a-new-world-en.md` | `chapters/06-2-multiculturalism-a-new-word-for-a-new-world.md` |
| 07 | 3 educating generation x | `sources/07-3-educating-generation-x-en.md` | `chapters/07-3-educating-generation-x.md` |
| 08 | 4 the engineering of souls | `sources/08-4-the-engineering-of-souls-en.md` | `chapters/08-4-the-engineering-of-souls.md` |
| 09 | 5 stages of oppression | `sources/09-5-stages-of-oppression-en.md` | `chapters/09-5-stages-of-oppression.md` |
| 10 | 6 welcome to salem | `sources/10-6-welcome-to-salem-en.md` | `chapters/10-6-welcome-to-salem.md` |
| 11 | 7 the egalitarian elite | `sources/11-7-the-egalitarian-elite-en.md` | `chapters/11-7-the-egalitarian-elite.md` |
| 12 | 8 caliban's kingdom | `sources/12-8-caliban-s-kingdom-en.md` | `chapters/12-8-caliban-s-kingdom.md` |
| 13 | about the authors | `sources/13-about-the-authors-en.md` | `chapters/13-about-the-authors.md` |

## قرارداد خروجی برای موتور `PubLab` (قالب پاب‌لب)
- **فایل `00-meta.md` کاملاً قفل و نهایی است:** به هیچ وجه `00-meta.md` را ویرایش، بازنویسی یا حذف نکن. تغییرات تو فقط باید در `chapters/*.md` و `glossary.md` باشد.
- داخل فایل‌های `chapters/` هیچ YAML Frontmatter نگذار؛ تمام فایل‌های داخل `chapters/` به‌صورت خودکار و به ترتیب عددی در اپلیکیشن به هم متصل می‌شوند.
- **سلسله‌مراتب تیترها:** جداکننده بخش (در صورت وجود) با `:::part بخش اول` (بدون `#` داخل بلوک)؛ عنوان هر فصل، پیشگفتار، مقدمه، نتیجه‌گیری یا پیوست همیشه با `#` (`Heading 1`) تا هم در فهرست مطالب و هم در سرصفحه (Header) صفحات نمایش داده شود؛ تیتر اصلی داخل فصل با `##` (`Heading 2`)؛ زیرتیتر داخل فصل با `###` (`Heading 3`)؛ و در صورت نیاز به سطح چهارم از خط مستقل **بولد** (متن معمولی بولد) استفاده کن.
- **بلوک‌ها و المان‌ها:** نقل‌قول آغاز فصل با `:::epigraph`، نقل‌قول داخل متن با `>`، جداکننده صحنه با `---`، جدول با سینتکس استاندارد Markdown (و در صورت داشتن عنوان، یک خط قبلش `جدول: عنوان`)، و پاورقی‌ها با پیشوند شماره فصل (مثل `[^c1-1]`) تا بین فایل‌ها تداخل نکنند.
- **تصاویر:** تصاویر استخراج‌شده در `assets/` قرار دارند؛ مسیرهای تصویر موجود در فایل‌های منبع را به `![توضیح فارسی](assets/file.png)` اصلاح و ترجمه کن (پیشوند «شکل ۱» خودکار و به‌صورت سراسری ساخته می‌شود).

## گردش کار گیت و محدوده تغییرات
- **محدوده مجاز:** هیچ فایلی خارج از `workspace/the-diversity-myth/` را تغییر نده و به `00-meta.md` و فایل‌های `sources/` دست نزن.
- خروجی‌ها را تیکه‌تیکه (فصل‌به‌فصل) روی ریپوی فورک (`contrarianist/PubLab`) ثبت و مرج کن، و در پایان یک **Pull Request** به مخزن اصلی (`aref-asadi/PubLab`) ارسال کن.
