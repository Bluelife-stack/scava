"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import { REVIEW_SUMMARIES, WHATSAPP_URL } from "@/lib/scava";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";
import ScrubText from "@/components/ScrubText";

const FEED_WINGS = [
  {
    id: "wing-1",
    src: CAFE_CONTENT.feed.wingPhotos[0],
    label: "cold brew tap",
    fromVars: { x: 100, y: 70, rotate: 0, scale: 0.75 },
    toVars: { x: -12, y: -14, rotate: -7, scale: 1 },
  },
  {
    id: "wing-2",
    src: CAFE_CONTENT.feed.wingPhotos[1],
    label: "courts 1–3",
    fromVars: { x: -100, y: 70, rotate: 0, scale: 0.75 },
    toVars: { x: 14, y: -16, rotate: 6, scale: 1 },
  },
  {
    id: "wing-3",
    src: CAFE_CONTENT.feed.wingPhotos[2],
    label: "handmade gelato",
    fromVars: { x: 110, y: 0, rotate: 0, scale: 0.75 },
    toVars: { x: -18, y: 4, rotate: 5, scale: 1 },
  },
  {
    id: "wing-4",
    src: CAFE_CONTENT.feed.wingPhotos[3],
    label: "matcha & boba",
    fromVars: { x: -110, y: 0, rotate: 0, scale: 0.75 },
    toVars: { x: 18, y: 4, rotate: -5, scale: 1 },
  },
  {
    id: "wing-5",
    src: CAFE_CONTENT.feed.wingPhotos[4],
    label: "all-day kitchen",
    fromVars: { x: 96, y: -64, rotate: 0, scale: 0.75 },
    toVars: { x: -14, y: 12, rotate: -4, scale: 1 },
  },
  {
    id: "wing-6",
    src: CAFE_CONTENT.feed.wingPhotos[5],
    label: "saturday mixers",
    fromVars: { x: -96, y: -64, rotate: 0, scale: 0.75 },
    toVars: { x: 14, y: 12, rotate: 7, scale: 1 },
  },
];

export default function CommunityAndMemberships() {
  const sectionRef = useRef<HTMLElement>(null);
  const collageRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);

  const { feed, team, communityBoard } = CAFE_CONTENT;

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (prefersReducedMotion()) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        FEED_WINGS.forEach((wing) => {
          const el = collageRef.current?.querySelector<HTMLElement>(`[data-wing="${wing.id}"]`);
          if (!el || !collageRef.current) return;
          gsap.fromTo(el, wing.fromVars, {
            ...wing.toVars,
            ease: "none",
            scrollTrigger: {
              trigger: collageRef.current,
              start: "top 82%",
              end: "center 35%",
              scrub: 0.35,
            },
          });
        });

        if (reviewsRef.current) {
          gsap.utils.toArray<HTMLElement>(".parallax-bubble").forEach((bubble, idx) => {
            const laneOffset = 150 + (idx % 3) * 55;
            const direction = idx % 2 === 0 ? 1 : -1;
            gsap.fromTo(
              bubble,
              {
                y: laneOffset,
                x: direction * 54,
                rotate: direction * 5,
                scale: 0.88,
              },
              {
                y: -laneOffset * 0.85,
                x: direction * -42,
                rotate: direction * -3,
                scale: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: reviewsRef.current,
                  start: "top 92%",
                  end: "bottom 8%",
                  scrub: 0.55,
                },
              }
            );
          });
        }
      });

      gsap.from(".board-card", {
        y: 28,
        stagger: 0.08,
        duration: 0.65,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#articles",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="bg-[var(--color-taupe)]">
      {/* SECTION 09 — Fanning Feed Collage (6 Wings Radial around 500x600 Spotlight) */}
      <div className="px-4 py-12 md:px-8 md:py-20">
        <div
          ref={collageRef}
          id="feed-collage"
          className="relative mx-auto max-w-[1440px] scroll-mt-20 overflow-hidden rounded-[20px] bg-[var(--color-taupe)] px-4 py-16 md:px-10 md:py-24"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
          >
            <p className="font-display text-center text-[clamp(4.5rem,17vw,14rem)] leading-[0.82] font-black tracking-tight text-[var(--color-butter)] opacity-90 lowercase">
              {feed.backdropTitle}
            </p>
          </div>

          <div className="relative z-10 mx-auto grid max-w-[1140px] grid-cols-1 items-center gap-5 md:grid-cols-12">
            {/* Left 3 Radial Wing Plates */}
            <div className="grid grid-cols-3 gap-3 md:col-span-3 md:grid-cols-1 md:gap-5">
              {FEED_WINGS.slice(0, 3).map((wing) => (
                <div
                  key={wing.id}
                  data-wing={wing.id}
                  className="collage-wing relative aspect-[4/5] overflow-hidden rounded-[18px] border-2 border-[var(--color-butter)] bg-[var(--color-espresso)] shadow-2xl"
                >
                  <Image
                    src={wing.src}
                    alt={`${wing.label} at SCAVA Nellore`}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 32vw, 240px"
                    className="object-cover"
                  />
                  <span className="font-mono-meta absolute bottom-2 left-2 rounded-lg bg-[var(--color-espresso)]/92 px-2.5 py-1 text-[10px] font-bold text-[var(--color-butter)] lowercase">
                    {wing.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Central 500×600 Aspect Spotlight Plate */}
            <div className="relative z-20 mx-auto w-full max-w-[440px] overflow-hidden rounded-[20px] border-2 border-[var(--color-butter)] bg-[var(--color-espresso)] shadow-2xl md:col-span-6">
              <div className="relative aspect-[5/6] w-full overflow-hidden">
                <Image
                  src={feed.spotlightPhoto}
                  alt="SCAVA Nellore iced matcha, espresso, and pickleball culture spotlight"
                  fill
                  loading="eager"
                  sizes="(max-width: 768px) 92vw, 440px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#362618]/90 via-transparent to-[#362618]/45" />
                <div className="absolute top-6 right-5 left-5 text-center">
                  <span className="font-mono-meta text-[11px] tracking-[0.16em] text-[var(--color-butter)] uppercase">
                    {feed.eyebrow}
                  </span>
                  <h2 className="font-display mt-1 text-4xl sm:text-5xl leading-[0.9] font-black text-[var(--color-cream)] lowercase">
                    kondayapalem · nellore
                  </h2>
                </div>
                <div className="absolute right-5 bottom-6 left-5 flex justify-center">
                  <a
                    href={feed.handleHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-moka-cursor="dot"
                    className="neubrutal-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--color-butter)] px-6 py-2.5 font-mono text-xs font-extrabold tracking-wider text-[var(--color-espresso)] uppercase"
                  >
                    {feed.handleLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right 3 Radial Wing Plates */}
            <div className="grid grid-cols-3 gap-3 md:col-span-3 md:grid-cols-1 md:gap-5">
              {FEED_WINGS.slice(3, 6).map((wing) => (
                <div
                  key={wing.id}
                  data-wing={wing.id}
                  className="collage-wing relative aspect-[4/5] overflow-hidden rounded-[18px] border-2 border-[var(--color-butter)] bg-[var(--color-espresso)] shadow-2xl"
                >
                  <Image
                    src={wing.src}
                    alt={`${wing.label} at SCAVA Nellore`}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 32vw, 240px"
                    className="object-cover"
                  />
                  <span className="font-mono-meta absolute bottom-2 left-2 rounded-lg bg-[var(--color-espresso)]/92 px-2.5 py-1 text-[10px] font-bold text-[var(--color-butter)] lowercase">
                    {wing.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 10 — Reviews Wall (Sticky Edge-to-Edge Butter "reviews" + Avatar Quote Cards) */}
      <div className="px-[6px] py-6">
        <div
          ref={reviewsRef}
          id="community"
          className="relative mx-auto max-w-[1440px] scroll-mt-20 overflow-hidden rounded-[20px] bg-[var(--color-espresso)] px-5 py-16 md:px-10 md:py-24"
        >
          <Image
            src="/images/community-friends-bench.jpg"
            alt="Guests gathered court-side at SCAVA Nellore"
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover opacity-35"
          />

          <div className="relative z-10">
            <div className="lg:sticky lg:top-20 flex flex-col items-center text-center">
              <h2 className="font-display text-[clamp(5rem,18vw,14.5rem)] leading-[0.8] font-black tracking-tight text-[var(--color-butter)] lowercase select-none">
                reviews
              </h2>
              <p className="font-mono-meta mt-4 max-w-[66ch] rounded-full bg-[var(--color-espresso)]/95 px-4 py-1.5 text-[11px] text-[var(--color-cream)]/92 backdrop-blur-sm">
                reported platform snapshots kept separate: scava.in (4.9 / 10 reviews) · justdial
                (4.4 / 199 ratings). summaries below await verbatim consent.
              </p>
            </div>

            <div className="relative z-20 mt-12 grid grid-cols-1 items-start gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-[190px]">
              {REVIEW_SUMMARIES.map((rev, idx) => (
                <article
                  key={rev.reviewer}
                  className={`parallax-bubble flex flex-col gap-2 ${
                    idx % 3 === 1 ? "lg:mt-10" : idx % 3 === 2 ? "lg:mt-4" : ""
                  }`}
                >
                  <div className="inline-flex w-fit items-center gap-2 rounded-2xl border border-[var(--color-butter)]/35 bg-[#5E4737] px-4 py-2 text-[var(--color-cream)] shadow-md">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-butter)] font-mono text-[11px] font-bold text-[var(--color-espresso)]"
                    >
                      {rev.reviewer.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="font-display text-lg leading-none font-black lowercase">
                      {rev.reviewer} says…
                    </span>
                    <span className="font-mono-meta text-[10px] font-semibold uppercase text-[var(--color-butter)]">
                      {rev.area}
                    </span>
                  </div>

                  <div className="rounded-[18px] bg-[var(--color-espresso)]/96 p-5 text-[var(--color-cream)] shadow-2xl border border-white/10">
                    <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-2.5">
                      <span className="font-mono-meta text-[10px] font-semibold text-[var(--color-butter)] lowercase">
                        source: {rev.source_as_reported}
                      </span>
                      <span className="font-mono-meta rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-[var(--color-cream)]">
                        summary
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--color-cream)]/92">
                      {rev.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 11 — Team & Coaching Horizontal Ticker (.team-mask-edges + #D1DE92 borders) */}
      <div
        id="neighbourhood"
        className="scroll-mt-20 overflow-hidden bg-[var(--color-espresso)] py-16 text-[var(--color-cream)] md:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-4 md:px-8">
          <div className="mb-10 max-w-[68ch]">
            <span className="font-mono-meta text-xs tracking-[0.16em] text-[var(--color-sage)] lowercase">
              coaching, mixers &amp; nellore neighbourhoods
            </span>
            <ScrubText
              as="h2"
              text={team.scrubStatement}
              highlightWords={["espresso,", "paddles,", "kondayapalem,", "vedayapalem,", "balaji"]}
              fromColor="#CBB4A3"
              toColor="#FFFFA8"
              highlightColor="#FEFAE7"
              className="font-display mt-2 text-[clamp(2.5rem,5vw,4.35rem)] leading-[0.9] font-black tracking-tight lowercase"
            />
          </div>
        </div>

        <div className="team-mask-edges w-full overflow-hidden py-2">
          <div className="animate-marquee gap-5 px-4 motion-reduce:mx-auto motion-reduce:grid motion-reduce:w-full motion-reduce:max-w-[1440px] motion-reduce:grid-cols-1 sm:motion-reduce:grid-cols-2 lg:motion-reduce:grid-cols-5 md:motion-reduce:px-8">
            {[0, 1].map((dupIndex) => (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1}
                className={`flex shrink-0 gap-5 ${
                  dupIndex === 1 ? "motion-reduce:hidden" : "motion-reduce:contents"
                }`}
              >
                {team.cards.map((card) => (
                  <article
                    key={`${dupIndex}-${card.name}`}
                    data-moka-cursor="dot"
                    className="group relative flex h-[410px] w-[290px] shrink-0 flex-col justify-between overflow-hidden rounded-[18px] border-2 border-[var(--color-sage)] bg-[var(--color-espresso-mid)] p-5 md:h-[450px] md:w-[340px] motion-reduce:w-full"
                  >
                    <Image
                      src={card.image}
                      alt={dupIndex === 0 ? `${card.name} — ${card.title}` : ""}
                      fill
                      loading="eager"
                      sizes="(max-width: 768px) 290px, 340px"
                      className="object-cover opacity-82 transition-transform duration-500 md:group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-[#362618]/82 via-transparent to-[#362618]/90" />
                    <div className="relative z-10 text-center">
                      <h3 className="font-display text-3xl leading-[0.92] font-black text-[var(--color-sage)] lowercase">
                        {card.name}
                      </h3>
                    </div>
                    <div className="relative z-10 text-center">
                      <p className="font-display text-xl leading-tight font-bold text-[var(--color-butter)] lowercase">
                        {card.title}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 12 — MOKA Community Board (#articles & #memberships): 3 Tall 675px Butter Cards */}
      <div id="articles" className="scroll-mt-20 px-[6px] py-14 md:px-4 md:py-24">
        <div id="memberships" className="scroll-mt-24 mx-auto max-w-[1440px]">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end px-2">
            <div>
              <span className="inline-block rounded-full bg-[#22160C] px-3 py-1 font-mono-meta text-xs font-bold tracking-[0.16em] text-[var(--color-butter)] lowercase">
                {communityBoard.eyebrow}
              </span>
              <h2 className="font-display mt-3 max-w-[32ch] text-[clamp(2.4rem,4.8vw,4.2rem)] leading-[0.9] font-black tracking-tight text-[var(--color-butter)] lowercase">
                {communityBoard.headline}
              </h2>
            </div>
            <p className="max-w-[46ch] rounded-xl bg-[var(--color-espresso)] px-5 py-3.5 text-sm font-medium text-[var(--color-cream)]">
              Dedicated Weekly (7d), Monthly (30d), and Annual (365d) court memberships include one
              fixed daily slot. Pricing confirmed on WhatsApp or at {CAFE_CONTENT.contact.phoneDisplay}.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-[6px] md:grid-cols-3">
            {communityBoard.columns.map((col) => (
              <article
                key={col.category}
                className="board-card flex min-h-[480px] lg:min-h-[675px] flex-col justify-between rounded-[16px] bg-[var(--color-butter)] p-6 text-[var(--color-espresso)] md:p-8"
              >
                {/* Top Interactive List Items (Hover Pill "read me") */}
                <ul className="divide-y divide-[var(--color-espresso)]/18 border-t border-b border-[var(--color-espresso)]/18">
                  {col.items.map((item) => {
                    const isExternal = item.href.startsWith("http");
                    return (
                      <li key={item.label}>
                        <a
                          href={item.href}
                          target={isExternal ? "_blank" : undefined}
                          rel={isExternal ? "noopener noreferrer" : undefined}
                          className="group flex min-h-[54px] items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-[var(--color-espresso)]/5 px-1"
                        >
                          <span className="font-sans text-[14px] font-semibold leading-snug text-[var(--color-espresso)]">
                            {item.label}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--color-espresso)] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--color-butter)] transition-transform group-hover:translate-x-0.5">
                            read me
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>

                {/* Giant Bottom-Anchored Category Headline (MOKA Exact) */}
                <div className="mt-12 flex items-end justify-between gap-3">
                  <h3 className="font-display text-[clamp(3.2rem,5.2vw,4.8rem)] leading-[0.82] font-black tracking-tight text-[var(--color-espresso)] lowercase">
                    {col.category}
                  </h3>
                  <a
                    href={
                      col.category === "memberships"
                        ? `${WHATSAPP_URL}?text=${encodeURIComponent(
                            "Hi SCAVA, please share membership slot pricing details."
                          )}`
                        : "#events"
                    }
                    target={col.category === "memberships" ? "_blank" : undefined}
                    rel={col.category === "memberships" ? "noopener noreferrer" : undefined}
                    aria-label={`enquire about ${col.category}`}
                    className="neubrutal-btn inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full bg-[var(--color-espresso)] px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--color-butter)]"
                  >
                    enquire
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
