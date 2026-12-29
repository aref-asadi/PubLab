# مأموریت پروژه ترجمه کتاب: ماشین بی‌نهایت

- **مسیر پروژه (محدوده مجاز تغییرات):** فقط `workspace/the-infinity-machine/`
- **نویسنده:** سباستین مالابی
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
| 01 | dedication | `sources/01-dedication-en.md` | `chapters/01-dedication.md` |
| 02 | epigraph | `sources/02-epigraph-en.md` | `chapters/02-epigraph.md` |
| 03 | introduction the sweetness | `sources/03-introduction-the-sweetness-en.md` | `chapters/03-introduction-the-sweetness.md` |
| 04 | 1 destiny | `sources/04-1-destiny-en.md` | `chapters/04-1-destiny.md` |
| 05 | 2 deep philosophical questions | `sources/05-2-deep-philosophical-questions-en.md` | `chapters/05-2-deep-philosophical-questions.md` |
| 06 | 3 the jedi | `sources/06-3-the-jedi-en.md` | `chapters/06-3-the-jedi.md` |
| 07 | 4 the gang of three | `sources/07-4-the-gang-of-three-en.md` | `chapters/07-4-the-gang-of-three.md` |
| 08 | 5 founding deepmind | `sources/08-5-founding-deepmind-en.md` | `chapters/08-5-founding-deepmind.md` |
| 09 | 6 atari | `sources/09-6-atari-en.md` | `chapters/09-6-atari.md` |
| 10 | 7 thiel trouble | `sources/10-7-thiel-trouble-en.md` | `chapters/10-7-thiel-trouble.md` |
| 11 | 8 get google | `sources/11-8-get-google-en.md` | `chapters/11-8-get-google.md` |
| 12 | 9 intuition | `sources/12-9-intuition-en.md` | `chapters/12-9-intuition.md` |
| 13 | 10 out of eden | `sources/13-10-out-of-eden-en.md` | `chapters/13-10-out-of-eden.md` |
| 14 | 11 p0 plus plus | `sources/14-11-p0-plus-plus-en.md` | `chapters/14-11-p0-plus-plus.md` |
| 15 | 12 the agent and the transformer | `sources/15-12-the-agent-and-the-transformer-en.md` | `chapters/15-12-the-agent-and-the-transformer.md` |
| 16 | 13 on language and nature | `sources/16-13-on-language-and-nature-en.md` | `chapters/16-13-on-language-and-nature.md` |
| 17 | 14 project mario | `sources/17-14-project-mario-en.md` | `chapters/17-14-project-mario.md` |
| 18 | 15 fermat for biology | `sources/18-15-fermat-for-biology-en.md` | `chapters/18-15-fermat-for-biology.md` |
| 19 | 16 the power and the glory | `sources/19-16-the-power-and-the-glory-en.md` | `chapters/19-16-the-power-and-the-glory.md` |
| 20 | 17 racegpt | `sources/20-17-racegpt-en.md` | `chapters/20-17-racegpt.md` |
| 21 | 18 we're cooked | `sources/21-18-we-re-cooked-en.md` | `chapters/21-18-we-re-cooked.md` |
| 22 | 19 step by step | `sources/22-19-step-by-step-en.md` | `chapters/22-19-step-by-step.md` |
| 23 | 20 comeback, and beyond | `sources/23-20-comeback--and-beyond-en.md` | `chapters/23-20-comeback--and-beyond.md` |
| 24 | epilogue turing's champion | `sources/24-epilogue-turing-s-champion-en.md` | `chapters/24-epilogue-turing-s-champion.md` |
| 25 | acknowledgments | `sources/25-acknowledgments-en.md` | `chapters/25-acknowledgments.md` |
| 26 | notes | `sources/26-notes-en.md` | `chapters/26-notes.md` |
| 27 | about the author | `sources/27-about-the-author-en.md` | `chapters/27-about-the-author.md` |

## قرارداد خروجی برای موتور `md-book` (قالب پاب‌لب)
- **فایل `00-meta.md` کاملاً قفل و نهایی است:** به هیچ وجه `00-meta.md` را ویرایش، بازنویسی یا حذف نکن. تغییرات تو فقط باید در `chapters/*.md` و `glossary.md` باشد.
- داخل فایل‌های `chapters/` هیچ YAML Frontmatter نگذار؛ تمام فایل‌های داخل `chapters/` به‌صورت خودکار و به ترتیب عددی در اپلیکیشن به هم متصل می‌شوند.
- **سلسله‌مراتب تیترها:** جداکننده بخش (در صورت وجود) با `:::part بخش اول` (بدون `#` داخل بلوک)؛ عنوان هر فصل، پیشگفتار، مقدمه، نتیجه‌گیری یا پیوست همیشه با `#` (`Heading 1`) تا هم در فهرست مطالب و هم در سرصفحه (Header) صفحات نمایش داده شود؛ تیتر اصلی داخل فصل با `##` (`Heading 2`)؛ زیرتیتر داخل فصل با `###` (`Heading 3`)؛ و در صورت نیاز به سطح چهارم از خط مستقل **بولد** (متن معمولی بولد) استفاده کن.
- **بلوک‌ها و المان‌ها:** نقل‌قول آغاز فصل با `:::epigraph`، نقل‌قول داخل متن با `>`، جداکننده صحنه با `---`، جدول با سینتکس استاندارد Markdown (و در صورت داشتن عنوان، یک خط قبلش `جدول: عنوان`)، و پاورقی‌ها با پیشوند شماره فصل (مثل `[^c1-1]`) تا بین فایل‌ها تداخل نکنند.
- **تصاویر:** تصاویر استخراج‌شده در `assets/` قرار دارند؛ مسیرهای تصویر موجود در فایل‌های منبع را به `![توضیح فارسی](assets/file.png)` اصلاح و ترجمه کن (پیشوند «شکل ۱» خودکار و به‌صورت سراسری ساخته می‌شود).

## گردش کار گیت و محدوده تغییرات
- **محدوده مجاز:** هیچ فایلی خارج از `workspace/the-infinity-machine/` را تغییر نده و به `00-meta.md` و فایل‌های `sources/` دست نزن.
- خروجی‌ها را تیکه‌تیکه (فصل‌به‌فصل) روی ریپوی فورک (`contrarianist/md-book`) ثبت و مرج کن، و در پایان یک **Pull Request** به مخزن اصلی (`aref-asadi/md-book`) ارسال کن.
