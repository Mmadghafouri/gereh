/**
 * Text of each page, in both languages. The English is copied exactly from legacy/build.mjs; the
 * Persian has the same shape, which TypeScript checks.
 */
import { formatNumber, inLangs } from './lang';

const countEn = (n: number) => formatNumber(n, 'en');
const countFa = (n: number) => formatNumber(n, 'fa');

export const collectionPage = inLangs({
  en: {
    heading: 'Four designs, four dyes',
    lede: 'Every carpet here can be knotted in madder, indigo, turquoise or weld gold. Choose one to see it up close.',
    band: {
      heading: 'A carpet is best judged underfoot.',
      text: 'Viewings are by appointment.',
      link: { href: '/visit', label: 'Arrange a visit' },
    },
    seeCarpet: (name: string) => `See ${name}`,
  },
  fa: {
    heading: 'چهار طرح، چهار رنگ',
    lede: 'هر فرشِ این‌جا را می‌شود با روناس، نیل، فیروزه‌ای یا اسپرک طلایی بافت. یکی را انتخاب کنید تا از نزدیک ببینید.',
    band: {
      heading: 'فرش را باید زیر پا سنجید.',
      text: 'بازدید با وقت قبلی است.',
      link: { href: '/visit', label: 'هماهنگی بازدید' },
    },
    seeCarpet: (name: string) => `دیدن ${name}`,
  },
});

export const carpetPage = inLangs({
  en: {
    title: (name: string) => `Gereh ${name}`,
    carpetLabel: (name: string, town: string) => `${name} carpet, ${town}`,
    hint: 'Move over the carpet, or tap it, to look at the knots.',
    visitLink: { href: '/visit', label: 'Arrange a visit' },
    facts: { design: 'Design', size: 'Size', knots: 'Knots drawn' },
    /** The "Knots drawn" fact, counted as the demo counts them. */
    knotCount: (across: number, down: number) =>
      `${countEn(across)} across, ${countEn(down)} down, ${countEn(across * down)} in all`,
    upClose: 'Up close',
    /** The three close crops. Field and center take their text from the carpet. */
    crops: {
      border: {
        title: 'Border',
        label: 'The corner of the border',
        text: 'A wide main band between two narrow guards, with rosettes and palmettes taking turns.',
      },
      field: { title: 'Field', label: 'Part of the field' },
      centre: { title: 'Center', label: 'The center of the carpet' },
    },
    room: {
      heading: 'In a room of 4 by 5 meters',
      lede: 'Drawn to scale from above, with the carpet in the middle of the floor.',
      label: (name: string) => `${name} to scale in a room 4 by 5 meters`,
      width: '4 m',
      length: '5 m',
    },
    collectionLink: 'The collection',
  },
  fa: {
    title: (name: string) => `گره | ${name}`,
    carpetLabel: (name: string, town: string) => `فرش ${name}، ${town}`,
    hint: 'نشانگر را روی فرش ببرید یا آن را لمس کنید تا گره‌ها را ببینید.',
    visitLink: { href: '/visit', label: 'هماهنگی بازدید' },
    facts: { design: 'طرح', size: 'اندازه', knots: 'گره‌های کشیده‌شده' },
    knotCount: (across: number, down: number) =>
      `${countFa(across)} در عرض، ${countFa(down)} در طول، روی هم ${countFa(across * down)}`,
    upClose: 'از نزدیک',
    crops: {
      border: {
        title: 'حاشیه',
        label: 'گوشهٔ حاشیه',
        text: 'حاشیهٔ پهن اصلی میان دو حاشیهٔ باریک، با گل‌های گرد و شاه‌عباسی‌هایی که یکی‌درمیان می‌آیند.',
      },
      field: { title: 'زمینه', label: 'بخشی از زمینه' },
      centre: { title: 'مرکز', label: 'مرکز فرش' },
    },
    room: {
      heading: 'در اتاقی ۴ در ۵ متر',
      lede: 'از بالا و به مقیاس کشیده شده، با فرش در میانهٔ کف.',
      label: (name: string) => `${name} به مقیاس، در اتاقی ۴ در ۵ متر`,
      width: '۴ متر',
      length: '۵ متر',
    },
    collectionLink: 'مجموعه',
  },
});

export const craftPage = inLangs({
  en: {
    heading: 'One knot, then the next',
    lede: 'A pile carpet grows from the bottom of the loom upward, one row of knots at a time. Move the slider to weave this one.',
    weaveLabel: 'Weave the carpet',
    loomLabel: 'A carpet on the loom, partly woven, with warp threads above it',
    /** The slider's label, worked out as the demo does, with thousands separators. */
    rowCount: (row: number, rows: number, knots: number) =>
      `Row ${countEn(row)} of ${countEn(rows)}, ${countEn(knots)} knots tied`,
    knotsHeading: 'Two ways to tie it',
    knots: {
      symmetric: {
        title: 'Symmetric',
        label: 'Symmetric knot, seen from the end of the warps',
        text: 'The yarn crosses over both warps and its two ends come up together between them. Also called the Turkish knot. It is usual in Tabriz and Heriz.',
      },
      asymmetric: {
        title: 'Asymmetric',
        label: 'Asymmetric knot, seen from the end of the warps',
        text: 'The yarn goes right around one warp and only behind its neighbor. Also called the Persian knot. It is usual in Kashan and Qom.',
      },
    },
    knotsNote:
      'Both drawings look along the warps, which show as pale circles. The pile is at the top.',
    dyesLabel: 'Dyes',
    stepsHeading: 'From fleece to floor',
    band: {
      heading: 'Wool, root, leaf and patience.',
      text: 'See what they become.',
      link: { href: '/collection', label: 'The collection' },
    },
  },
  fa: {
    heading: 'یک گره، سپس گرهٔ بعد',
    lede: 'فرش پرزدار از پایین دار رو به بالا رشد می‌کند، هر بار یک ردیف گره. لغزنده را حرکت دهید تا این یکی را ببافید.',
    weaveLabel: 'بافتن فرش',
    loomLabel: 'فرشی نیمه‌بافته روی دار، با نخ‌های تار بالای آن',
    rowCount: (row: number, rows: number, knots: number) =>
      `ردیف ${countFa(row)} از ${countFa(rows)}، ${countFa(knots)} گره زده شده`,
    knotsHeading: 'دو راه گره زدن',
    knots: {
      symmetric: {
        title: 'متقارن',
        label: 'گره متقارن، دیده از سر تارها',
        text: 'نخ از روی هر دو تار می‌گذرد و دو سرش با هم میان آن‌ها بالا می‌آید. به آن گره ترکی هم می‌گویند. در تبریز و هریس رایج است.',
      },
      asymmetric: {
        title: 'نامتقارن',
        label: 'گره نامتقارن، دیده از سر تارها',
        text: 'نخ دور یک تار کامل می‌چرخد و فقط از پشت تار کناری می‌گذرد. به آن گره فارسی هم می‌گویند. در کاشان و قم رایج است.',
      },
    },
    knotsNote:
      'هر دو تصویر در امتداد تارها نگاه می‌کنند و تارها دایره‌هایی کم‌رنگ‌اند. پرز در بالاست.',
    dyesLabel: 'رنگ‌ها',
    stepsHeading: 'از پشم تا کف خانه',
    band: {
      heading: 'پشم، ریشه، برگ و صبر.',
      text: 'ببینید چه از آن‌ها ساخته می‌شود.',
      link: { href: '/collection', label: 'مجموعه' },
    },
  },
});

export const townsPage = inLangs({
  en: {
    heading: 'Four towns',
    lede: 'Persian designs carry the names of the places that made them known.',
    mapLabel: 'Tabriz and Heriz lie in the northwest of Iran. Qom and Kashan lie south of Tehran.',
    /** The note under the map, with the distance rounded to tens of kilometers. */
    mapNote: (km: number) =>
      `Placed by latitude and longitude. Tabriz to Kashan is about ${km} km in a straight line.`,
    seeCarpet: (name: string) => `See ${name}`,
    cropLabel: (name: string) => `Detail of the ${name} carpet`,
    band: {
      heading: 'The knot stayed the same.',
      text: 'How a carpet is made, row by row.',
      link: { href: '/craft', label: 'The craft' },
    },
  },
  fa: {
    heading: 'چهار شهر',
    lede: 'طرح‌های ایرانی نام جاهایی را دارند که آن‌ها را شناساندند.',
    mapLabel: 'تبریز و هریس در شمال غرب ایران‌اند. قم و کاشان در جنوب تهران.',
    mapNote: (km: number) =>
      `جاها بر پایهٔ طول و عرض جغرافیایی گذاشته شده‌اند. تبریز تا کاشان در خط مستقیم حدود ${countFa(km)} کیلومتر است.`,
    seeCarpet: (name: string) => `دیدن ${name}`,
    cropLabel: (name: string) => `جزئی از فرش ${name}`,
    band: {
      heading: 'گره همان ماند.',
      text: 'فرش چگونه ساخته می‌شود، ردیف به ردیف.',
      link: { href: '/craft', label: 'بافت فرش' },
    },
  },
});

export const carePage = inLangs({
  en: {
    heading: 'Made to outlive the house',
    lede: 'A hand-knotted carpet asks for little, as long as it gets it regularly.',
    band: {
      heading: 'Test first, on the back.',
      text: 'Press a damp white cloth on a hidden corner. If any color comes off, stop and take the carpet to a washer.',
    },
    spillsHeading: 'When something spills',
    columns: { spill: 'Spill', todo: 'What to do' },
    note: 'Avoid steam cleaners, bleach and strong detergents. For a full wash, use someone who washes hand-knotted wool carpets.',
  },
  fa: {
    heading: 'ساخته شده تا از خانه بیشتر بماند',
    lede: 'فرش دستباف چیز زیادی نمی‌خواهد، به شرط آن‌که مرتب به آن برسید.',
    band: {
      heading: 'اول پشت فرش را امتحان کنید.',
      text: 'پارچهٔ سفید نمداری را روی گوشه‌ای پنهان فشار دهید. اگر رنگی پس داد، دست نگه دارید و فرش را به قالیشویی ببرید.',
    },
    spillsHeading: 'وقتی چیزی می‌ریزد',
    columns: { spill: 'آنچه ریخته', todo: 'چه باید کرد' },
    note: 'از بخارشو، سفیدکننده و شوینده‌های قوی دوری کنید. برای شستشوی کامل، فرش را به کسی بسپارید که فرش پشمی دستباف می‌شوید.',
  },
});

export const visitPage = inLangs({
  en: {
    heading: 'Come and walk on one',
    lede: 'Viewings by appointment.',
    formHeading: 'Write to us',
    fields: {
      name: 'Your name',
      carpet: 'Carpet',
      when: 'A good day and time',
      room: 'Room size',
      note: 'Anything else',
      message: 'Your message',
      // Added in F12, with the dye field and real sending.
      email: 'Email',
      dye: 'Dye',
    },
    placeholders: { when: 'Thursday afternoon', room: '4 by 5 meters' },
    notSure: 'Not sure yet',
    carpetOption: (name: string, town: string) => `${name}, ${town}`,
    copy: 'Copy message',
    send: 'Send request',
    demoNote: 'This is a design demo: no one will write back. Requests are deleted after 30 days.',
    errors: {
      name: 'Please write your name.',
      email: 'Please write a valid email address.',
      tooLong: (max: number) => `Please keep this under ${max} characters.`,
    },
    sendFailed:
      'Your request could not be sent. Copy the message and send it to the address above.',
    thanks: (name: string) => `Thank you, ${name}. Your request is saved.`,
    sendAnother: 'Send another',
    copied: 'Copied. Paste it into an email to the address on this page.',
    copyFailed: 'Select the text above and copy it.',
    band: {
      heading: 'Measure the floor first.',
      text: 'Note the length and width of the room, and where doors swing. Bring a photo in daylight, so the color can be matched to the light you live in.',
    },
  },
  fa: {
    heading: 'بیایید و روی یکی قدم بزنید',
    lede: 'بازدید با وقت قبلی.',
    formHeading: 'برایمان بنویسید',
    fields: {
      name: 'نام شما',
      carpet: 'فرش',
      when: 'روز و ساعت مناسب',
      room: 'اندازهٔ اتاق',
      note: 'توضیح دیگر',
      message: 'پیام شما',
      email: 'ایمیل',
      dye: 'رنگ',
    },
    placeholders: { when: 'پنجشنبه بعدازظهر', room: '۴ در ۵ متر' },
    notSure: 'هنوز مطمئن نیستم',
    carpetOption: (name: string, town: string) => `${name}، ${town}`,
    copy: 'کپی پیام',
    send: 'ارسال درخواست',
    demoNote: 'این یک نمونهٔ طراحی است و کسی پاسخ نمی‌دهد. درخواست‌ها پس از ۳۰ روز پاک می‌شوند.',
    errors: {
      name: 'لطفاً نامتان را بنویسید.',
      email: 'لطفاً یک نشانی ایمیل درست بنویسید.',
      tooLong: (max: number) => `لطفاً کمتر از ${countFa(max)} نویسه بنویسید.`,
    },
    sendFailed: 'درخواستتان فرستاده نشد. پیام را کپی کنید و به نشانی بالا بفرستید.',
    thanks: (name: string) => `سپاس، ${name}. درخواستتان ذخیره شد.`,
    sendAnother: 'ارسال درخواستی دیگر',
    copied: 'کپی شد. آن را در ایمیلی به نشانی همین صفحه بچسبانید.',
    copyFailed: 'متن بالا را انتخاب و کپی کنید.',
    band: {
      heading: 'اول کف اتاق را اندازه بگیرید.',
      text: 'طول و عرض اتاق و جای باز شدن درها را یادداشت کنید. عکسی در نور روز بیاورید تا رنگ با نوری که در آن زندگی می‌کنید جور شود.',
    },
  },
});

/** Where the home page camera looks. The first two are also the two scenes. */
export const viewIds = ['yard', 'room', 'carpet', 'weave'] as const;
export type ViewId = (typeof viewIds)[number];

export const homePage = inLangs({
  en: {
    /** The hero's own header links. Wide screens add the four pages; phones show More instead. */
    nav: {
      carpets: { href: '#carpets', label: 'Carpets' },
      visit: { href: '#visit', label: 'Visit' },
      more: { href: '#pages', label: 'More' },
    },
    heading: 'Woven since the age of kings',
    text: 'Persian carpets, knotted by hand.',
    viewsLabel: 'View',
    views: { yard: 'The yard', room: 'The room', carpet: 'The carpet', weave: 'The weave' },
    /** The text alternatives of the two scenes, and of the drawn carpet shown without WebGL. */
    scenes: {
      yard: 'A 3D Persian courtyard with a turquoise pool. A grandmother drinks tea on a wooden takht, children play around the water, and a carpet unrolls in front of them. Use the left and right arrow keys to look around.',
      room: 'A 3D room in a Persian house, with carved wooden columns, colored glass windows, tiled walls, mirror-work niches, brass lanterns and a samovar, where a carpet unrolls across the floor. Use the left and right arrow keys to look around.',
      flat: 'A Persian carpet',
    },
    loom: {
      lines: ['Empires rose and fell around the loom.', 'The knot stayed the same.'],
      text: 'Wool, root, leaf and patience. Each carpet takes a weaver many months, and is made to outlive the house it enters.',
    },
    carpets: {
      heading: 'Four carpets',
      caption: 'Shown to scale. Choose one to lay it down.',
    },
    visit: {
      heading: 'Come and walk on one',
      text: 'See the carpets in person. Viewings are by appointment.',
      link: { href: '/visit', label: 'Plan a visit' },
    },
    pagesLabel: 'All pages',
    /** The page list at the bottom: the visit page is "Plan a visit" here. */
    visitPageLabel: 'Plan a visit',
  } satisfies { views: Record<ViewId, string> } & Record<string, unknown>,
  fa: {
    nav: {
      carpets: { href: '#carpets', label: 'فرش‌ها' },
      visit: { href: '#visit', label: 'بازدید' },
      more: { href: '#pages', label: 'بیشتر' },
    },
    heading: 'بافته از روزگار شاهان',
    text: 'فرش ایرانی، گره به گره با دست.',
    viewsLabel: 'نما',
    views: { yard: 'حیاط', room: 'اتاق', carpet: 'فرش', weave: 'بافت' },
    scenes: {
      yard: 'حیاطی ایرانی به‌صورت سه‌بعدی با حوضی فیروزه‌ای. مادربزرگی روی تخت چوبی چای می‌نوشد، بچه‌ها دور آب بازی می‌کنند و فرشی جلوی آن‌ها باز می‌شود. برای نگاه به اطراف از کلیدهای جهت‌نمای چپ و راست استفاده کنید.',
      room: 'اتاقی سه‌بعدی در خانه‌ای ایرانی، با ستون‌های چوبی کنده‌کاری‌شده، پنجره‌های شیشه‌رنگی، دیوارهای کاشی‌کاری، طاقچه‌های آینه‌کاری، فانوس‌های برنجی و سماور، که فرشی روی کفش باز می‌شود. برای نگاه به اطراف از کلیدهای جهت‌نمای چپ و راست استفاده کنید.',
      flat: 'یک فرش ایرانی',
    },
    loom: {
      lines: ['امپراتوری‌ها گرد دار برخاستند و فرو افتادند.', 'گره همان ماند.'],
      text: 'پشم، ریشه، برگ و صبر. هر فرش ماه‌ها از وقت بافنده را می‌گیرد و ساخته می‌شود تا از خانه‌ای که به آن می‌رود بیشتر بماند.',
    },
    carpets: {
      heading: 'چهار فرش',
      caption: 'به مقیاس نشان داده شده‌اند. یکی را انتخاب کنید تا پهنش کنید.',
    },
    visit: {
      heading: 'بیایید و روی یکی قدم بزنید',
      text: 'فرش‌ها را از نزدیک ببینید. بازدید با وقت قبلی است.',
      link: { href: '/visit', label: 'برنامهٔ بازدید' },
    },
    pagesLabel: 'همهٔ صفحه‌ها',
    visitPageLabel: 'برنامهٔ بازدید',
  },
});

/** The page for an address with no page. Added in F14. */
export const notFoundPage = inLangs({
  en: {
    title: 'Gereh Not found',
    heading: 'Not found',
    lede: 'There is no page at this address.',
    links: [
      { href: '/collection', label: 'See the collection' },
      { href: '/', label: 'Back to the home page' },
    ],
  },
  fa: {
    title: 'گره | پیدا نشد',
    heading: 'پیدا نشد',
    lede: 'در این نشانی صفحه‌ای نیست.',
    links: [
      { href: '/collection', label: 'دیدن مجموعه' },
      { href: '/', label: 'بازگشت به صفحهٔ اصلی' },
    ],
  },
});
