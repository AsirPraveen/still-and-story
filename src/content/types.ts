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
  createdAt?: { seconds: number } | null;
};

export type ClientGallery = {
  id: string; // the secret link token
  title: string;
  clientName: string;
  photos: Photo[];
  favourites: string[]; // photo src values the client hearted
  expiresAt: string; // yyyy-mm-dd, empty = never
  allowDownload: boolean;
  createdAt?: { seconds: number } | null;
};

export type BlockedDate = { date: string; note?: string };

export type Content = {
  settings: Settings;
  albums: Album[];
  films: Film[];
  testimonials: Testimonial[];
  services: Service[];
};
