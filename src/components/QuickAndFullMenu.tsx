"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, m } from "motion/react";
import { Search } from "lucide-react";
import {
  MENU_ITEMS,
  QUICK_DRINKS,
  QUICK_FOOD,
  getCategoryImage,
  getDietaryBadge,
  toTerseDescriptor,
} from "@/lib/scava";
import { BRAND_EASE_TUPLE, ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";
import { CAFE_CONTENT } from "@/content/cafe-content";
import ScrubText from "@/components/ScrubText";

const MENU_TAB_GROUPS = [
  { key: "Featured", label: "featured (6)", categories: null },
  {
    key: "matcha-boba",
    label: "matcha & boba",
    categories: ["01 Matcha", "03 Boba Tea"],
  },
  {
    key: "cold-coffee-brew",
    label: "cold coffee & brew",
    categories: ["04 Cold Coffee", "05 Cold Brew"],
  },
  {
    key: "hot-coffee-cocoa",
    label: "hot coffee & cocoa",
    categories: ["06 Hot Coffee", "02 Chocolate Drinks"],
  },
  {
    key: "mains-pastas",
    label: "mains & pastas",
    categories: ["07 Non-Veg Mains", "08 Veg Mains", "09 Pastas"],
  },
  {
    key: "starters-salad",
    label: "starters & salad",
    categories: ["10 Non-Veg Starters", "11 Veg Starters", "14 Salad"],
  },
  {
    key: "breakfast-gelato",
    label: "breakfast & gelato",
    categories: ["13 Breakfast", "12 Gelatos"],
  },
  { key: "All", label: `all (${MENU_ITEMS.length})`, categories: null },
] as const;

const FEATURED_MENU_NAMES = new Set([
  "Ceremonial Matcha",
  "Scava Boba Tea",
  "Vietnamese Cold Coffee",
  "Cortado",
  "Kadai Kodi Rice with Rich Chicken Jus",
  "Espresso French Toast",
]);

function TabularCount({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    ensureGsapRegistered();
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const obj = { val: Math.max(0, Math.floor(target * 0.65)) };
    gsap.to(obj, {
      val: target,
      duration: 0.85,
      ease: "power3.out",
      onUpdate: () => {
        if (el) el.textContent = `${Math.round(obj.val)}${suffix}`;
      },
      scrollTrigger: {
        trigger: el,
        start: "top 90%",
        once: true,
      },
    });
  }, [target, suffix]);

  return (
    <span ref={ref} className="tabular-nums">
      {target}
      {suffix}
    </span>
  );
}

export default function QuickAndFullMenu() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("Featured");
  const [dietaryFilter, setDietaryFilter] = useState<"All" | "Veg" | "Non-Veg">("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (prefersReducedMotion()) return;

      gsap.utils.toArray<HTMLElement>(".quick-pane").forEach((pane, idx) => {
        gsap.fromTo(
          pane,
          { y: 24 },
          {
            y: 0,
            duration: 0.65,
            delay: idx * 0.06,
            ease: "power3.out",
            scrollTrigger: {
              trigger: pane,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const activeGroup = MENU_TAB_GROUPS.find((g) => g.key === selectedCategory);
    return MENU_ITEMS.filter((item) => {
      const searchingOrFilteringDiet = q.length > 0 || dietaryFilter !== "All";
      if (selectedCategory === "Featured" && !searchingOrFilteringDiet) {
        if (!FEATURED_MENU_NAMES.has(item.name)) return false;
      } else if (activeGroup?.categories) {
        if (!(activeGroup.categories as readonly string[]).includes(item.category)) return false;
      }
      if (dietaryFilter === "Veg") {
        const lbl = item.dietary_label_as_reported.toLowerCase();
        if (!lbl.includes("vegetarian") && !lbl.includes("veg / non-veg")) return false;
      }
      if (dietaryFilter === "Non-Veg") {
        const lbl = item.dietary_label_as_reported.toLowerCase();
        if (!lbl.includes("non-veg")) return false;
      }
      if (q) {
        const hay = `${item.name} ${item.category} ${item.description_as_reported}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, dietaryFilter, searchQuery]);

  return (
    <section ref={sectionRef} className="bg-[var(--color-taupe)] py-8 md:py-14">
      <div className="mx-auto max-w-[1440px] space-y-12 px-2 md:px-4">
        {/* MOKA Sticky Quick Menu */}
        <div id="quick-menu" className="grid scroll-mt-20 grid-cols-1 items-start gap-3 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[16px] bg-[var(--color-espresso)] p-7 text-[var(--color-cream)] md:p-10 lg:sticky lg:top-4 lg:col-span-5">
            <div>
              <span className="font-display text-2xl font-extrabold tracking-[0.04em] text-[var(--color-butter)] lowercase">
                {CAFE_CONTENT.stickyMenu.eyebrow}
              </span>
              <ScrubText
                as="h2"
                text={CAFE_CONTENT.stickyMenu.scrubStatement}
                highlightWords={CAFE_CONTENT.stickyMenu.highlightWordsButter}
                secondaryHighlightWords={CAFE_CONTENT.stickyMenu.highlightWordsPink}
                fromColor="#CBB4A3"
                toColor="#FEFAE7"
                highlightColor="#FFFFA8"
                secondaryHighlightColor="#FFBAD8"
                className="font-display mt-4 text-[clamp(2.75rem,5vw,4.5rem)] leading-[0.88] font-black tracking-[0.02em] lowercase"
              />
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/15 pt-5">
              <div>
                <p className="font-display text-4xl font-black text-[var(--color-butter)]">
                  <TabularCount target={57} suffix="+1" />
                </p>
                <p className="font-mono-meta text-[11px] text-[var(--color-cream)]/80 uppercase">
                  menu items + plant milk
                </p>
              </div>
              <div>
                <p className="font-display text-4xl font-black text-[var(--color-sage)]">
                  <TabularCount target={14} />
                </p>
                <p className="font-mono-meta text-[11px] text-[var(--color-cream)]/80 uppercase">
                  kitchen &amp; bar categories
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="quick-pane rounded-[16px] bg-[var(--color-butter)] p-6 text-[var(--color-espresso)] md:p-8">
              <div className="flex items-center justify-between border-b border-[var(--color-espresso)]/20 pb-3">
                <h3 className="font-display text-3xl font-black tracking-tight lowercase">
                  drinks
                </h3>
                <span className="font-mono-meta text-xs font-semibold tabular-nums uppercase">
                  ₹150 – ₹395
                </span>
              </div>
              <ul className="mt-4 divide-y divide-[var(--color-espresso)]/12">
                {QUICK_DRINKS.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-baseline justify-between gap-4 py-2.5 transition-colors hover:bg-[var(--color-espresso)]/5"
                  >
                    <span className="font-display text-xl font-bold tracking-tight lowercase">
                      {item.name}
                    </span>
                    <span className="font-mono-meta text-sm font-semibold tabular-nums">
                      {item.price_display ?? "see menu"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="quick-pane rounded-[16px] bg-[var(--color-espresso)] p-6 text-[var(--color-cream)] md:p-8">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <h3 className="font-display text-3xl font-black tracking-tight text-[var(--color-butter)] lowercase">
                  food &amp; gelato
                </h3>
                <span className="font-mono-meta text-xs font-semibold text-[var(--color-butter)] tabular-nums uppercase">
                  ₹199 – ₹595
                </span>
              </div>
              <ul className="mt-4 divide-y divide-white/10">
                {QUICK_FOOD.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-baseline justify-between gap-4 py-2.5 transition-colors hover:bg-white/5"
                  >
                    <span className="font-display text-xl font-bold tracking-tight lowercase">
                      {item.name}
                    </span>
                    <span className="font-mono-meta text-sm font-semibold text-[var(--color-butter)] tabular-nums">
                      {item.price_display ?? "₹239 / ₹449*"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Exact MOKA #gridmenu Recreation (Image 1: #362618 box, rectangular outline tabs, overhead photo + 3-line metadata) */}
        <section
          id="gridmenu"
          className="scroll-mt-20 rounded-[16px] bg-[var(--color-espresso)] px-5 py-14 text-[var(--color-cream)] md:px-14 md:py-24"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-[clamp(2.2rem,4vw,3.2rem)] leading-none font-extrabold tracking-[0.04em] text-[var(--color-butter)] lowercase">
                full menu
              </h2>
              <p className="font-mono-meta mt-2 text-xs text-[var(--color-taupe-readable)]">
                showing {filteredItems.length} of {MENU_ITEMS.length} scava items · confirm prices
                &amp; gelato scoop sizes on order
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="relative block">
                <span className="sr-only">Search menu items</span>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-taupe-readable)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="search matcha, pasta, gelato..."
                  className="min-h-[44px] w-full rounded-[4px] border-2 border-[var(--color-taupe)] bg-[var(--color-espresso-deep)] pr-4 pl-10 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-taupe-readable)]/70 focus:border-[var(--color-butter)] focus:outline-none sm:w-64"
                />
              </label>

              <div
                role="group"
                aria-label="Dietary filter"
                className="flex gap-2"
              >
                {(["All", "Veg", "Non-Veg"] as const).map((diet) => {
                  const active = dietaryFilter === diet;
                  return (
                    <button
                      key={diet}
                      type="button"
                      data-moka-cursor="dot"
                      onClick={() => setDietaryFilter(diet)}
                      className={`font-display min-h-[44px] cursor-pointer rounded-[4px] border-2 px-4 text-base font-bold tracking-[0.06em] lowercase transition-colors ${
                        active
                          ? "border-[#6E5442] bg-[#6E5442] text-[var(--color-butter)]"
                          : "border-[var(--color-taupe)] bg-transparent text-[var(--color-taupe-readable)] hover:text-[var(--color-butter)]"
                      }`}
                    >
                      {diet}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Exact MOKA Single-Row Rectangular Border Tabs */}
          <div
            role="tablist"
            aria-label="Menu categories"
            className="mt-6 flex flex-wrap gap-2.5"
          >
            {MENU_TAB_GROUPS.map((tab) => {
              const active = selectedCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-moka-cursor="dot"
                  onClick={() => setSelectedCategory(tab.key)}
                  className={`font-display min-h-[44px] cursor-pointer rounded-[4px] border-2 px-4 py-2 text-lg leading-none font-bold tracking-[0.06em] lowercase transition-colors ${
                    active
                      ? "border-[#6E5442] bg-[#6E5442] text-[var(--color-butter)]"
                      : "border-[var(--color-taupe)] bg-transparent text-[var(--color-taupe-readable)] hover:text-[var(--color-butter)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredItems.length === 0 ? (
            <div className="mt-10 rounded-[16px] border border-[var(--color-taupe)] p-8 text-center">
              <p className="text-base font-medium text-[var(--color-butter)]">
                No menu items match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setDietaryFilter("All");
                  setSearchQuery("");
                }}
                className="mt-4 min-h-[44px] cursor-pointer rounded-[4px] bg-[var(--color-butter)] px-5 text-xs font-bold text-[var(--color-espresso)] lowercase"
              >
                reset filters
              </button>
            </div>
          ) : (
            <m.div
              layout
              className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item) => {
                  const dietBadge = getDietaryBadge(item.dietary_label_as_reported);
                  return (
                    <m.article
                      layout
                      key={`${item.category}-${item.name}`}
                      data-moka-cursor="dot"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.24, ease: BRAND_EASE_TUPLE }}
                      className="group flex flex-col"
                    >
                      <div className="relative h-[280px] w-full overflow-hidden rounded-[16px] bg-[var(--color-espresso-deep)] md:h-[340px]">
                        <Image
                          src={getCategoryImage(item.category)}
                          alt={`${item.name} concept visual`}
                          fill
                          loading="eager"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 md:group-hover:scale-[1.04]"
                        />
                        {dietBadge && (
                          <span
                            className={`font-mono-meta absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                              dietBadge === "Veg"
                                ? "bg-[var(--color-sage)] text-[var(--color-espresso)]"
                                : dietBadge === "Non-Veg"
                                ? "bg-[#9E2A1B] text-white"
                                : "bg-[var(--color-butter)] text-[var(--color-espresso)]"
                            }`}
                          >
                            {dietBadge}
                          </span>
                        )}
                      </div>

                      {/* Exact MOKA 3-Line Stack Below Card Image */}
                      <div className="flex flex-col gap-1 py-3">
                        <h3 className="font-display text-2xl leading-tight font-extrabold tracking-[0.04em] text-[var(--color-taupe-readable)] lowercase">
                          {item.name}
                        </h3>
                        <h4 className="font-display text-base leading-[1.15] font-bold tracking-[0.04em] text-[var(--color-butter)] lowercase">
                          {toTerseDescriptor(item.description_as_reported)}
                        </h4>
                        <p className="font-display text-2xl leading-tight font-extrabold tracking-[0.04em] text-[var(--color-taupe-readable)] tabular-nums lowercase">
                          {item.price_display ?? "multi-option"}
                        </p>
                      </div>
                    </m.article>
                  );
                })}
              </AnimatePresence>
            </m.div>
          )}
        </section>
      </div>
    </section>
  );
}
