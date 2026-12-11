import type { Bilingual, Locale } from "./types";

/** Interface text in both languages. Venue content (names, prices, texts) comes from the admin instead. */
const strings = {
  navSpaces: ["Spaces", "المساحات"],
  navPackages: ["Packages", "الباقات"],
  navGallery: ["Gallery", "الصور"],
  navFaq: ["FAQ", "أسئلة"],
  navContact: ["Contact", "تواصل"],
  navMyBooking: ["My booking", "حجزي"],
  bookNow: ["Book your date", "احجزوا موعدكم"],
  bookShort: ["Book", "احجز"],
  visitVenue: ["Visit the venue", "زوروا المكان"],
  checkDate: ["Check a date", "تحقّقوا من التاريخ"],
  whatsappUs: ["WhatsApp us", "راسلونا واتساب"],
  ourSpaces: ["Our spaces", "مساحاتنا"],
  ourSpacesLead: ["Every space is set up for your story, from intimate gatherings to grand nights.", "كل مساحة مجهّزة لقصتكم، من التجمعات الصغيرة إلى الليالي الكبيرة."],
  guests: ["guests", "ضيف"],
  guestsLabel: ["Guests", "الضيوف"],
  upTo: ["Up to", "حتى"],
  from: ["From", "ابتداءً من"],
  perGuest: ["per guest", "للضيف"],
  minGuests: ["min.", "حدّ أدنى"],
  indoor: ["Indoor", "داخلي"],
  outdoor: ["Outdoor", "خارجي"],
  mixed: ["Indoor & outdoor", "داخلي وخارجي"],
  packagesTitle: ["Packages", "الباقات"],
  packagesLead: ["Start from a package and make it yours with add-ons. Your price updates live as you build it.", "ابدؤوا بباقة وخصّصوها بالإضافات. يتحدّث السعر مباشرة أثناء الاختيار."],
  mostLoved: ["Most loved", "الأكثر طلباً"],
  choosePackage: ["Choose", "اختر"],
  extrasTitle: ["Make it unforgettable", "اجعلوها لا تُنسى"],
  extrasLead: ["Add the extras you love while booking.", "أضيفوا ما تحبّون أثناء الحجز."],
  galleryTitle: ["Moments at", "لحظات في"],
  reviewsTitle: ["Kind words", "كلمات من القلب"],
  faqTitle: ["Questions", "أسئلة شائعة"],
  howTitle: ["Book in four steps", "احجزوا بأربع خطوات"],
  how1: ["Pick your date", "اختاروا التاريخ"],
  how1d: ["See free dates live on the calendar.", "شاهدوا التواريخ المتاحة مباشرة."],
  how2: ["Build your night", "صمّموا سهرتكم"],
  how2d: ["Space, package and extras with a live price.", "المساحة والباقة والإضافات مع السعر المباشر."],
  how3: ["Send your request", "أرسلوا الطلب"],
  how3d: ["We hold your date while we call you.", "نحجز التاريخ مؤقتاً ونتصل بكم."],
  how4: ["Confirm with a deposit", "ثبّتوا بالعربون"],
  how4d: ["Follow payments on your booking page.", "تابعوا الدفعات من صفحة الحجز."],
  findUs: ["Find us", "موقعنا"],
  openMap: ["Open in Google Maps", "افتح في خرائط جوجل"],
  followUs: ["Follow us", "تابعونا"],
  call: ["Call", "اتصال"],
  policiesTitle: ["Good to know", "معلومات مهمّة"],
  rights: ["All rights reserved.", "جميع الحقوق محفوظة."],
  teamLogin: ["Team", "الفريق"],
  // Booking wizard
  stepEvent: ["Occasion", "المناسبة"],
  stepDate: ["Date", "التاريخ"],
  stepSpace: ["Space & guests", "المساحة والضيوف"],
  stepPackage: ["Package", "الباقة"],
  stepExtras: ["Extras", "الإضافات"],
  stepDetails: ["Your details", "معلوماتكم"],
  whatCelebrating: ["What are you celebrating?", "ماذا تحتفلون؟"],
  pickDate: ["Pick your date", "اختاروا التاريخ"],
  pickTime: ["Pick the time", "اختاروا الوقت"],
  available: ["Available", "متاح"],
  held: ["On hold", "محجوز مؤقتاً"],
  booked: ["Booked", "محجوز"],
  closed: ["Closed", "مغلق"],
  blocked: ["Unavailable", "غير متاح"],
  priceHigher: ["Peak price", "سعر الذروة"],
  priceLower: ["Lower price", "سعر أقل"],
  chooseSpace: ["Choose your space", "اختاروا المساحة"],
  howManyGuests: ["How many guests?", "كم عدد الضيوف؟"],
  tooManyGuests: ["This space holds up to", "تتّسع هذه المساحة حتى"],
  fewGuests: ["This space suits at least", "تناسب هذه المساحة على الأقل"],
  choosePackageTitle: ["Choose a package", "اختاروا الباقة"],
  noPackage: ["Venue only — we'll plan the rest together", "المكان فقط — نخطّط الباقي معاً"],
  addExtras: ["Add extras", "أضيفوا الإضافات"],
  quantity: ["Qty", "العدد"],
  yourDetails: ["Your details", "معلوماتكم"],
  yourName: ["Your name", "الاسم"],
  partnerName: ["Partner's name", "اسم الشريك/ة"],
  phone: ["Phone / WhatsApp", "الهاتف / واتساب"],
  email: ["Email (optional)", "البريد الإلكتروني (اختياري)"],
  notes: ["Anything we should know?", "هل هناك ما يجب أن نعرفه؟"],
  heardFrom: ["How did you hear about us?", "كيف سمعتم عنّا؟"],
  agree: ["I have read the booking terms", "قرأت شروط الحجز"],
  back: ["Back", "رجوع"],
  next: ["Continue", "متابعة"],
  sendRequest: ["Send booking request", "أرسلوا طلب الحجز"],
  sending: ["Sending…", "جارٍ الإرسال…"],
  yourEvent: ["Your event", "مناسبتكم"],
  estimate: ["Estimated total", "المجموع التقديري"],
  deposit: ["Deposit to confirm", "العربون للتثبيت"],
  estimateNote: ["Final price confirmed by our team.", "يؤكّد فريقنا السعر النهائي."],
  notChosen: ["Not chosen yet", "لم يُحدَّد بعد"],
  bookingPaused: ["Online booking is paused right now. Message us on WhatsApp and we'll help you.", "الحجز أونلاين متوقّف حالياً. راسلونا على واتساب وسنساعدكم."],
  requestSent: ["Request sent!", "تمّ إرسال الطلب!"],
  requestSentLead: ["Your date is on hold. Our team will contact you shortly to confirm the details.", "تاريخكم محجوز مؤقتاً. سيتواصل معكم فريقنا قريباً لتأكيد التفاصيل."],
  yourRef: ["Your booking reference", "رقم الحجز"],
  saveRef: ["Keep it to follow your booking.", "احتفظوا به لمتابعة الحجز."],
  viewBooking: ["View my booking", "عرض حجزي"],
  sendOnWhatsapp: ["Send it to us on WhatsApp", "أرسلوه لنا على واتساب"],
  // Booking page
  findBooking: ["Find your booking", "ابحثوا عن حجزكم"],
  refPlaceholder: ["e.g. LV-AB12CD34", "مثال: LV-AB12CD34"],
  find: ["Find", "بحث"],
  notFound: ["We couldn't find a booking with that reference.", "لم نجد حجزاً بهذا الرقم."],
  status_pending: ["Awaiting confirmation", "بانتظار التأكيد"],
  status_confirmed: ["Confirmed", "مؤكّد"],
  status_completed: ["Completed", "منتهٍ"],
  status_cancelled: ["Cancelled", "ملغى"],
  status_declined: ["Not available", "غير متاح"],
  statusPendingLead: ["We received your request and hold your date while we contact you. Pay the deposit to confirm.", "استلمنا طلبكم ونحجز التاريخ مؤقتاً حتى نتواصل معكم. ادفعوا العربون للتثبيت."],
  statusConfirmedLead: ["Your date is yours. We can't wait to celebrate with you!", "التاريخ لكم. ننتظر الاحتفال معكم!"],
  statusCompletedLead: ["Thank you for celebrating with us.", "شكراً لاحتفالكم معنا."],
  statusCancelledLead: ["This booking was cancelled. Contact us for a new date.", "تمّ إلغاء هذا الحجز. تواصلوا معنا لتاريخ جديد."],
  statusDeclinedLead: ["Sorry, we could not take this request. Contact us for another date.", "نعتذر، لم نتمكّن من قبول هذا الطلب. تواصلوا معنا لتاريخ آخر."],
  daysToGo: ["days to go", "يوماً متبقياً"],
  today: ["Today!", "اليوم!"],
  payments: ["Payments", "الدفعات"],
  total: ["Total", "المجموع"],
  paid: ["Paid", "مدفوع"],
  balance: ["Balance", "المتبقّي"],
  balanceDue: ["Balance due by", "يُدفع الرصيد قبل"],
  noPayments: ["No payments yet.", "لا دفعات بعد."],
  addToCalendar: ["Add to calendar", "أضف إلى التقويم"],
  messageTeam: ["Message the team", "راسلوا الفريق"],
  details: ["Details", "التفاصيل"],
  time: ["Time", "الوقت"],
  space: ["Space", "المساحة"],
  package: ["Package", "الباقة"],
  extras: ["Extras", "الإضافات"],
  occasion: ["Occasion", "المناسبة"],
  checklistTitle: ["Your planning checklist", "قائمة التحضير"],
  check1: ["Send your booking request", "إرسال طلب الحجز"],
  check2: ["Pay the deposit", "دفع العربون"],
  check3: ["Tasting & menu meeting", "تذوّق واجتماع القائمة"],
  check4: ["Final guest count & seating plan", "العدد النهائي وتوزيع الطاولات"],
  check5: ["Pay the balance", "دفع الرصيد"],
  check6: ["Celebrate!", "احتفلوا!"],
  // Visit
  visitTitle: ["Visit Le Venue", "زوروا لو ڤينيو"],
  visitLead: ["Come see the spaces, meet the team and talk through your plans. Visits take about 30 minutes.", "تعالوا شاهدوا المساحات، تعرّفوا على الفريق وتحدّثوا عن خططكم. تستغرق الزيارة حوالي 30 دقيقة."],
  visitDate: ["Visit date", "تاريخ الزيارة"],
  visitTime: ["Visit time", "وقت الزيارة"],
  noVisitTimes: ["No visit times that day. Try another date.", "لا مواعيد زيارة في هذا اليوم. جرّبوا تاريخاً آخر."],
  eventDateOptional: ["Event date, if you have one", "تاريخ المناسبة إن وُجد"],
  expectedGuests: ["Expected guests", "عدد الضيوف المتوقع"],
  bookVisit: ["Book my visit", "احجزوا الزيارة"],
  visitBooked: ["Your visit is booked!", "تمّ حجز زيارتكم!"],
  visitBookedLead: ["We'll send you a confirmation on WhatsApp. See you soon.", "سنرسل لكم تأكيداً على واتساب. نراكم قريباً."],
  required: ["Required", "مطلوب"],
  error: ["Something went wrong. Please try again.", "حدث خطأ. حاولوا مجدداً."],
  language: ["العربية", "English"],
} satisfies Record<string, [string, string]>;

export type StringKey = keyof typeof strings;

export function translate(locale: Locale, key: StringKey): string {
  return strings[key][locale === "ar" ? 1 : 0];
}

/** Venue content in the chosen language, falling back to the other one when a translation is missing. */
export function pick(value: Bilingual | undefined, locale: Locale): string {
  if (!value) {
    return "";
  }
  return (locale === "ar" ? value.ar || value.en : value.en || value.ar) ?? "";
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: amount % 1 === 0 ? 0 : 2 }).format(amount);
  } catch {
    return `${amount.toLocaleString("en-US")} ${currency}`;
  }
}

export function formatDate(date: string, locale: Locale, options: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" }): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
