import type { Album, BlockedDate, Category, CityPage, Content, Film, Photo, Post, Service, Settings, Testimonial } from "./types";

// PLACEHOLDER CONTENT. Every value here is a stand-in until the photographer's real
// photos, words and prices arrive; later this file is replaced by Firestore reads.

const CAMERAS: Photo["exif"][] = [
  { camera: "Sony A7 IV", lens: "35mm f/1.4", aperture: "f/1.8", shutter: "1/640s", iso: 200 },
  { camera: "Sony A7 IV", lens: "85mm f/1.8", aperture: "f/2", shutter: "1/1000s", iso: 100 },
  { camera: "Canon R6 II", lens: "50mm f/1.2", aperture: "f/1.4", shutter: "1/250s", iso: 800 },
  { camera: "Fujifilm X-T5", lens: "23mm f/2", aperture: "f/4", shutter: "1/125s", iso: 400 },
];

const SHAPES: [number, number][] = [
  [3, 2],
  [4, 5],
  [3, 2],
  [2, 3],
  [16, 9],
  [4, 5],
];

const ph = (id: number, i: number, alt: string, shape?: [number, number], query = ""): Photo => {
  const [w, h] = shape ?? SHAPES[i % SHAPES.length];
  return { src: `picsum:${id}${query}`, width: w * 400, height: h * 400, alt, exif: CAMERAS[i % CAMERAS.length] };
};

const album = (
  slug: string,
  title: string,
  subtitle: string,
  category: Category,
  place: string,
  date: string,
  intro: string,
  ids: number[],
  featured = false,
): Album => {
  const photos = ids.map((id, i) => ph(id, i, `${title}, frame ${i + 1}`));
  return { slug, title, subtitle, category, place, date, intro, photos, cover: ph(ids[0], 0, title, [3, 2]), featured, published: true };
};

export const settings: Settings = {
  name: "Still & Story",
  photographer: "Your Photographer",
  tagline: "Light, kept.",
  city: "Chennai",
  phone: "919000000000",
  email: "hello@stillandstory.com",
  instagram: "stillandstory",
  youtube: "",
  siteUrl: "https://stillandstory.com",
  seoDescription: "",
  announcement: "",
  accent: "",
  heroImages: [ph(1015, 0, "River valley at first light", [16, 9]), ph(1036, 0, "Winter road", [16, 9]), ph(1043, 0, "Quiet coast", [16, 9]), ph(1018, 0, "Mountains in mist", [16, 9])],
  statement:
    "I don't chase perfect poses. I wait for the in-between: the laugh before the photo, the hand that finds another, the light that only stays for a minute. Those are the frames people keep.",
  about: {
    portrait: ph(1005, 0, "Portrait of the photographer", [4, 5]),
    paragraphs: [
      "I picked up a camera at sixteen to photograph my grandmother's hands. I still photograph the same thing, really: the small, honest details that tell you who someone is.",
      "Today I shoot weddings, portraits and short films across India, working with a small team and a lot of patience.",
      "If you're looking for someone who will blend into your day and hand you back the way it felt, let's talk.",
    ],
    numbers: [
      { value: 8, suffix: "+", label: "Years behind the lens" },
      { value: 240, suffix: "+", label: "Stories told" },
      { value: 18, label: "Cities" },
    ],
  },
  instagramPhotos: [1019, 1024, 1039, 1044, 1056, 1070].map((id, i) => ph(id, i, "Instagram post", [1, 1])),
};

export const albums: Album[] = [
  album("anika-rohan", "Anika + Rohan", "A two-day wedding by the sea", "Weddings", "Mahabalipuram", "Dec 2026",
    "Two days of salt air, marigolds and a grandmother who out-danced everyone. Anika and Rohan wanted nothing staged, so we didn't stage anything.",
    [1011, 1016, 1019, 1022, 1024, 1027, 1029, 1031, 1033, 1035], true),
  album("meera-portraits", "Meera", "Portraits in late light", "Portraits", "Pondicherry", "Oct 2026",
    "An hour before sunset, three streets in White Town and one very patient bicycle.",
    [1027, 64, 65, 1037, 1038, 1039, 1040, 1041], true),
  album("hills-and-haze", "Hills & Haze", "Pre-wedding in the Nilgiris", "Pre-wedding", "Ooty", "Aug 2026",
    "Fog that rolled in on cue, tea gardens, and a couple who forgot the camera was there by the second hour.",
    [1018, 1036, 1043, 1044, 1047, 1048, 1049, 1050], true),
  album("loom-studio", "Loom Studio", "A handloom label's first campaign", "Brands", "Kanchipuram", "Jun 2026",
    "Weavers, looms and the colour of raw silk, photographed for a label's first lookbook.",
    [1051, 1052, 1053, 1054, 1055, 1056, 1057, 1058], true),
  album("the-sangeet", "The Sangeet", "One night, four hundred guests", "Events", "Chennai", "Feb 2026",
    "Dhol, mehendi, cousins with choreography and an uncle with a better playlist.",
    [1059, 1060, 1061, 1062, 1063, 1064, 1065, 1066]),
  album("priya-arjun", "Priya + Arjun", "A temple wedding at dawn", "Weddings", "Thanjavur", "Jan 2026",
    "A 5 a.m. muhurtham, oil lamps and the first light on the temple stone.",
    [1067, 1068, 1069, 1070, 1071, 1072, 1073, 1074], true),
  album("coastline", "Coastline", "Personal work along the east coast", "Portraits", "East Coast Road", "2025",
    "Personal work: fishermen, morning nets and the colour of the Bay of Bengal before nine.",
    [1075, 1076, 1077, 1078, 1079, 1080, 1081, 1082]),
  album("studio-sessions", "Studio Sessions", "Family portraits, one afternoon", "Portraits", "Chennai", "2025",
    "Three generations, one backdrop and a toddler who ran the show.",
    [1083, 1084, 1001, 1012, 1006, 823, 838, 856]),
];

export const films: Film[] = [
  { title: "Anika + Rohan", kind: "Wedding film", duration: "04:12", youtubeId: "aqz-KE-bpKQ", poster: ph(1011, 0, "Anika and Rohan film still", [239, 100]) },
  { title: "Hills & Haze", kind: "Pre-wedding film", duration: "02:48", youtubeId: "aqz-KE-bpKQ", poster: ph(1018, 0, "Hills and Haze film still", [239, 100]) },
  { title: "Loom Studio", kind: "Brand film", duration: "01:30", youtubeId: "aqz-KE-bpKQ", poster: ph(1053, 0, "Loom Studio film still", [239, 100]) },
  { title: "The Sangeet", kind: "Event highlights", duration: "03:05", youtubeId: "aqz-KE-bpKQ", poster: ph(1060, 0, "Sangeet film still", [239, 100]) },
];

export const testimonials: Testimonial[] = [
  { quote: "He caught moments we didn't even know happened. My father crying during the pheras — I never saw it until the album.", name: "Anika & Rohan", context: "Wedding, Mahabalipuram", photo: ph(1016, 0, "Anika and Rohan", [4, 5]) },
  { quote: "Calm, invisible and somehow everywhere. Our families still talk about how easy he was to have around.", name: "Priya & Arjun", context: "Wedding, Thanjavur", photo: ph(1068, 0, "Priya and Arjun", [4, 5]) },
  { quote: "The campaign photos sold out our first collection. They looked like our brand felt, which nobody had managed before.", name: "Loom Studio", context: "Brand campaign", photo: ph(1052, 0, "Loom Studio", [4, 5]) },
];

export const services: Service[] = [
  {
    name: "Weddings", blurb: "Full-day coverage, told as a story.",
    includes: ["Candid + traditional photography", "Wedding film and highlight reel", "Private online gallery", "Heirloom album option"],
    basePrice: 75000, baseHours: 10, extraHourPrice: 6000,
    addOns: [{ name: "Second photographer", price: 15000 }, { name: "Drone coverage", price: 12000 }, { name: "Pre-wedding shoot", price: 20000 }, { name: "Heirloom album (40 pages)", price: 18000 }],
  },
  {
    name: "Portraits & Pre-wedding", blurb: "An unhurried session in a place that means something.",
    includes: ["2–3 hour session, 2 locations", "40+ edited photographs", "Short reel for Instagram", "Styling and location help"],
    basePrice: 12000, baseHours: 3, extraHourPrice: 3000,
    addOns: [{ name: "Short film (60–90 s)", price: 8000 }, { name: "Extra location", price: 3000 }, { name: "Printed portraits (set of 10)", price: 4000 }],
  },
  {
    name: "Brands & Events", blurb: "Campaigns, launches and celebrations.",
    includes: ["Shot list and moodboard", "Photo + short-form video", "Usage rights for web and social", "48-hour preview selects"],
    basePrice: 20000, baseHours: 4, extraHourPrice: 4000,
    addOns: [{ name: "Same-day edits", price: 6000 }, { name: "Reels package (3 reels)", price: 9000 }, { name: "Extended usage rights", price: 10000 }],
  },
];

export const blockedDates: BlockedDate[] = [
  { date: "2026-12-12", note: "Wedding, Mahabalipuram" },
  { date: "2026-12-13", note: "Wedding, Mahabalipuram" },
  { date: "2027-01-24", note: "Booked" },
];

export const categories: ("All" | Category)[] = ["All", "Weddings", "Pre-wedding", "Portraits", "Brands", "Events"];

// A before/after pair on the first album shows off the retouching slider.
albums[0].beforeAfter = {
  before: ph(1022, 0, "Straight out of camera", [3, 2], "?grayscale&blur=1"),
  after: ph(1022, 0, "Final edit", [3, 2]),
};

export const posts: Post[] = [
  {
    slug: "a-wedding-by-the-sea-mahabalipuram",
    title: "A wedding by the sea: Anika and Rohan in Mahabalipuram",
    excerpt: "Two days of salt air and marigolds, and how we planned the light around the tide.",
    date: "2026-12-20",
    city: "Mahabalipuram",
    cover: ph(1011, 0, "Anika and Rohan on the shore", [3, 2]),
    photos: [ph(1016, 0, "The mehendi under the casuarinas", [3, 2]), ph(1019, 1, "First look at golden hour", [4, 5]), ph(1022, 2, "The baraat on the beach road", [3, 2])],
    body: `Anika and Rohan wanted a wedding that felt like a weekend with friends, not a production. So we planned around two things: the tide and the light.

## Planning around the sun
In December the light on the Coromandel coast turns gold around 4:45 pm and is gone by 5:40. We moved the first look to 5:05 and kept the couple portraits to fifteen minutes so they could get back to their guests.

[photo 2]

## The details that mattered
Marigold strings from the family's own temple, a grandmother's silk sari reworked into the bride's dupatta, and a playlist the cousins argued about for weeks.

> "We didn't want posed photos. We wanted to remember how it felt." — Anika

[photo 1]

If you are planning a beach wedding on the East Coast Road, book the first look for the last hour of sun and keep a plan B under cover: the wind picks up fast after dark.

[photo 3]`,
    published: true,
  },
  {
    slug: "how-to-plan-a-pre-wedding-shoot-in-ooty",
    title: "How to plan a pre-wedding shoot in Ooty",
    excerpt: "Fog, tea gardens and the one hour of light worth getting up for.",
    date: "2026-09-02",
    city: "Ooty",
    cover: ph(1018, 0, "Mist over the Nilgiris", [3, 2]),
    photos: [ph(1036, 0, "A winding road through the tea estates", [3, 2]), ph(1043, 1, "The couple in the fog", [4, 5])],
    body: `Ooty rewards early risers. Between 6:30 and 7:30 am the valley fills with soft fog that lifts in layers, and the tea estates are empty.

## When to go
September to November gives you fog and green slopes without the monsoon. Avoid long weekends: the viewpoints fill up by nine.

[photo 1]

## What to wear
Layers in deep colours: rust, bottle green, mustard. They hold their own against the green and the grey.

[photo 2]

We usually plan two locations no more than twenty minutes apart, so the shoot stays relaxed and you are back for breakfast.`,
    published: true,
  },
];

export const cities: CityPage[] = [
  {
    slug: "wedding-photographer-in-chennai",
    city: "Chennai",
    headline: "Wedding photographer in Chennai",
    intro: "Candid, story-led wedding photography and films across Chennai, from temple muhurthams at dawn to beach receptions on the East Coast Road.",
    body: `I am based in Chennai and photograph weddings in every corner of the city: Mylapore temple ceremonies, hotel receptions in Guindy, and sangeets that run past midnight in Anna Nagar.

## How I work
A small team, no staged poses, and a full plan for the light and the rituals before the day. You get a private online gallery within two weeks and the film within six.

## Popular venues I know well
Temple weddings in Mylapore and Triplicane, beach venues along ECR, and the big hotel ballrooms in Guindy and Teynampet.`,
    match: "Chennai, ECR, East Coast Road, Mahabalipuram",
    cover: null,
    published: true,
  },
  {
    slug: "wedding-photographer-in-pondicherry",
    city: "Pondicherry",
    headline: "Wedding and portrait photographer in Pondicherry",
    intro: "Destination weddings and portraits in Pondicherry's French Quarter, beaches and heritage villas.",
    body: `Pondicherry is one of my favourite places to photograph: pastel walls, quiet streets in White Town and evening light off the Bay of Bengal.

## Destination weddings
I travel from Chennai the day before to scout the venue and plan around the light. Most couples here choose an intimate guest list and a long portrait session in the French Quarter.`,
    match: "Pondicherry, Puducherry, Auroville",
    cover: null,
    published: true,
  },
];

export const localContent: Content = { settings, albums, films, testimonials, services, posts, cities };
