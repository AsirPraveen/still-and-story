// Content types. Each maps to a Firestore collection (see firestore.rules):
//   site/settings · albums/{slug} · films/{id} · testimonials/{id} · services/{id}
//   blockedDates/{yyyy-mm-dd} · inquiries/{id} · galleries/{secret} · private/config

export type Exif = {
  camera?: string;
  lens?: string;
  aperture?: string;
  shutter?: string;
  iso?: number;
};

export type Photo = {
  /** Cloudinary public ID, an absolute URL, or "picsum:<id>[?query]" during development. */
  src: string;
  width: number;
  height: number;
  alt: string;
  exif?: Exif;
};

export const CATEGORIES = ["Weddings", "Pre-wedding", "Portraits", "Events", "Brands"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Album = {
  slug: string;
  title: string;
  subtitle: string;
  category: Category;
  place: string;
  date: string; // free text, e.g. "Dec 2026"
  cover: Photo;
  intro: string;
  photos: Photo[];
  featured?: boolean;
  published?: boolean; // false hides it from the site
  order?: number;
  beforeAfter?: { before: Photo; after: Photo } | null;
};

export type Film = {
  id?: string;
  title: string;
  kind: string;
  duration: string;
  youtubeId: string;
  poster: Photo;
  order?: number;
};

export type Testimonial = {
  id?: string;
  quote: string;
  name: string;
  context: string;
  photo: Photo;
  order?: number;
};

export type AddOn = { name: string; price: number };

export type Service = {
  id?: string;
  name: string;
  blurb: string;
  includes: string[];
  /** Starting price in rupees; shown as "From ₹…" and used by the quote estimator. */
  basePrice: number;
  baseHours: number;
  extraHourPrice: number;
  addOns: AddOn[];
  order?: number;
};

export type Settings = {
  name: string;
  photographer: string;
  tagline: string;
  city: string;
  phone: string; // digits with country code, used for WhatsApp
  email: string;
  instagram: string;
  youtube?: string;
  siteUrl: string;
  seoDescription?: string;
  announcement?: string;
  /** Fixed accent colour; empty means the golden-hour accent follows the visitor's time of day. */
  accent?: string;
  /** Showreel: Cloudinary video public ID or a URL. Silent loop, ideally under 10 MB. */
  heroVideo?: string;
  /** Optional vertical (9:16) cut of the showreel for phones. */
  heroVideoMobile?: string;
  heroImages: Photo[];
  statement: string;
  about: { portrait: Photo; paragraphs: string[]; numbers: { value: number; suffix?: string; label: string }[] };
  instagramPhotos: Photo[];
  /** Razorpay Payment Page (or any payment link) for booking advances; shown near the enquiry form. */
  paymentPageUrl?: string;
  /** Google Business Profile rating, typed in by the photographer (live reviews need a paid API). */
  reviews?: { rating: number; count: number; url: string };
};

export type EnquiryStatus = "New" | "Replied" | "Booked" | "Closed";

export type StoredEnquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  shootType: string;
  date: string;
  location: string;
  budget: string;
  message: string;
  status: EnquiryStatus;
  notes?: string;
  /** Booking advance: amount in rupees, the Razorpay payment link sent, and whether it was paid. */
  advance?: number;
  paymentLink?: string;
  paid?: boolean;
  createdAt?: { seconds: number } | null;
};

export type ClientGallery = {
  id: string; // Firestore doc ID: the link token, or a hash of token + PIN when a PIN is set
  linkToken?: string; // the secret in the link (defaults to id for galleries made before PINs)
  pin?: string; // optional 4–6 digit PIN; only readable by someone who already knows it
  title: string;
  clientName: string;
  photos: Photo[];
  favourites: string[]; // photo src values the client hearted (or picked, in proofing mode)
  expiresAt: string; // yyyy-mm-dd, empty = never
  allowDownload: boolean;
  /** Album proofing: how many photos the client should pick (0 = just favourites). */
  selectionLimit?: number;
  /** Client notes per photo, keyed by photo src. */
  comments?: Record<string, string>;
  /** Set when the client submits their album selection; picks lock until the photographer reopens. */
  submittedAt?: { seconds: number } | null;
  createdAt?: { seconds: number } | null;
};

export type BlockedDate = { date: string; note?: string };

/** Journal post. Body is plain text: blank lines = paragraphs, "## " headings, "> " quotes, [photo 2] embeds. */
export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // yyyy-mm-dd
  city?: string;
  cover: Photo;
  photos: Photo[];
  body: string;
  published?: boolean;
};

/** Local SEO landing page, e.g. /photography/wedding-photographer-in-chennai/. */
export type CityPage = {
  slug: string;
  city: string;
  headline: string; // the H1, e.g. "Wedding photographer in Chennai"
  intro: string;
  body: string; // same format as journal posts
  /** Comma-separated words matched against album places, e.g. "Chennai, ECR, Mahabalipuram". */
  match: string;
  cover?: Photo | null;
  published?: boolean;
};

export type Content = {
  settings: Settings;
  albums: Album[];
  films: Film[];
  testimonials: Testimonial[];
  services: Service[];
  posts: Post[];
  cities: CityPage[];
};
