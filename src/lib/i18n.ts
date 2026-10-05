"use client";

import { useSyncExternalStore } from "react";

// Interface text in English and Tamil. Admin-entered content (albums, statement, prices) is not
// translated. Tamil drafted for review: have a native speaker proof it before launch.
//
// A value can be a string, or [before, emphasised, after?] for headings with an italic word.

export type Lang = "en" | "ta";
type Entry = string | [string, string, string?];

const en = {
  "nav.work": "Work",
  "nav.stories": "Stories",
  "nav.films": "Films",
  "nav.about": "About",
  "nav.journal": "Journal",
  "nav.book": "Book a date",
  "nav.menu": "Menu",
  "nav.close": "Close",
  "hero.kicker": "Photography · Films · Stories",
  "hero.scroll": "Scroll to develop",
  "statement.label": "01 — How I work",
  "work.title": ["Selected ", "work"],
  "work.label": "02 — {n} stories",
  "stories.title": ["The ", "stories"],
  "stories.label": "03 — Keep scrolling",
  "stories.all": "Every story →",
  "films.title": ["In ", "motion"],
  "films.label": "04 — Films",
  "sheet.title": ["The contact ", "sheet"],
  "sheet.text": "Photographers used to circle their favourite frames in red pencil. These are mine. Pick one to see the whole roll.",
  "cat.All": "All",
  "cat.Weddings": "Weddings",
  "cat.Pre-wedding": "Pre-wedding",
  "cat.Portraits": "Portraits",
  "cat.Events": "Events",
  "cat.Brands": "Brands",
  "about.label": "06 — The person behind the camera",
  "about.title": ["I photograph the ", "in-between."],
  "kind.label": "07 — Kind words",
  "services.title": ["Ways to work ", "together"],
  "services.label": "08 — Services",
  "services.from": "From",
  "services.enquire": "Enquire →",
  "services.custom": "Something different in mind? Every story is quoted on its own. Just ask.",
  "est.label": "Instant estimate",
  "est.title": ["What would ", "yours", " cost?"],
  "est.text": "A starting point, not a final quote. Every day is different, and I'll confirm the details with you.",
  "est.hours": "Hours of coverage",
  "est.included": "{h} h included · extra hours {p} each",
  "est.addons": "Add-ons",
  "est.total": "Estimated total",
  "est.travel": "Travel outside the city is quoted separately.",
  "est.send": "Send this to me →",
  "enq.label": "09 — Frame 36 of 36",
  "enq.title": ["Tell me about ", "your day."],
  "enq.text": "A few details help me reply with something useful. I answer every enquiry within a day, usually sooner.",
  "enq.whatsapp": "WhatsApp me",
  "enq.making": "What are we making?",
  "enq.film": "Film only",
  "enq.other": "Something else",
  "enq.name": "Your name *",
  "enq.phone": "Phone / WhatsApp *",
  "enq.email": "Email",
  "enq.date": "Date",
  "enq.location": "Location",
  "enq.budget": "Budget",
  "enq.range": "Choose a range",
  "enq.message": "Tell me a little about it",
  "enq.consent": "I agree to be contacted about this enquiry. Details are used for nothing else.",
  "enq.send": "Send enquiry",
  "enq.sending": "Sending…",
  "enq.received": "Received",
  "enq.thanks": "Thank you{name}. I'll write back within a day.",
  "enq.cantwait": "Can't wait? Message me on WhatsApp.",
  "enq.error": "That didn't go through. Please try again or message me on WhatsApp.",
  "enq.booked": "That date is already booked. Send it anyway and I'll suggest options.",
  "enq.open": "Good news: that date is open.",
  "enq.past": "That date has already passed. Double-check it?",
  "enq.advance": "Already booked? Pay your advance →",
  "foot.follow": "Follow the roll",
  "foot.studio": "Studio",
  "foot.based": "Based in {city}, travelling across India",
  "foot.hello": "Say hello",
  "foot.elsewhere": "Elsewhere",
  "bar.whatsapp": "WhatsApp",
  "bar.book": "Book a date",
} satisfies Record<string, Entry>;

export type Key = keyof typeof en;

const ta: Record<Key, Entry> = {
  "nav.work": "படைப்புகள்",
  "nav.stories": "கதைகள்",
  "nav.films": "திரைப்படங்கள்",
  "nav.about": "என்னைப் பற்றி",
  "nav.journal": "குறிப்புகள்",
  "nav.book": "தேதியை முன்பதிவு செய்ய",
  "nav.menu": "மெனு",
  "nav.close": "மூடு",
  "hero.kicker": "புகைப்படம் · திரைப்படம் · கதைகள்",
  "hero.scroll": "கீழே உருட்டுங்கள்",
  "statement.label": "01 — என் பணிமுறை",
  "work.title": ["தேர்ந்தெடுத்த ", "படைப்புகள்"],
  "work.label": "02 — {n} கதைகள்",
  "stories.title": ["", "கதைகள்"],
  "stories.label": "03 — தொடர்ந்து உருட்டுங்கள்",
  "stories.all": "எல்லா கதைகளும் →",
  "films.title": ["அசையும் ", "படங்கள்"],
  "films.label": "04 — திரைப்படங்கள்",
  "sheet.title": ["என் ", "தேர்வுகள்"],
  "sheet.text": "புகைப்படக் கலைஞர்கள் தங்களுக்குப் பிடித்த பிரேம்களைச் சிவப்புப் பென்சிலால் வட்டமிடுவார்கள். இவை என்னுடையவை. முழுத் தொகுப்பையும் காண ஒன்றைத் தேர்ந்தெடுங்கள்.",
  "cat.All": "அனைத்தும்",
  "cat.Weddings": "திருமணங்கள்",
  "cat.Pre-wedding": "திருமணத்திற்கு முன்",
  "cat.Portraits": "உருவப்படங்கள்",
  "cat.Events": "நிகழ்வுகள்",
  "cat.Brands": "பிராண்டுகள்",
  "about.label": "06 — கேமராவுக்குப் பின்னால் இருப்பவர்",
  "about.title": ["இடைப்பட்ட ", "தருணங்களைப் படம்பிடிக்கிறேன்."],
  "kind.label": "07 — அன்பான வார்த்தைகள்",
  "services.title": ["இணைந்து பணியாற்ற ", "வழிகள்"],
  "services.label": "08 — சேவைகள்",
  "services.from": "தொடக்க விலை",
  "services.enquire": "விசாரிக்க →",
  "services.custom": "வேறு ஏதாவது மனதில் உள்ளதா? ஒவ்வொரு கதைக்கும் தனி விலை. தயங்காமல் கேளுங்கள்.",
  "est.label": "உடனடி மதிப்பீடு",
  "est.title": ["உங்களுடையதற்கு ", "எவ்வளவு", " ஆகும்?"],
  "est.text": "இது ஒரு தொடக்க மதிப்பீடு, இறுதி விலை அல்ல. விவரங்களை உங்களுடன் உறுதிசெய்கிறேன்.",
  "est.hours": "பணி நேரம்",
  "est.included": "{h} மணிநேரம் அடங்கும் · கூடுதல் மணிநேரம் ஒவ்வொன்றும் {p}",
  "est.addons": "கூடுதல் சேவைகள்",
  "est.total": "மதிப்பிடப்பட்ட மொத்தம்",
  "est.travel": "நகரத்திற்கு வெளியே பயணச் செலவு தனி.",
  "est.send": "இதை எனக்கு அனுப்புங்கள் →",
  "enq.label": "09 — 36-இல் 36-வது பிரேம்",
  "enq.title": ["உங்கள் நாளைப் பற்றிச் ", "சொல்லுங்கள்."],
  "enq.text": "சில விவரங்கள் இருந்தால் பயனுள்ள பதில் தர முடியும். ஒவ்வொரு விசாரணைக்கும் ஒரு நாளுக்குள் பதில் அளிக்கிறேன்.",
  "enq.whatsapp": "வாட்ஸ்அப்பில் பேசுங்கள்",
  "enq.making": "என்ன படம்பிடிக்கிறோம்?",
  "enq.film": "திரைப்படம் மட்டும்",
  "enq.other": "வேறு ஏதாவது",
  "enq.name": "உங்கள் பெயர் *",
  "enq.phone": "தொலைபேசி / வாட்ஸ்அப் *",
  "enq.email": "மின்னஞ்சல்",
  "enq.date": "தேதி",
  "enq.location": "இடம்",
  "enq.budget": "பட்ஜெட்",
  "enq.range": "வரம்பைத் தேர்வுசெய்யுங்கள்",
  "enq.message": "சிறிது விவரியுங்கள்",
  "enq.consent": "இந்த விசாரணை குறித்து என்னைத் தொடர்புகொள்ள ஒப்புக்கொள்கிறேன். விவரங்கள் வேறு எதற்கும் பயன்படுத்தப்படாது.",
  "enq.send": "விசாரணையை அனுப்பு",
  "enq.sending": "அனுப்புகிறது…",
  "enq.received": "பெறப்பட்டது",
  "enq.thanks": "நன்றி{name}. ஒரு நாளுக்குள் பதில் அளிக்கிறேன்.",
  "enq.cantwait": "காத்திருக்க முடியவில்லையா? வாட்ஸ்அப்பில் செய்தி அனுப்புங்கள்.",
  "enq.error": "அனுப்ப முடியவில்லை. மீண்டும் முயலுங்கள் அல்லது வாட்ஸ்அப்பில் செய்தி அனுப்புங்கள்.",
  "enq.booked": "அந்தத் தேதி ஏற்கனவே முன்பதிவு செய்யப்பட்டுள்ளது. இருந்தாலும் அனுப்புங்கள், வேறு வழிகளைப் பரிந்துரைக்கிறேன்.",
  "enq.open": "நல்ல செய்தி: அந்தத் தேதி காலியாக உள்ளது.",
  "enq.past": "அந்தத் தேதி கடந்துவிட்டது. சரிபார்க்கவும்?",
  "enq.advance": "ஏற்கனவே முன்பதிவு செய்தீர்களா? முன்பணம் செலுத்துங்கள் →",
  "foot.follow": "எங்கள் பயணத்தைப் பின்தொடருங்கள்",
  "foot.studio": "ஸ்டுடியோ",
  "foot.based": "{city}-இல் உள்ளோம், இந்தியா முழுவதும் பயணிக்கிறோம்",
  "foot.hello": "வணக்கம் சொல்லுங்கள்",
  "foot.elsewhere": "மற்ற இடங்களில்",
  "bar.whatsapp": "வாட்ஸ்அப்",
  "bar.book": "முன்பதிவு",
};

const DICT: Record<Lang, Record<Key, Entry>> = { en, ta };

// ---- Tiny store: the choice lives in localStorage and every component re-renders on change ----
let current: Lang = "en";
let loaded = false;
const listeners = new Set<() => void>();

function read(): Lang {
  if (!loaded) {
    loaded = true;
    try {
      current = localStorage.getItem("lang") === "ta" ? "ta" : "en";
    } catch {}
    document.documentElement.lang = current;
  }
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  loaded = true;
  try {
    localStorage.setItem("lang", lang);
  } catch {}
  document.documentElement.lang = lang;
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Current language. English during server render and hydration, then the visitor's choice. */
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, read, () => "en");
}

function fill(s: string, vars?: Record<string, string | number>) {
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? "")) : s;
}

/** Plain string for a key (headings with an emphasised word are joined). */
export function useT() {
  const lang = useLang();
  return (key: Key, vars?: Record<string, string | number>) => {
    const v = DICT[lang][key];
    return fill(Array.isArray(v) ? v.join("") : v, vars);
  };
}

/** Raw entry, for headings rendered with an italic word. */
export function useEntry() {
  const lang = useLang();
  return (key: Key): [string, string, string] => {
    const v = DICT[lang][key];
    return Array.isArray(v) ? [v[0], v[1], v[2] ?? ""] : [v, "", ""];
  };
}
