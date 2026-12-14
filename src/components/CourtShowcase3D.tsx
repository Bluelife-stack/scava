"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";

/**
 * MOKA `#merch` 4-Slide 3D Flip Card Stack adapted cleanly for SCAVA's
 * 3 floodlit pickleball courts, under-60s online booking, clinics & showers/lockers.
 *
 * Layer A (Locked MOKA Mechanics):
 *  - Continuous curved SVG text wave (`#362618`) sweeping across the backdrop
 *  - Sticky `100vh` stage inside a `280vh` scroll track on desktop
 *  - Continuous `ScrollTrigger` driving 3D `perspective(1000px)` slide flip progression (Slides 1 -> 4)
 *  - Bidirectional scroll reversibility + manual Next/Prev/Dot controls
 */
export default function CourtShowcase3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const loopPathRef = useRef<SVGTextPathElement>(null);
  const slides = CAFE_CONTENT.merchCourts.slides;

  const [scrollIndex, setScrollIndex] = useState(0);
  const [manualOverride, setManualOverride] = useState<number | null>(null);
  const [flipProgress, setFlipProgress] = useState(0);
  const activeIdx = manualOverride !== null ? manualOverride : scrollIndex;
  const activeSlide = slides[activeIdx] ?? slides[0];

  // Continuous curved SVG backdrop loop
  useEffect(() => {
    const tp = loopPathRef.current;
    const sec = sectionRef.current;
    if (!tp || !sec || prefersReducedMotion()) return;

    let visible = true;
    let offset = 0;
    let rafId = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { rootMargin: "120px" }
    );
    io.observe(sec);

    let last = performance.now();
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      offset -= dt * 2.3;
      if (offset <= -50) offset += 50;
      tp.setAttribute("startOffset", `${offset}%`);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, []);

  // Scroll-scrubbed 4-slide index + 3D perspective angle
  useEffect(() => {
    ensureGsapRegistered();
    const sec = sectionRef.current;
    if (!sec || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const st = ScrollTrigger.create({
        trigger: sec,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.25,
        onUpdate: (self) => {
          const p = Math.min(0.9999, Math.max(0, self.progress));
          const scaled = p * slides.length;
          const idx = Math.min(slides.length - 1, Math.floor(scaled));
          const local = scaled - idx; // 0..1 within each slide
          // Subtle 3D tilt peaking at mid-transition
          const angle = (local - 0.5) * 10;
          setScrollIndex(idx);
          setFlipProgress(angle);
          setManualOverride(null);
        },
      });
      return () => st.kill();
    });

    return () => mm.revert();
  }, [slides.length]);

  const selectSlide = (nextIdx: number) => {
    const normalized = (nextIdx + slides.length) % slides.length;
    setManualOverride(normalized);
  };

  const isButter = activeSlide.theme === "butter";

  return (
    <section
      ref={sectionRef}
      id="courts"
      aria-label="SCAVA floodlit pickleball courts and booking features"
      className="relative bg-[var(--color-taupe)] lg:h-[260vh]"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex flex-col justify-center overflow-hidden py-14 lg:py-0 px-4 sm:px-8">
        {/* Background Curved SVG Wave Loop — MOKA Signature #362618 Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none overflow-hidden"
        >
          <svg
            viewBox="0 0 1200 180"
            className="w-full h-[140px] sm:h-[200px] overflow-visible"
          >
            <defs>
              <path
                id="merch-curved-wave-v4"
                d="M-200,80 Q200,-68 600,80 T1400,80 T2200,80"
              />
            </defs>
            <text
              fill="#362618"
              className="font-display font-bold lowercase opacity-95"
              fontSize="58"
              letterSpacing="-1"
            >
              <textPath ref={loopPathRef} href="#merch-curved-wave-v4" startOffset="0%">
                {CAFE_CONTENT.merchCourts.curvedText}
                {CAFE_CONTENT.merchCourts.curvedText}
                {CAFE_CONTENT.merchCourts.curvedText}
              </textPath>
            </text>
          </svg>
        </div>

        {/* Centered 700×658 Merch / Court 3D Flip Card Stage */}
        <div
          className="relative z-10 mx-auto w-full max-w-[700px]"
          style={{ perspective: "1000px" }}
        >
          <article
            key={activeSlide.id}
            style={{
              transform: `perspective(1000px) rotateY(${flipProgress.toFixed(2)}deg)`,
              transition: "background-color 260ms ease, color 260ms ease, transform 180ms ease-out",
            }}
            className={`rounded-[16px] overflow-hidden border-2 shadow-[0_24px_60px_rgba(34,22,12,0.28)] ${
              isButter
                ? "bg-[var(--color-butter)] text-[var(--color-espresso)] border-[var(--color-espresso)]"
                : "bg-[var(--color-espresso)] text-[var(--color-cream)] border-[var(--color-butter)]"
            }`}
          >
            {/* Slide Photo Area */}
            <div className="relative h-[260px] sm:h-[340px] w-full overflow-hidden">
              {slides.map((s, idx) => (
                <div
                  key={s.id}
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    idx === activeIdx ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <Image
                    src={s.image}
                    alt={`${s.title} at SCAVA Nellore`}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 100vw, 700px"
                    className="object-cover"
                  />
                </div>
              ))}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                <span className="inline-block rounded-full bg-[rgba(34,22,12,0.88)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-butter)]">
                  0{activeIdx + 1} / 0{slides.length} · courts &amp; gear
                </span>
                <span className="inline-block rounded-full bg-[rgba(34,22,12,0.88)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream)]">
                  {activeSlide.priceOrTag}
                </span>
              </div>
            </div>

            {/* Slide Body + Action Bar */}
            <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
              <div>
                <h2
                  className={`font-display font-bold lowercase text-[clamp(32px,4.5vw,52px)] leading-[0.94] tracking-[-0.025em] ${
                    isButter ? "text-[var(--color-espresso)]" : "text-[var(--color-butter)]"
                  }`}
                >
                  {activeSlide.title}
                </h2>
                <p
                  className={`mt-3 font-sans text-[15px] sm:text-[16px] leading-[1.6] max-w-[54ch] ${
                    isButter ? "text-[#453120]" : "text-[var(--color-cream)]/90"
                  }`}
                >
                  {activeSlide.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-current/15">
                <a
                  href={activeSlide.ctaHref}
                  target={activeSlide.ctaHref.startsWith("http") ? "_blank" : undefined}
                  rel={activeSlide.ctaHref.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={`neubrutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.14em] ${
                    isButter
                      ? "bg-[var(--color-espresso)] text-[var(--color-butter)]"
                      : "bg-[var(--color-butter)] text-[var(--color-espresso)]"
                  }`}
                >
                  {activeSlide.ctaLabel}
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>

                {/* Slide Controls */}
                <div className="flex items-center gap-2" role="group" aria-label="Court card slides">
                  <button
                    type="button"
                    aria-label="Previous court highlight"
                    onClick={() => selectSlide(activeIdx - 1)}
                    className={`min-h-[40px] min-w-[40px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                      isButter
                        ? "border-[var(--color-espresso)] text-[var(--color-espresso)] hover:bg-[var(--color-espresso)] hover:text-[var(--color-butter)]"
                        : "border-[var(--color-cream)]/40 text-[var(--color-cream)] hover:bg-[var(--color-butter)] hover:text-[var(--color-espresso)]"
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`View slide ${idx + 1}: ${s.title}`}
                      aria-current={idx === activeIdx ? "true" : undefined}
                      onClick={() => selectSlide(idx)}
                      className={`min-h-[44px] min-w-[44px] rounded-full font-mono text-[11px] font-bold transition-all cursor-pointer ${
                        idx === activeIdx
                          ? isButter
                            ? "bg-[var(--color-espresso)] text-[var(--color-butter)] px-3"
                            : "bg-[var(--color-butter)] text-[var(--color-espresso)] px-3"
                          : isButter
                          ? "bg-[#362618]/12 text-[#362618] hover:bg-[#362618]/25"
                          : "bg-white/12 text-[var(--color-cream)] hover:bg-white/25"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}

                  <button
                    type="button"
                    aria-label="Next court highlight"
                    onClick={() => selectSlide(activeIdx + 1)}
                    className={`min-h-[40px] min-w-[40px] rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                      isButter
                        ? "border-[var(--color-espresso)] text-[var(--color-espresso)] hover:bg-[var(--color-espresso)] hover:text-[var(--color-butter)]"
                        : "border-[var(--color-cream)]/40 text-[var(--color-cream)] hover:bg-[var(--color-butter)] hover:text-[var(--color-espresso)]"
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
