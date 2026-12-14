import { BOOKING_URL, MAPS_DIRECTIONS_URL, OFFICIAL_SITE_URL, WHATSAPP_URL } from "@/lib/scava";

/**
 * LAYER B — CENTRALIZED EDITABLE CAFÉ & COURT CONTENT
 * Edit any brand name, logo image path, menu copy, court specs, images, or contact links here
 * without touching Layer A layout, shaders, physics, or scroll choreography.
 */
export const CAFE_CONTENT = {
  brand: {
    name: "scava",
    // Optional: set a path like "/images/scava-logo.png" to swap the Modak wordmark for a supplied logo image
    logoImageSrc: "" as string,
    tagline: "coffee. court. culture.",
    legalEntity: "SRI VENKATESWARA GAMING AND CAFEYEE SERVICES",
  },
  contact: {
    email: "hello@scava.in",
    emailHref: "mailto:hello@scava.in",
    phoneDisplay: "+91 81063 09567",
    phoneHref: "tel:+918106309567",
    address:
      "D. No. 26-12-1077/3 & 26-12-1077/4, Beside Bharat Petrol Bunk, Kondayapalem Road, Kondayapalem, SPSR Nellore, Andhra Pradesh 524004",
    hoursSummary: "Courts: 5:00 AM – 11:00 PM · Café: 11:00 AM – 11:00 PM (Provisional)",
    websiteUrl: OFFICIAL_SITE_URL,
    bookingUrl: BOOKING_URL,
    whatsappUrl: WHATSAPP_URL,
    mapsUrl: MAPS_DIRECTIONS_URL,
  },
  hero: {
    primaryImage: "/images/hero-espresso-pour.jpg",
    secondaryImage: "/images/hero-court-dusk.jpg",
    statement:
      "a hybrid coffee & pickleball club for good coffee, fresh food, days that start solo, get social, take a rally, and somehow end with you still here.",
    cityLabel: "nellore",
    hoursLine: "opening hours 5 am – 11 pm (courts) · 11 am – 11 pm (café*)",
  },
  about: {
    l1ScrubText:
      "coffee when you need a pause, food when you’re hungry, three courts when you want a rally, and somewhere warm to stay while the day figures itself out.",
    l2ManifestoText:
      "ceremonial matcha, cold brew on tap, careful roasting, beginner clinics & floodlights till 11 pm. coffee people will get it. everyone else gets really good coffee.",
    l3Photo: "/images/venue-interior-lounge.jpg",
    l3CurvedText:
      "coffee · court · culture · nellore · floodlights till 11 pm · cold brew on tap · ",
    l4StickyTitle: "new this week",
    l4StickyBody:
      "Saturday community mixers, small-batch beginner pickleball clinics, and 57 café favourites served daily till 11:00 PM.",
    l4CtaLabel: "explore community board",
    l4CtaHref: "#articles",
    rightCards: {
      r1Photo: "/images/lifestyle-cafe-rally.jpg",
      r2Photo: "/images/menu-cold-brew.jpg",
      r2Eyebrow: "share if you’re nice",
      r2CardLabel: "cold coffee & cold brew",
      r2CardHighlight: "₹269 – ₹335",
      r3Photo: "/images/hero-court-dusk.jpg",
      r3Top: "name a better duo.",
      r3Mid: "court +\ncold brew",
      r3Bottom: "5 am – 11 pm",
      r4Title: "i hit a dink, almost",
      r4Subtitle:
        "This is not an intimidating pro academy. It’s small-batch clinics, paddles included, friendly rallies, and espresso straight after.",
      r4Details: [
        "Every Saturday",
        "Floodlit Courts 1, 2 & 3",
        "SCAVA Café & Pickleball, Nellore",
        "Beginner · Intermediate · Junior",
      ],
      r5Photo: "/images/menu-gelato-plate.jpg",
      r5Eyebrow: "zero crumbs",
      r5Title: "left.",
    },
  },
  stickyMenu: {
    eyebrow: "menu",
    scrubStatement:
      "first sips, fast rallies, matcha pours, cold brew on tap, crisp starters, handmade gelato, warm cups",
    highlightWordsPink: ["matcha", "cold", "gelato,"],
    highlightWordsButter: ["first", "rallies,", "warm", "cups"],
  },
  merchCourts: {
    curvedText: "book a court · book a court · three floodlit courts · book a court · ",
    slides: [
      {
        id: "slide-1",
        theme: "butter" as const,
        image: "/images/hero-court-dusk.jpg",
        title: "three floodlit courts",
        description:
          "Regulation cushioned acrylic outdoor courts lit from 5:00 AM till 11:00 PM with tournament nets and bright floodlights.",
        priceOrTag: "5 am – 11 pm",
        ctaLabel: "book now",
        ctaHref: BOOKING_URL,
      },
      {
        id: "slide-2",
        theme: "espresso" as const,
        image: "/images/lifestyle-cafe-rally.jpg",
        title: "under 60s court booking",
        description:
          "Pick Court 1, 2 or 3 for 30, 60, 90 or 120 minutes online on scava.in/book. Full refund when cancelled over 24 hours ahead.",
        priceOrTag: "scava.in/book",
        ctaLabel: "check slots",
        ctaHref: BOOKING_URL,
      },
      {
        id: "slide-3",
        theme: "butter" as const,
        image: "/images/community-friends-bench.jpg",
        title: "beginner & junior clinics",
        description:
          "Small-batch coaching clinics for first-timers, intermediates, and juniors — plus Saturday community mixers across Nellore.",
        priceOrTag: "paddles free",
        ctaLabel: "join a clinic",
        ctaHref: WHATSAPP_URL,
      },
      {
        id: "slide-4",
        theme: "espresso" as const,
        image: "/images/venue-interior-lounge.jpg",
        title: "showers, lockers & café",
        description:
          "Changing rooms with fresh towels, showers, lockers, free covered parking, Wi-Fi tables, and cold brew right off the court.",
        priceOrTag: "all-inclusive",
        ctaLabel: "visit scava",
        ctaHref: MAPS_DIRECTIONS_URL,
      },
    ],
  },
  spaces: {
    heading: "inside scava",
    scenes: [
      {
        id: "lounge",
        label: "low-lit café lounge",
        caption:
          "Long communal tables, two-seaters, reliable Wi-Fi, and plug points built for unhurried work and late-night coffee.",
        src: "/images/venue-interior-lounge.jpg",
      },
      {
        id: "courts",
        label: "floodlit outdoor courts",
        caption:
          "Three regulation cushioned acrylic courts lit from 5:00 AM till 11:00 PM with tournament nets and court-side benches.",
        src: "/images/hero-court-dusk.jpg",
      },
      {
        id: "bar",
        label: "cold brew tap & espresso",
        caption:
          "Ceremonial matcha, cold brew on tap, boba tea, and espresso pours mixed fresh right beside the glass court view.",
        src: "/images/menu-cold-brew.jpg",
      },
      {
        id: "mixers",
        label: "between-games culture",
        caption:
          "Changing rooms, fresh towels, showers, lockers, and court-side tables where post-match cool downs stretch into dinner.",
        src: "/images/community-friends-bench.jpg",
      },
    ],
  },
  roastCards: {
    backdropTitle: "court to coffee",
    cards: [
      {
        name: "courts 1, 2 & 3",
        type: "outdoor acrylic",
        staffPick: true,
        specs: [
          { label: "surface", value: "cushioned acrylic" },
          { label: "lighting", value: "evening floodlights" },
          { label: "hours", value: "5:00 am – 11:00 pm" },
          { label: "gear", value: "paddles & balls free" },
        ],
        meter1: { label: "cushion", score: 5 },
        meter2: { label: "visibility", score: 5 },
        chips: ["30–120 min", "scava.in/book"],
      },
      {
        name: "espresso & cold brew",
        type: "specialty bar",
        staffPick: true,
        specs: [
          { label: "signature", value: "vietnamese cold coffee" },
          { label: "pour", value: "classic cold brew tap" },
          { label: "milk swap", value: "oat / almond +₹80" },
          { label: "price range", value: "₹150 – ₹335" },
        ],
        meter1: { label: "body", score: 4 },
        meter2: { label: "crema", score: 5 },
        chips: ["espresso", "cold brew"],
      },
      {
        name: "matcha & boba bar",
        type: "house pours",
        staffPick: false,
        specs: [
          { label: "hero cup", value: "ceremonial matcha" },
          { label: "seasonal", value: "mango & berry matcha" },
          { label: "boba", value: "scava house boba tea" },
          { label: "price range", value: "₹229 – ₹395" },
        ],
        meter1: { label: "umami", score: 5 },
        meter2: { label: "sweetness", score: 2 },
        chips: ["whisked", "iced"],
      },
      {
        name: "kitchen & gelato",
        type: "all-day plates",
        staffPick: true,
        specs: [
          { label: "starters", value: "nellore crispy burner" },
          { label: "mains", value: "kadai kodi rice + jus" },
          { label: "breakfast", value: "espresso french toast" },
          { label: "dessert", value: "5 handmade gelatos" },
        ],
        meter1: { label: "spice", score: 4 },
        meter2: { label: "richness", score: 5 },
        chips: ["veg", "non-veg"],
      },
    ],
  },
  filler: {
    photo: "/images/venue-interior-lounge.jpg",
    gravityPills: [
      "floodlights till 11 pm",
      "oat milk +₹80",
      "cold brew on tap",
      "paddles included",
      "ceremonial matcha",
      "showers & lockers",
      "covered parking",
    ],
  },
  feed: {
    backdropTitle: "from our feed",
    spotlightPhoto: "/images/lifestyle-cafe-rally.jpg",
    eyebrow: "visit us online",
    handleLabel: "scava.in",
    handleHref: OFFICIAL_SITE_URL,
    wingPhotos: [
      "/images/menu-cold-brew.jpg",
      "/images/hero-court-dusk.jpg",
      "/images/menu-gelato-plate.jpg",
      "/images/menu-matcha-boba.jpg",
      "/images/signature-food-spread.jpg",
      "/images/community-friends-bench.jpg",
    ],
  },
  team: {
    scrubStatement:
      "we pour espresso, rack paddles, and host players from kondayapalem, vedayapalem, ramamurthy nagar, ambedkar nagar & balaji nagar.",
    cards: [
      {
        title: "small-batch clinics for first-timers",
        name: "beginner clinics",
        image: "/images/hero-court-dusk.jpg",
      },
      {
        title: "third-shot drops & youth drills",
        name: "intermediate & junior",
        image: "/images/lifestyle-cafe-rally.jpg",
      },
      {
        title: "fair matchups every saturday night",
        name: "saturday mixers",
        image: "/images/community-friends-bench.jpg",
      },
      {
        title: "plug points, wi-fi & court views",
        name: "café & lounge",
        image: "/images/venue-interior-lounge.jpg",
      },
      {
        title: "5 handmade gelatos & espresso toast",
        name: "all-day kitchen",
        image: "/images/menu-gelato-plate.jpg",
      },
    ],
  },
  communityBoard: {
    eyebrow: "community board",
    headline:
      "a little corner for what’s happening across our courts, kitchen and social nights.",
    columns: [
      {
        category: "events",
        items: [
          {
            label: "saturday mixers & club leagues — kondayapalem",
            href: "#events",
          },
          {
            label: "birthday celebrations & private court buyouts",
            href: "#events",
          },
          {
            label: "corporate offsites, tournaments & brand launches",
            href: "#events",
          },
        ],
      },
      {
        category: "coaching",
        items: [
          {
            label: "beginner pickleball clinics (paddles & balls included)",
            href: "#courts",
          },
          {
            label: "intermediate & junior evening drills (5 am – 11 pm)",
            href: "#courts",
          },
          {
            label: "changing rooms, towels, showers & lockers on site",
            href: "#inside-scava",
          },
        ],
      },
      {
        category: "memberships",
        items: [
          {
            label: "weekly pass · 7 days / 7 fixed daily court sessions",
            href: `${WHATSAPP_URL}?text=${encodeURIComponent("Hi SCAVA, please share Weekly membership pricing.")}`,
          },
          {
            label: "monthly pass · 30 days / 30 fixed daily court sessions",
            href: `${WHATSAPP_URL}?text=${encodeURIComponent("Hi SCAVA, please share Monthly membership pricing.")}`,
          },
          {
            label: "annual pass · 365 days / 365 fixed daily court sessions",
            href: `${WHATSAPP_URL}?text=${encodeURIComponent("Hi SCAVA, please share Annual membership pricing.")}`,
          },
        ],
      },
    ],
  },
  footer: {
    waveText:
      "ceremonial matcha · cold brew on tap · three floodlit courts · vietnamese cold coffee · boba tea · handmade gelato · saturday mixers · ",
  },
};
