"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";
import ScrubText from "@/components/ScrubText";

function PhotoPanel({
  src,
  alt,
  children,
  className = "",
}: {
  src: string;
  alt: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`bento-clip-photo relative overflow-hidden rounded-[16px] bg-[var(--color-espresso)] ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140d08]/80 via-[#140d08]/25 to-[#140d08]/10" />
      {children}
    </article>
  );
}

export default function EditorialBento() {
  const sectionRef = useRef<HTMLElement>(null);
  const loopPathRef = useRef<SVGTextPathElement>(null);
  const loopWrapRef = useRef<HTMLDivElement>(null);
  const { about } = CAFE_CONTENT;
  const rc = about.rightCards;

  useEffect(() => {
    const textPath = loopPathRef.current;
    const wrap = loopWrapRef.current;
    if (!textPath || !wrap || prefersReducedMotion()) return;

    let visible = true;
    let offset = 0;
    let rafId = 0;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { rootMargin: "80px" });
    observer.observe(wrap);

    let last = performance.now();
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!visible) {
        last = now;
        return;
      }
      offset -= Math.min(0.05, (now - last) / 1000) * 2.4;
      last = now;
      if (offset <= -50) offset += 50;
      textPath.setAttribute("startOffset", `${offset}%`);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (prefersReducedMotion()) return;

      gsap.utils.toArray<HTMLElement>(".bento-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26 },
          {
            y: 0,
            duration: 0.65,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      gsap.utils.toArray<HTMLElement>(".bento-clip-photo").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(6% 0% 0% 0% round 16px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 16px)",
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="new-this-week"
      aria-label="About SCAVA and weekly highlights"
      className="bg-[var(--color-taupe)] px-[6px] pt-[6px]"
    >
      <div className="grid grid-cols-1 gap-[6px] lg:grid-cols-2">
        <div className="flex flex-col gap-[6px]">
          <article className="bento-reveal flex min-h-[76vh] flex-col justify-between rounded-[16px] bg-[var(--color-espresso)] p-[clamp(24px,4vw,52px)] lg:h-[calc(100vh-12px)]">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-taupe-readable)]">
                01 · coffee. court. culture.
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-butter)]">
                nellore, ap
              </span>
            </div>
            <ScrubText
              text={about.l1ScrubText}
              as="h2"
              className="my-auto max-w-[20ch] py-8 font-display text-[clamp(30px,3.6vw,54px)] leading-[1.03] font-bold tracking-[-0.025em] lowercase"
              fromColor="#CBB4A3"
              toColor="#FEFAE7"
              highlightWords={["coffee", "three", "courts", "warm"]}
              highlightColor="#FFFFA8"
              start="top 82%"
              end="center 46%"
            />
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-taupe-readable)]">
              {CAFE_CONTENT.brand.legalEntity}
            </p>
          </article>

          <article className="bento-reveal flex min-h-[76vh] flex-col justify-between rounded-[16px] bg-[var(--color-butter)] p-[clamp(24px,4vw,52px)] text-[var(--color-espresso)] lg:h-[calc(100vh-12px)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5E4737]">
              specialty bar &amp; gear included
            </span>
            <h2 className="my-auto max-w-[20ch] py-8 font-display text-[clamp(30px,3.6vw,54px)] leading-[1.03] font-bold tracking-[-0.025em] lowercase">
              {about.l2ManifestoText}
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(54,38,24,0.16)] pt-4">
              <span className="font-sans text-[14px] text-[#453120]">
                Paddles &amp; balls free with every court booking
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5E4737]">
                wi-fi · showers · lockers
              </span>
            </div>
          </article>

          <article
            ref={loopWrapRef}
            className="bento-clip-photo relative flex min-h-[76vh] flex-col justify-between overflow-hidden rounded-[16px] bg-[var(--color-espresso)] lg:h-[calc(100vh-12px)]"
          >
            <Image
              src={about.l3Photo}
              alt="Warm wood tables inside SCAVA looking through glass onto outdoor floodlit pickleball courts"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140d08]/80 via-[#140d08]/25 to-[#140d08]/10" />
            <div className="relative z-10 flex items-center justify-between gap-2 p-[clamp(24px,4vw,40px)]">
              <span className="rounded-full bg-[rgba(34,22,12,0.85)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream)]">
                kondayapalem · nellore
              </span>
              <span className="rounded-full bg-[var(--color-butter)] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-espresso)]">
                courts &amp; café
              </span>
            </div>
            <div className="pointer-events-none relative z-10 my-auto w-full select-none overflow-hidden">
              <svg
                viewBox="0 0 1200 160"
                className="h-[140px] w-full overflow-visible sm:h-[180px]"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="bento-curved-wave-v4"
                    d="M-200,80 Q200,-68 600,80 T1400,80 T2200,80"
                  />
                </defs>
                <text
                  fill="#FFFFA8"
                  className="font-display font-bold lowercase"
                  fontSize="44"
                  letterSpacing="-0.5"
                >
                  <textPath ref={loopPathRef} href="#bento-curved-wave-v4" startOffset="0%">
                    {about.l3CurvedText}
                    {about.l3CurvedText}
                    {about.l3CurvedText}
                  </textPath>
                </text>
              </svg>
            </div>
            <div className="relative z-10 flex items-center justify-between gap-3 p-[clamp(24px,4vw,40px)] text-[var(--color-cream)]">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em]">
                5:00 am courts · 11:00 am café*
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-butter)]">
                3 cushioned acrylic courts
              </span>
            </div>
          </article>
        </div>

        <div className="relative lg:min-h-[300vh]">
          <article className="bento-clip-photo relative min-h-[76vh] overflow-hidden rounded-[16px] bg-[var(--color-espresso)] lg:sticky lg:top-[6px] lg:h-[calc(100vh-12px)]">
            <Image
              src={rc.r1Photo}
              alt="Post-rally iced specialty coffees served in the warm SCAVA Nellore lounge"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#140d08]/70 via-transparent to-[#140d08]/10" />
            <div className="relative z-10 flex h-full flex-col justify-end p-[clamp(24px,4vw,44px)]">
              <span className="inline-block self-start rounded-full bg-[rgba(34,22,12,0.84)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-butter)]">
                morning rallies · late espresso
              </span>
            </div>
          </article>
        </div>
      </div>

      <div className="mt-[6px] grid grid-cols-1 gap-[6px] lg:grid-cols-2">
        <div className="relative lg:min-h-[500vh]">
          <article className="bento-reveal flex min-h-[76vh] flex-col justify-between rounded-[16px] border border-[rgba(255,255,168,0.14)] bg-[var(--color-espresso)] p-[clamp(28px,4.2vw,56px)] lg:sticky lg:top-[6px] lg:h-[calc(100vh-12px)]">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-butter)]">
                weekly line-up
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-taupe-readable)]">
                kondayapalem
              </span>
            </div>
            <div className="my-auto py-8">
              <h2 className="font-display text-[clamp(56px,7vw,108px)] leading-[0.88] font-bold tracking-[-0.03em] text-[var(--color-butter)] lowercase">
                {about.l4StickyTitle}
              </h2>
              <p className="mt-5 max-w-[38ch] font-sans text-[16px] leading-[1.6] text-[var(--color-cream)]">
                {about.l4StickyBody}
              </p>
            </div>
            <a
              href={about.l4CtaHref}
              className="neubrutal-btn inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[var(--color-butter)] px-6 py-3 font-mono text-[12px] font-bold uppercase tracking-[0.14em] text-[var(--color-espresso)]"
            >
              {about.l4CtaLabel}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>
        </div>

        <div className="flex flex-col gap-[6px]">
          <PhotoPanel
            src={rc.r2Photo}
            alt="Cold brew and specialty iced coffee flight poured at SCAVA Nellore"
            className="min-h-[76vh] lg:min-h-[125vh]"
          >
            <div className="relative z-10 flex h-full flex-col justify-between p-[clamp(24px,4vw,44px)]">
              <span className="inline-block self-start rounded-full bg-[rgba(34,22,12,0.85)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream)]">
                {rc.r2Eyebrow}
              </span>
              <div>
                <p className="font-display text-[clamp(30px,3.6vw,50px)] leading-[0.98] font-bold text-[var(--color-butter)] lowercase">
                  {rc.r2CardLabel}
                </p>
                <p className="mt-2 font-mono text-[13px] uppercase tracking-[0.16em] text-[var(--color-cream)]">
                  {rc.r2CardHighlight} · vietnamese cold coffee · classic cold brew
                </p>
              </div>
            </div>
          </PhotoPanel>

          <PhotoPanel
            src={rc.r3Photo}
            alt="Three floodlit outdoor pickleball courts framed cleanly at twilight in Nellore"
            className="min-h-[76vh] lg:min-h-[125vh]"
          >
            <div className="relative z-10 flex h-full flex-col justify-between p-[clamp(24px,4vw,44px)]">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--color-butter)]">
                {rc.r3Top}
              </span>
              <p className="font-display text-[clamp(44px,5.6vw,78px)] leading-[0.88] font-bold tracking-[-0.03em] text-[var(--color-cream)] lowercase whitespace-pre-line">
                {rc.r3Mid}
              </p>
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[12px] uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  {rc.r3Bottom}
                </span>
                <a
                  href={CAFE_CONTENT.contact.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--color-butter)] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-espresso)] transition-colors hover:bg-[var(--color-cream)]"
                >
                  book court
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </PhotoPanel>

          <article className="bento-reveal flex min-h-[76vh] flex-col justify-between rounded-[16px] bg-[var(--color-butter)] p-[clamp(28px,4.2vw,56px)] text-[var(--color-espresso)] lg:min-h-[125vh]">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#5E4737]">
                coaching &amp; mixers
              </span>
              <span className="rounded-full bg-[var(--color-espresso)] px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-butter)]">
                paddles free
              </span>
            </div>
            <div className="my-auto py-8">
              <h3 className="font-display text-[clamp(44px,5.5vw,80px)] leading-[0.9] font-bold tracking-[-0.03em] text-[var(--color-espresso)] lowercase">
                {rc.r4Title}
              </h3>
              <p className="mt-4 max-w-[40ch] font-sans text-[16px] leading-[1.6] text-[#362618]">
                {rc.r4Subtitle}
              </p>
              <ul className="mt-6 space-y-2 border-t border-[rgba(54,38,24,0.18)] pt-4">
                {rc.r4Details.map((detail) => (
                  <li
                    key={detail}
                    className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#453120]"
                  >
                    · {detail}
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={CAFE_CONTENT.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="neubrutal-btn inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-[var(--color-espresso)] px-6 py-3 font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--color-butter)]"
            >
              join on whatsapp
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </article>

          <PhotoPanel
            src={rc.r5Photo}
            alt="Handmade SCAVA gelato and dessert plate served during evening hours in Nellore"
            className="min-h-[76vh] lg:min-h-[125vh]"
          >
            <div className="relative z-10 flex h-full flex-col justify-end p-[clamp(28px,4.2vw,52px)]">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-butter)]">
                {rc.r5Eyebrow}
              </span>
              <p className="mt-1 font-display text-[clamp(56px,7vw,108px)] leading-[0.86] font-bold tracking-[-0.035em] text-[var(--color-cream)] lowercase">
                {rc.r5Title}
              </p>
            </div>
          </PhotoPanel>
        </div>
      </div>
    </section>
  );
}
