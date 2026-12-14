import rawMenu from "@/data/menu.json";
import rawReviews from "@/data/reviews.json";
import rawVenue from "@/data/venue.json";

export interface MenuItem {
  category: string;
  name: string;
  price_inr: number | null;
  price_display: string | null;
  dietary_label_as_reported: string;
  description_as_reported: string;
  verification_status: string;
}

export interface ReviewSummary {
  reviewer: string;
  area: string;
  source_as_reported: string;
  summary: string;
}

export const MENU_ITEMS: MenuItem[] = rawMenu as MenuItem[];
export const REVIEW_SUMMARIES: ReviewSummary[] = rawReviews as ReviewSummary[];
export const VENUE_DATA = rawVenue;

export const OFFICIAL_SITE_URL = "https://www.scava.in/";
export const BOOKING_URL = "https://www.scava.in/book";
export const WHATSAPP_URL = "https://wa.me/918106309567";
export const MAPS_DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=SCAVA%2C%20Kondayapalem%20Road%2C%20Nellore%2C%20Andhra%20Pradesh%20524004";

// Contact & redirect channels routed to verified SCAVA site / WhatsApp / Phone until final socials arrive
export const VERIFIED_CONTACT = {
  website: OFFICIAL_SITE_URL,
  phoneDisplay: "+91 81063 09567",
  phoneHref: "tel:+918106309567",
  email: "hello@scava.in",
  emailHref: "mailto:hello@scava.in",
};

export const MENU_CATEGORIES: string[] = Array.from(
  new Set(MENU_ITEMS.map((item) => item.category))
);

export function formatCategoryShort(category: string): string {
  return category.replace(/^\d+\s+/, "");
}

export function getDietaryBadge(label: string): "Veg" | "Non-Veg" | "Add-on" | null {
  const lower = label.toLowerCase();
  if (lower === "vegetarian" || lower === "veg / non-veg option") {
    return lower.includes("non-veg") ? null : "Veg";
  }
  if (lower === "non-vegetarian") return "Non-Veg";
  if (lower === "add-on") return "Add-on";
  return null;
}

export function getCategoryImage(category: string): string {
  const c = category.toLowerCase();
  if (c.includes("matcha") || c.includes("boba")) return "/images/menu-matcha-boba.jpg";
  if (c.includes("cold coffee") || c.includes("cold brew")) return "/images/menu-cold-brew.jpg";
  if (c.includes("coffee") || c.includes("chocolate")) return "/images/hero-espresso-pour.jpg";
  if (c.includes("gelato") || c.includes("breakfast")) return "/images/menu-gelato-plate.jpg";
  if (c.includes("mains") || c.includes("pastas") || c.includes("starters") || c.includes("salad")) {
    return "/images/signature-food-spread.jpg";
  }
  return "/images/venue-interior-lounge.jpg";
}

export function toTerseDescriptor(desc: string): string {
  const clean = desc.replace(/\.$/, "").trim();
  const words = clean.split(/\s+/).slice(0, 6).join(" ");
  return words.toLowerCase() + (clean.split(/\s+/).length > 6 ? "…" : ".");
}

export const QUICK_DRINKS = MENU_ITEMS.filter((i) =>
  [
    "Ceremonial Matcha",
    "Mango Matcha",
    "Scava Boba Tea",
    "Vietnamese Cold Coffee",
    "Classic Cold Brew",
    "Cortado",
    "Spanish Latte",
    "Hot Chocolate",
  ].includes(i.name)
);

export const QUICK_FOOD = MENU_ITEMS.filter((i) =>
  [
    "Espresso French Toast",
    "Sunrise Quinoa Bliss",
    "Kadai Kodi Rice with Rich Chicken Jus",
    "Nellore Crispy Burner Chicken",
    "Crispy Burner Paneer",
    "Mushrooms Piratal Herb Rice with Cauliflower Vellai Kurima",
    "Alfredo Penne",
    "Alphonso Mango",
  ].includes(i.name)
);

export const SIGNATURE_SHOWCASE = [
  {
    name: "Ceremonial Matcha",
    category: "matcha · signature pour",
    price: "₹359",
    note: "Ceremonial-grade matcha whisked with hot water and milk. Vegetal, quiet, unsweetened unless asked.",
    image: "/images/menu-matcha-boba.jpg",
    theme: "espresso" as const,
  },
  {
    name: "Espresso French Toast",
    category: "breakfast · signature plate",
    price: "₹415",
    note: "Toast soaked in espresso custard and griddled to a caramel edge. Served with a small espresso milk pour.",
    image: "/images/menu-gelato-plate.jpg",
    theme: "butter" as const,
  },
  {
    name: "Vietnamese Cold Coffee",
    category: "cold coffee · tap favorite",
    price: "₹300",
    note: "Strong dark coffee over condensed milk and ice — built for post-rally cooldowns.",
    image: "/images/menu-cold-brew.jpg",
    theme: "butter" as const,
  },
  {
    name: "Kadai Kodi Rice + Chicken Jus",
    category: "non-veg mains · big plates",
    price: "₹485",
    note: "Kadai chicken with onion, capsicum and coarse masala over rice with a rich chicken jus and soft omelette ribbons.",
    image: "/images/signature-food-spread.jpg",
    theme: "espresso" as const,
  },
  {
    name: "Scava Boba Tea",
    category: "boba tea · house blend",
    price: "₹349",
    note: "The house boba tea, blended to our own recipe with chewy tapioca pearls over iced tea.",
    image: "/images/menu-matcha-boba.jpg",
    theme: "espresso" as const,
  },
  {
    name: "Nellore Crispy Burner Chicken",
    category: "non-veg starters · local heat",
    price: "₹320",
    note: "Chicken marinated in a bold Nellore-style masala and fried to a charred, smoky edge. Crisp outside, juicy through.",
    image: "/images/hero-espresso-pour.jpg",
    theme: "butter" as const,
  },
];
