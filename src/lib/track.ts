// Business events (WhatsApp clicks, enquiries, estimator use…) sent to whichever analytics is set up:
// Umami (cookieless, recommended) and/or Google Analytics 4. Silently does nothing if neither is loaded.

type Props = Record<string, string | number | boolean>;

type AnalyticsWindow = Window & {
  umami?: { track: (event: string, data?: Props) => void };
  gtag?: (command: "event", event: string, data?: Props) => void;
};

export function track(event: string, data?: Props) {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  try {
    w.umami?.track(event, data);
  } catch {}
  try {
    w.gtag?.("event", event, data);
  } catch {}
}

/** The events the site sends, in one place so reports stay consistent. */
export const EVENTS = {
  whatsapp: "whatsapp_click",
  bookClick: "book_click",
  enquirySent: "enquiry_sent",
  estimateUsed: "estimate_used",
  estimateSent: "estimate_sent",
  filmPlay: "film_play",
  lightboxOpen: "lightbox_open",
  photoShare: "photo_share",
  dateBooked: "date_already_booked",
  payAdvance: "pay_advance_click",
  reviewsClick: "google_reviews_click",
} as const;
