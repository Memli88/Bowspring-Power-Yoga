// Persian content: poses, limb notes, back type, muscles, sequence.
export const BACK = {
  normal: { fa: 'عادی', en: 'Normal', d: 'انحنای طبیعی کمر، بدون تأکید اضافه' },
  hero: { fa: 'هیرو', en: 'Hero', d: 'گودی کمر فعال (Untucked)، دنبالچه آزاد، قفسه سینه بالا و باز' },
  taco: { fa: 'تاکو', en: 'Taco', d: 'کمر گرد و لگن زیر (Tucked)؛ فرم C شکل، فقط به‌صورت کنترل‌شده' },
  halo: { fa: 'هالو', en: 'Halo', d: 'کمان حلقوی دنده‌ها: خم جانبی/پیچش دور محور ستون فقرات' },
};
export const MUSCLE_FA = {
  gmax: 'سرینی بزرگ', gmed: 'سرینی میانی', quad: 'چهارسر ران', ham: 'همسترینگ', add: 'نزدیک‌کننده‌ها', calf: 'ساق (دوقلو/نعلی)', tib: 'ظنبوبی قدامی',
  foot: 'عضلات کف پا/فاشیای پلانتار', erec: 'ایرکتور اسپاینه', mult: 'مولتی‌فیدوس', obl: 'مایل‌ها (پهلو)', serr: 'سراتوس قدامی', lat: 'لاتیسموس',
  trap: 'ذوزنقه', pec: 'سینه‌ای', delt: 'دلتوئید', tri: 'سه‌سر بازو', bic: 'دوسر بازو', fore: 'ساعد', cuff: 'روتیتور کاف',
  rect: 'راست شکمی', tva: 'عرضی شکم (TvA)', pelv: 'کف لگن', diaph: 'دیافراگم',
};
export const BAND_FA = ['مولا بندا (ریشه)', 'اودیانا بندا (دیافراگم)', 'جالاندهارا بندا (گلو)', 'ماها بندا (یکپارچه)'];
export const SECTIONS = {
  warm: 'گرم‌کردن و فعال‌سازی', A: 'سیکل A: ثبات پا', B: 'سیکل B: تعادل جانبی', peak: 'اوج: هسته و وارونگی', cool: 'سردکردن و ادغام',
};
// id -> {fa,en, cues[], hand:{R,L}, foot:{R,L}, back, mus{}, band[4], hold, breath[in,hold,out], backNote}
// Notes for R/L are written for the RIGHT-lead pose; the mirrored (left) version swaps them automatically.
export const POSES = {
  seedKata: { fa: 'کاتا بذر', en: 'Seed Kata', sec: 'warm', hold: 20, back: 'hero',
    cues: ['چهاردست‌وپا، دست‌ها گنبدی زیر شانه، پنجه‌ها تا‌شده روی زمین.', 'دم: لگن به عقب و بالا (Bloom) و قفسه پر. بازدم: زانوها ۲ سانتی‌متر از زمین جدا (Hovering Cat).', '۵ نبض آرام در حالت شناور.'],
    hand: { R: 'تکیه‌گاه: گنبدی، پاشنه‌ی دست فعال و انگشتان کمی خم', L: 'تکیه‌گاه: گنبدی، پاشنه‌ی دست فعال و انگشتان کمی خم' },
    foot: { R: 'پنجه تا‌شده (Toe-tuck)، پاشنه بالا، زانو شناور', L: 'پنجه تا‌شده (Toe-tuck)، پاشنه بالا، زانو شناور' },
    mus: { gmax: .35, quad: .4, ham: .25, erec: .45, tva: .55, serr: .6, tri: .5, delt: .45, cuff: .5, fore: .6, foot: .65, pelv: .5, diaph: .4, rect: .35 }, band: [.5, .3, 0, .2] },
  crouchingCat: { fa: 'گربه دولا (Crouching Cat)', en: 'True Bowspring Crouching Cat', sec: 'warm', hold: 20, back: 'hero',
    cues: ['نه گربه‌ی گرد و نه سگ سرپایین با کمر صاف؛ ستون فقرات موجی پیوسته (S).', 'لگن آنتاک، سرینی شکوفا، زانوها عمیقاً خم و فنری، پاشنه‌ها بالا.', 'دست‌ها گنبدی، بازوها زمین را به جلو-بالا هل می‌دهند، کتف‌ها پهن (بال‌ها).'],
    hand: { R: 'تکیه‌گاه: گنبدی، بازو بلند با هل به جلو-بالا، مچ اکستنشن عمیق', L: 'تکیه‌گاه: گنبدی، بازو بلند با هل به جلو-بالا، مچ اکستنشن عمیق' },
    foot: { R: 'روی توپ پا، پاشنه بالا (پلانتارفلکشن)، زانو خم و رو به جلو/کمی بیرون', L: 'روی توپ پا، پاشنه بالا (پلانتارفلکشن)، زانو خم و رو به جلو/کمی بیرون' },
    mus: { gmax: .8, gmed: .5, ham: .75, quad: .6, calf: .5, erec: .7, serr: .8, tri: .6, delt: .6, cuff: .7, tva: .6, pelv: .6, lat: .5, trap: .4, fore: .6, foot: .7, tib: .2 }, band: [.6, .4, .2, .5] },
  catWave: { fa: 'موج گربه به جلو', en: 'Crouching Cat Pulse (forward wave)', sec: 'warm', hold: 16, back: 'hero', breath: [2, 0, 2],
    cues: ['با هر بازدم با فشار پنجه‌ها تنه را مثل پلانک نرم (زانو خم) به جلو موج بدهید.', 'با دم به عقب برگردید؛ ۸ دور موجی پیوسته.'],
    hand: { R: 'تکیه‌گاه: گنبدی، شانه روی مچ', L: 'تکیه‌گاه: گنبدی، شانه روی مچ' },
    foot: { R: 'روی توپ پا، پاشنه بالا، زانو خم', L: 'روی توپ پا، پاشنه بالا، زانو خم' },
    mus: { gmax: .5, quad: .6, ham: .4, calf: .6, erec: .55, serr: .85, tri: .7, delt: .7, cuff: .6, tva: .7, rect: .5, fore: .7, foot: .6, pelv: .4 }, band: [.4, .5, 0, .3] },
  serviceArms: { fa: 'بازوهای خدمتگزار (Service Arms)', en: 'Service Arms', sec: 'warm', hold: 18, back: 'hero',
    cues: ['دوزانو، بازوها کنار بدن، آرنج ۹۰ درجه، کف دست‌ها رو به بالا (گنبد).', 'کتف‌ها به طرفین باز، دنده‌های بالایی بالا کشیده.'],
    hand: { R: 'آزاد: کف دست بالا، گنبدی، مچ کمی اکستنشن', L: 'آزاد: کف دست بالا، گنبدی، مچ کمی اکستنشن' },
    foot: { R: 'پنجه تا‌شده روی زمین، دوزانو', L: 'پنجه تا‌شده روی زمین، دوزانو' },
    mus: { delt: .4, cuff: .6, trap: .45, serr: .5, erec: .5, tva: .5, bic: .3, fore: .4, gmax: .4, pelv: .5, diaph: .5 }, band: [.5, .4, .2, .3] },
  ecstasyArms: { fa: 'بازوهای وجد (Ecstasy Arms)', en: 'Ecstasy Arms (V)', sec: 'warm', hold: 18, back: 'hero',
    cues: ['دست‌ها از جلو به بالای سر با زاویه V، قفسه سینه همچنان پهن و پر.', 'شانه‌ها به سمت گوش جمع نشوند.'],
    hand: { R: 'آزاد: بالای سر، انگشتان باز، کف رو به داخل/جلو', L: 'آزاد: بالای سر، انگشتان باز، کف رو به داخل/جلو' },
    foot: { R: 'پنجه تا‌شده روی زمین', L: 'پنجه تا‌شده روی زمین' },
    mus: { delt: .6, trap: .55, serr: .6, cuff: .55, tri: .45, erec: .6, gmax: .45, tva: .5, pelv: .5, diaph: .6, lat: .3 }, band: [.5, .5, .3, .5] },
  springStep: { fa: 'گام فنری (Spring Step / Lizard)', en: 'Crouching Cat → Spring Step', sec: 'A', hold: 14, back: 'hero',
    cues: ['با بازدم، بی‌صدا پای راست را کنار دست راست بگذارید (لانج پایین، زانوی عقب خم و فعال).', 'لگن آنتاک، بدون توک.'],
    hand: { R: 'تکیه‌گاه: گنبدی، کنار داخل پا', L: 'تکیه‌گاه: گنبدی' }, foot: { R: 'کف پا صاف روی زمین، پنجه کمی بیرون، زانو خم', L: 'روی توپ پا، پاشنه بالا، زانوی عقب خم و شناور' },
    mus: { gmax: [.8, .5], quad: [.7, .5], ham: [.5, .4], add: [.6, .3], calf: [.3, .5], erec: .6, tva: .6, serr: .6, tri: .5, delt: .5, pelv: .5, foot: [.3, .7] }, band: [.6, .4, 0, .4] },
  lowBowLunge: { fa: 'لانج کمانی پایین (Low Bow Lunge)', en: 'Low Bow Lunge', sec: 'A', hold: 30, back: 'hero',
    cues: ['دست‌ها Seed/Service به سمت بالا و جلو.', 'پاشنه‌ی پای جلو را محکم به زمین فشار و به عقب بکشید (Dig & Drag) تا زنجیره‌ی خلفی فعال شود.', 'مکث: ۳ تنفس عمیق.'],
    hand: { R: 'آزاد: آرنج خم، کف بالا، گنبدی', L: 'آزاد: آرنج خم، کف بالا، گنبدی' }, foot: { R: 'کف پا صاف؛ پاشنه دیگ‌اند‌دراگ به عقب، زانو روی مچ', L: 'روی توپ پا، پاشنه بالا، زانو خم و فعال' },
    mus: { gmax: [.9, .5], ham: [.85, .4], quad: [.6, .55], add: [.5, .3], erec: .65, tva: .6, delt: .4, cuff: .5, trap: .4, calf: [.3, .5], foot: [.4, .6], pelv: .6 }, band: [.7, .5, .1, .5] },
  twistedCatLunge: { fa: 'لانج پیچشی گربه', en: 'Twisted Cat Lunge', sec: 'A', hold: 24, back: 'halo',
    cues: ['دست چپ گنبدی روی زمین؛ دست راست به سمت سقف و بعد پشت سر (Ecstasy Hand).', 'با دم دنده‌های پایینی پر و با بازدم پیچش عمیق‌تر؛ گودی کمر حفظ شود.'],
    hand: { R: 'آزاد: به سقف، انگشتان باز، کف رو به جلو', L: 'تکیه‌گاه: گنبدی، زیر شانه' }, foot: { R: 'کف پا صاف، زانو بیرون و خم', L: 'روی توپ پا، پاشنه بالا، زانوی عقب فعال' },
    mus: { obl: [.8, .8], serr: [.7, .5], gmax: [.7, .5], quad: [.6, .5], ham: [.4, .3], erec: .6, mult: .7, tva: .65, delt: [.6, .4], cuff: [.6, .5], pec: [.5, .2], pelv: .5, diaph: .5 }, band: [.5, .6, .2, .4] },
  risingBow: { fa: 'کمان برخیزان / لانج بالا', en: 'Rising Bow / High Lunge', sec: 'A', hold: 24, back: 'hero', breath: [2, 0, 2],
    cues: ['تنه را با قدرت از روی لگن بلند کنید؛ هر دو زانو خم و فنری، لگن باز (Untucked).', 'بازوها مورب به جلو-بالا. ۵ نبض ریز و قدرتمند.'],
    hand: { R: 'آزاد: مورب بالا-جلو، انگشتان باز', L: 'آزاد: مورب بالا-جلو، انگشتان باز' }, foot: { R: 'کف پا صاف، زانو خم', L: 'روی توپ پا، پاشنه بالا، زانو خم' },
    mus: { gmax: [.85, .6], quad: [.8, .65], ham: [.5, .4], calf: [.4, .55], erec: .7, tva: .65, delt: .6, trap: .5, serr: .55, cuff: .5, tri: .4, pelv: .6, diaph: .5 }, band: [.7, .6, .2, .5] },
  wideStance: { fa: 'جنگجوی کمانی (Wide Stance)', en: 'Bowspring Warrior / Wide Stance', sec: 'B', hold: 20, back: 'hero',
    cues: ['از لانج بالا، پای عقب را ۴۵ درجه بچرخانید؛ زانوها خم.', 'وزن روی لبه‌های بیرونی پاها؛ بازوها بال (Wings): آرنج ۹۰ درجه، دست‌ها گنبدی.'],
    hand: { R: 'آزاد: بال، آرنج ۹۰°، کف رو به جلو، انگشتان باز', L: 'آزاد: بال، آرنج ۹۰°، کف رو به جلو، انگشتان باز' }, foot: { R: 'کف پا صاف، پنجه جلو، زانو روی مچ', L: 'کف پا صاف، ۴۵° بیرون، زانو هم‌راستای پنجه' },
    mus: { gmax: [.7, .65], gmed: [.7, .75], quad: [.75, .7], add: [.5, .55], calf: .4, tib: [.3, .4], erec: .6, tva: .55, delt: .6, cuff: .6, trap: .55, serr: .6, tri: .4, foot: .5, pelv: .5 }, band: [.6, .5, .1, .4] },
  sideBow: { fa: 'کمان جانبی (Side Bow)', en: 'Side Bow', sec: 'B', hold: 30, back: 'halo',
    cues: ['دست جلو روی ران (یا در هوا)، دست عقب با قوس بلند بالای سر.', 'پهلو را باز کنید و دنده‌های پایین را بالا لیفت دهید (جلوگیری از افتادن وزن روی کمر). مکث: ۳ تنفس.'],
    hand: { R: 'آزاد: روی ران/کنار پا', L: 'آزاد: قوس بالای سر، انگشتان باز' }, foot: { R: 'کف پا صاف، زانو خم', L: 'کف پا صاف، ۴۵° بیرون' },
    mus: { obl: [.55, .85], serr: .55, lat: [.4, .7], gmed: [.75, .7], quad: [.65, .65], erec: .6, mult: .5, tva: .65, delt: [.35, .65], trap: .45, cuff: .5, pelv: .5, diaph: .6 }, band: [.6, .6, .1, .4] },
  infinityBalance: { fa: 'تعادل بی‌نهایت / نیم‌ماه کمانی', en: 'Half Moon Bow / Infinity Balance', sec: 'B', hold: 12, back: 'halo',
    cues: ['وزن روی پای جلو (راست)؛ دست راست گنبدی روی زمین (یا آجر)، پای چپ با زانوی خم و کف پای فعال بالا.', 'قفسه سینه کاملاً باز و رو به کنار. مکث ایزومتریک ۵ ثانیه.'],
    hand: { R: 'تکیه‌گاه: گنبدی روی زمین/آجر', L: 'آزاد: به سقف، انگشتان باز' }, foot: { R: 'کف پا صاف، زانو نرم', L: 'در هوا: زانو خم، کف پا فعال (پلانتار)' },
    mus: { gmax: [.85, .75], gmed: [.85, .55], ham: [.6, .6], quad: [.5, .35], calf: [.5, .3], obl: [.5, .75], erec: .7, mult: .6, tva: .7, delt: [.5, .6], cuff: .6, foot: [.7, .3], pelv: .6 }, band: [.7, .6, .2, .5] },
  hopWide: { fa: 'جهش عریض (Hop Wide)', en: 'Hop Wide', sec: 'B', hold: 6, back: 'hero', breath: [2, 0, 2],
    cues: ['پرش نرم و کوتاه با زانوهای خم به بیرون (عرض مت)؛ ضربه را فاشیا جذب کند.'],
    hand: { R: 'تکیه‌گاه: گنبدی', L: 'تکیه‌گاه: گنبدی' }, foot: { R: 'روی توپ پا، زانو به بیرون', L: 'روی توپ پا، زانو به بیرون' },
    mus: { gmax: .7, gmed: .7, quad: .65, add: .6, calf: .6, foot: .75, erec: .6, tva: .6, serr: .7, tri: .5, delt: .5, pelv: .5 }, band: [.5, .4, 0, .3] },
  hopNarrow: { fa: 'جهش باریک (Hop Narrow)', en: 'Hop Narrow', sec: 'B', hold: 6, back: 'hero', breath: [2, 0, 2],
    cues: ['زانوها و پاها به داخل؛ فرود بی‌صدا و فنری.'],
    hand: { R: 'تکیه‌گاه: گنبدی', L: 'تکیه‌گاه: گنبدی' }, foot: { R: 'روی توپ پا، زانو داخل', L: 'روی توپ پا، زانو داخل' },
    mus: { gmax: .7, quad: .7, add: .5, calf: .65, foot: .75, ham: .5, erec: .6, tva: .6, serr: .7, tri: .5, delt: .5, pelv: .5 }, band: [.5, .4, 0, .3] },
  sidePlankBow: { fa: 'پلانک جانبی کمانی', en: 'Twisted Cat to Side Plank Bow', sec: 'peak', hold: 24, back: 'halo',
    cues: ['وزن روی دست چپ و لبه‌ی بیرونی پای چپ؛ لگن را با قدرت به سقف لیفت دهید (Side Bow).', 'دست راست با قوس بالای سر. چالش: ۳ بار لگن را نزدیک زمین ببرید و پمپ کنید.'],
    hand: { R: 'آزاد: قوس بالای سر', L: 'تکیه‌گاه: گنبدی، انگشتان به جلو' }, foot: { R: 'کف پا صاف جلوی پای دیگر (پایه‌ی کمکی)', L: 'لبه‌ی بیرونی پا (چاقویی)، مچ ثابت' },
    mus: { obl: [.7, .95], gmed: [.7, .9], erec: .6, mult: .6, tva: .8, serr: [.6, .85], delt: [.5, .8], cuff: [.5, .8], tri: [.3, .6], fore: [.3, .6], quad: .45, add: [.3, .6], pelv: .6 }, band: [.7, .7, .1, .6] },
  blueMoonPrep: { fa: 'آماده‌سازی وارونگی (Blue Moon)', en: 'Blue Moon / Inversion Prep', sec: 'peak', hold: 18, back: 'hero',
    cues: ['پاشنه‌ها بالا، لگن بالای شانه‌ها (زانوها هنوز خم!).', '۳ تا ۵ ضربه‌ی کوچک و کنترل‌شده (L-hop) با حفظ قوس کمر و دنده‌های پر.'],
    hand: { R: 'تکیه‌گاه: گنبدی، بازو مستقیم زیر شانه', L: 'تکیه‌گاه: گنبدی، بازو مستقیم زیر شانه' }, foot: { R: 'روی توپ پا، پاشنه بالا، زانو نرم', L: 'روی توپ پا، پاشنه بالا، زانو نرم' },
    mus: { delt: .8, cuff: .8, serr: .85, trap: .6, tri: .7, fore: .8, tva: .8, rect: .6, erec: .6, gmax: .55, quad: .5, calf: .6, foot: .7, pelv: .6, diaph: .6 }, band: [.7, .7, .3, .7] },
  humbleCat: { fa: 'گربه متواضع (Humble Cat)', en: 'Humble Cat', sec: 'cool', hold: 50, back: 'hero',
    cues: ['زانوها به عرض مت، سینه بین بازوها به سمت زمین؛ اجازه ندهید کمر صاف شود (لگن بالا و عقب).', '۵ تنفس آرام و عمیق به سمت دنده‌های پشتی.'],
    hand: { R: 'تکیه‌گاه: گنبدی، دور از بدن', L: 'تکیه‌گاه: گنبدی، دور از بدن' }, foot: { R: 'پنجه تا‌شده، زانو بیرون', L: 'پنجه تا‌شده، زانو بیرون' },
    mus: { erec: .45, lat: .5, ham: .35, gmax: .4, delt: .35, tri: .3, cuff: .35, diaph: .3, add: .4, foot: .4 }, band: [.2, .1, 0, .1] },
  gluteBridge: { fa: 'پل کمری موجی', en: 'Supine Bow / Glute Bridge Wave', sec: 'cool', hold: 36, back: 'taco', breath: [4, 0, 4],
    cues: ['به پشت؛ با هر دم استخوان لگن را با فشار پاشنه‌ها بالا ببرید (بدون سفت‌کردن گردن و فک).', 'با بازدم آرام پایین؛ ۴ بار بسیار نرم.'],
    hand: { R: 'تکیه‌گاه: کف دست روی زمین کنار بدن', L: 'تکیه‌گاه: کف دست روی زمین کنار بدن' }, foot: { R: 'کف پا صاف، پاشنه نزدیک لگن', L: 'کف پا صاف، پاشنه نزدیک لگن' },
    mus: { gmax: .85, ham: .75, quad: .4, erec: .55, tva: .5, pelv: .6, add: .35, calf: .25, foot: .3 }, band: [.7, .3, 0, .3] },
  twistRest: { fa: 'پیچ ملایم', en: 'Supine Twist', sec: 'cool', hold: 30, back: 'halo', breath: [4, 2, 6],
    cues: ['زانوها خم و کنار هم به یک سمت رها شوند؛ شانه‌ها روی زمین.'],
    hand: { R: 'آزاد: روی زمین، کف رو به بالا (T)', L: 'آزاد: روی زمین، کف رو به بالا (T)' }, foot: { R: 'در هوا: آویزان، مچ آزاد', L: 'در هوا: آویزان، مچ آزاد' },
    mus: { obl: [.35, .45], erec: .25, mult: .3, gmed: .3, add: .25, diaph: .25, pelv: .2 }, band: [.1, .1, 0, 0] },
  savasana: { fa: 'شاوآسانای فعال', en: 'Active Savasana', sec: 'cool', hold: 150, back: 'normal', breath: [4, 0, 8],
    cues: ['۲ تا ۳ دقیقه دراز بکشید؛ بالش/آجر کوچک زیر زانوها تا انحنای طبیعی کمر حفظ شود.'],
    hand: { R: 'کف دست بالا، انگشتان نرم', L: 'کف دست بالا، انگشتان نرم' }, foot: { R: 'پاشنه روی زمین، پنجه رها به بیرون (دورسی‌فلکشن ملایم)', L: 'پاشنه روی زمین، پنجه رها به بیرون (دورسی‌فلکشن ملایم)' },
    mus: { diaph: .25, pelv: .1 }, band: [0, 0, 0, 0] },
};
const R = 'R', L = 'L';
// sequence of [poseId, side|null, repeatGroup]
export const SEQ = (() => {
  const s = []; const add = (id, side) => s.push({ id, side });
  ['seedKata', 'crouchingCat', 'catWave', 'serviceArms', 'ecstasyArms'].forEach((i) => add(i));
  for (const sd of [R, L]) {
    add('crouchingCat'); ['springStep', 'lowBowLunge', 'twistedCatLunge', 'risingBow'].forEach((i) => add(i, sd));
    ['wideStance', 'sideBow', 'infinityBalance'].forEach((i) => add(i, sd)); add('hopWide'); add('hopNarrow');
  }
  add('crouchingCat'); add('sidePlankBow', R); add('crouchingCat'); add('sidePlankBow', L); add('crouchingCat'); add('blueMoonPrep');
  add('humbleCat'); add('gluteBridge'); add('twistRest', R); add('twistRest', L); add('savasana');
  return s;
})();
