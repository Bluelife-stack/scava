"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SIGNATURE_SHOWCASE } from "@/lib/scava";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";

export default function SignatureShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (prefersReducedMotion()) return;

      gsap.utils.toArray<HTMLElement>(".signature-media").forEach((media) => {
        gsap.fromTo(
          media,
          { clipPath: "inset(10% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: {
              trigger: media,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      if (pillRef.current && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        quickXRef.current = gsap.quickTo(pillRef.current, "x", {
          duration: 0.22,
          ease: "power3.out",
        });
        quickYRef.current = gsap.quickTo(pillRef.current, "y", {
          duration: 0.22,
          ease: "power3.out",
        });
      }
    },
    { scope: sectionRef }
  );

  const handleCardMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || !sectionRef.current || !quickXRef.current || !quickYRef.current) {
      return;
    }
    const rect = sectionRef.current.getBoundingClientRect();
    quickXRef.current(e.clientX - rect.left);
    quickYRef.current(e.clientY - rect.top);
  };

  const renderCard = (item: (typeof SIGNATURE_SHOWCASE)[number]) => {
    const isEspresso = item.theme === "espresso";
    return (
      <article
        key={item.name}
        onPointerEnter={() => setHoveredName(item.name)}
        onPointerLeave={() => setHoveredName(null)}
        onPointerMove={handleCardMove}
        className={`signature-card group overflow-hidden rounded-[16px] border-[8px] transition-transform duration-300 md:hover:-translate-y-1.5 ${
          isEspresso
            ? "border-[var(--color-butter)] bg-[var(--color-espresso)] text-[var(--color-cream)]"
            : "border-[var(--color-espresso)] bg-[var(--color-butter)] text-[var(--color-espresso)]"
        }`}
      >
        <a href="#gridmenu" className="block focus:outline-none">
          <div className="signature-media relative aspect-[16/10] w-full overflow-hidden">
            <Image
              src={item.image}
              alt={`${item.name} — concept visual`}
              fill
              loading="eager"
              sizes="(max-width: 768px) 100vw, 45vw"
              className="object-cover transition-transform duration-500 md:group-hover:scale-[1.06]"
            />
          </div>
        </a>

        <div className="flex flex-col justify-between p-6 md:p-8">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <span
                className={`font-mono-meta text-[11px] font-semibold tracking-wider lowercase ${
                  isEspresso ? "text-[var(--color-butter)]" : "text-[var(--color-espresso)]/80"
                }`}
              >
                {item.category}
              </span>
              <span className="font-mono-meta text-lg font-bold tabular-nums">{item.price}</span>
            </div>
            <h3 className="font-display mt-2 text-[clamp(2rem,3.6vw,3rem)] leading-[0.9] font-black tracking-tight lowercase">
              {item.name}
            </h3>
            <p
              className={`mt-3 text-sm leading-relaxed ${
                isEspresso ? "text-[var(--color-cream)]/85" : "text-[var(--color-espresso)]/85"
              }`}
            >
              {item.note}
            </p>
          </div>

          <div className="mt-6">
            <a
              href="#gridmenu"
              data-moka-cursor="dot"
              className={`pill-shadow inline-flex min-h-[44px] items-center rounded-xl px-5 py-2 text-xs font-extrabold tracking-wider lowercase ${
                isEspresso
                  ? "bg-[var(--color-butter)] text-[var(--color-espresso)]"
                  : "bg-[var(--color-espresso)] text-[var(--color-butter)]"
              }`}
            >
              order in menu
            </a>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="most-ordered"
      className="relative scroll-mt-20 bg-[var(--color-taupe)] py-16 md:py-24"
    >
      <div className="relative mx-auto max-w-[1440px] px-4 md:px-8">
        <div
          ref={pillRef}
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 z-30 hidden -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-butter)] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[var(--color-espresso)] lowercase shadow-xl transition-opacity duration-150 md:block ${
            hoveredName ? "opacity-100" : "opacity-0"
          }`}
        >
          explore item
        </div>

        <div className="pointer-events-none sticky top-20 z-0 flex min-h-[30vh] items-center justify-center overflow-hidden py-4 md:min-h-[42vh]">
          <h2
            aria-label="Most ordered at SCAVA"
            className="bg-clip-text text-center font-display text-[clamp(5rem,19vw,15.5rem)] leading-[0.82] font-black tracking-[-0.02em] text-transparent lowercase select-none"
            style={{
              backgroundImage:
                "linear-gradient(to bottom, #FFFFA8 0%, #FFFFA8 49.7%, #362618 50.3%, #362618 100%)",
            }}
          >
            most ordered
          </h2>
        </div>

        <div className="relative z-10 mx-auto -mt-[10vh] flex max-w-[760px] flex-col gap-20 md:-mt-[16vh] md:gap-32">
          {SIGNATURE_SHOWCASE.map(renderCard)}
        </div>
      </div>
    </section>
  );
}
