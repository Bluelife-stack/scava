"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, m } from "motion/react";
import { BRAND_EASE_TUPLE, ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";
import { CAFE_CONTENT } from "@/content/cafe-content";

const VENUE_SCENES = CAFE_CONTENT.spaces.scenes;
const ROAST_CARDS = CAFE_CONTENT.roastCards.cards;

function DotScale({ label, score }: { label: string; score: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="font-mono-meta text-xs text-[var(--color-cream)]/85 lowercase">
        {label}
      </span>
      <div className="flex items-center gap-1.5">
        <span className="sr-only">{score} out of 5</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            aria-hidden="true"
            className={`dot-pip h-2.5 w-2.5 rounded-full ${
              n <= score ? "bg-[var(--color-butter)]" : "bg-white/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * MOKA Scalloped Periwinkle (#87A9FA) "scava pick" badge mirroring Staff Pick seal.
 */
function ScallopedPickSeal() {
  return (
    <div
      aria-label="scava pick"
      className="relative flex h-[90px] w-[95px] shrink-0 items-center justify-center select-none"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path
          d="M50 3 L58 12 L70 7 L73 19 L86 19 L84 31 L95 37 L88 47 L95 57 L84 63 L86 75 L73 75 L70 87 L58 82 L50 91 L42 82 L30 87 L27 75 L14 75 L16 63 L5 57 L12 47 L5 37 L16 31 L14 19 L27 19 L30 7 L42 12 Z"
          fill="#87A9FA"
        />
      </svg>
      <span className="font-display relative z-10 text-center text-xl leading-[0.88] font-bold tracking-wider text-[#22160C] lowercase">
        scava
        <br />
        pick
      </span>
    </div>
  );
}

function CourtCoffeeOrbCanvas({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let visible = true;
    let rafId = 0;
    const longitudinalSegments = 34;
    const radialSegments = 48;
    const beanMesh: Array<Array<{ x: number; y: number; z: number }>> = [];

    for (let i = 0; i <= longitudinalSegments; i += 1) {
      const u = -0.985 + (i / longitudinalSegments) * 1.97;
      const radius = Math.sqrt(Math.max(0, 1 - u * u));
      const row = [];

      for (let j = 0; j <= radialSegments; j += 1) {
        const angle = (j / radialSegments) * Math.PI * 2;
        const frontSeam = Math.exp(-Math.pow((angle - Math.PI / 2) / 0.12, 2));
        const groove = frontSeam * Math.exp(-u * u * 5) * 0.12;
        row.push({
          x: u * 1.2,
          y: Math.cos(angle) * radius * 0.67 + Math.sin(u * Math.PI) * 0.11,
          z: Math.sin(angle) * radius * 0.42 - groove,
        });
      }

      beanMesh.push(row);
    }

    const rotate = (point: { x: number; y: number; z: number }, yaw: number, pitch: number) => {
      const cosYaw = Math.cos(yaw);
      const sinYaw = Math.sin(yaw);
      const cosPitch = Math.cos(pitch);
      const sinPitch = Math.sin(pitch);
      const x = point.x * cosYaw + point.z * sinYaw;
      const z = -point.x * sinYaw + point.z * cosYaw;
      return {
        x,
        y: point.y * cosPitch - z * sinPitch,
        z: point.y * sinPitch + z * cosPitch,
      };
    };

    const drawBean = (yaw: number, pitch: number, floatY: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 260;
      if (canvas.width !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const cx = size / 2;
      const cy = size / 2 + floatY;

      ctx.save();
      ctx.fillStyle = "rgba(24, 14, 8, 0.34)";
      ctx.filter = "blur(9px)";
      ctx.beginPath();
      ctx.ellipse(cx, cy + 74, 78, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const vertices = beanMesh.map((row) =>
        row.map((point) => rotate(point, yaw, pitch))
      );
      const triangles: Array<{
        points: Array<{ x: number; y: number; z: number }>;
        depth: number;
        light: number;
      }> = [];
      const light = { x: -0.42, y: -0.58, z: 0.7 };
      const dot = (a: { x: number; y: number; z: number }, b: typeof light) =>
        a.x * b.x + a.y * b.y + a.z * b.z;

      const addTriangle = (a: typeof vertices[number][number], b: typeof a, c: typeof a) => {
        const ab = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
        const ac = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z };
        let normal = {
          x: ab.y * ac.z - ab.z * ac.y,
          y: ab.z * ac.x - ab.x * ac.z,
          z: ab.x * ac.y - ab.y * ac.x,
        };
        const center = {
          x: (a.x + b.x + c.x) / 3,
          y: (a.y + b.y + c.y) / 3,
          z: (a.z + b.z + c.z) / 3,
        };
        if (dot(normal, center) < 0) {
          normal = { x: -normal.x, y: -normal.y, z: -normal.z };
        }
        const magnitude = Math.hypot(normal.x, normal.y, normal.z) || 1;
        normal = {
          x: normal.x / magnitude,
          y: normal.y / magnitude,
          z: normal.z / magnitude,
        };
        triangles.push({
          points: [a, b, c],
          depth: center.z,
          light: Math.max(0, dot(normal, light)),
        });
      };

      for (let i = 0; i < longitudinalSegments; i += 1) {
        for (let j = 0; j < radialSegments; j += 1) {
          const a = vertices[i][j];
          const b = vertices[i + 1][j];
          const c = vertices[i + 1][j + 1];
          const d = vertices[i][j + 1];
          addTriangle(a, b, c);
          addTriangle(a, c, d);
        }
      }

      triangles.sort((a, b) => a.depth - b.depth);
      triangles.forEach((triangle) => {
        const shade = Math.round(34 + triangle.light * 92);
        ctx.beginPath();
        triangle.points.forEach((point, index) => {
          const x = cx + point.x * 91;
          const y = cy - point.y * 91;
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = `rgb(${shade}, ${Math.round(shade * 0.58)}, ${Math.round(shade * 0.32)})`;
        ctx.fill();
      });

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(17, 9, 4, 0.55)";
      ctx.shadowBlur = 5;
      ctx.strokeStyle = "rgba(24, 13, 7, 0.9)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 0; i <= 42; i += 1) {
        const u = -0.88 + (i / 42) * 1.76;
        const point = rotate(
          {
            x: u * 1.2,
            y: Math.sin(u * Math.PI) * 0.11,
            z: Math.sqrt(Math.max(0, 1 - u * u)) * 0.42 -
              Math.exp(-u * u * 5) * 0.12,
          },
          yaw,
          pitch
        );
        const x = cx + point.x * 91;
        const y = cy - point.y * 91;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(214, 154, 91, 0.46)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    };

    if (reduced) {
      drawBean(0.45, 0.15, 0);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const renderLoop = (now: number) => {
      rafId = window.requestAnimationFrame(renderLoop);
      if (!visible) return;
      const p = scrollProgressRef.current;
      const yaw = p * Math.PI * 2.2 + now * 0.00034;
      const pitch = 0.14 + Math.sin(p * Math.PI) * 0.18;
      const floatY = Math.sin(now * 0.0022) * 6;
      drawBean(yaw, pitch, floatY);
    };
    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [scrollProgressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-[220px] w-[220px] md:h-[260px] md:w-[260px]"
    />
  );
}

export default function VenueAndStorytelling() {
  const sectionRef = useRef<HTMLElement>(null);
  const galleryFrameRef = useRef<HTMLDivElement>(null);
  const transitionBandRef = useRef<HTMLDivElement>(null);
  const orbProgressRef = useRef(0);
  const [activeScene, setActiveScene] = useState(0);
  const current = VENUE_SCENES[activeScene];

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (prefersReducedMotion()) return;

      if (galleryFrameRef.current) {
        gsap.fromTo(
          galleryFrameRef.current,
          { scale: 1.06 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: galleryFrameRef.current,
              start: "top 88%",
              end: "bottom 35%",
              scrub: 0.35,
            },
          }
        );
      }

      if (transitionBandRef.current) {
        ScrollTrigger.create({
          trigger: transitionBandRef.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            orbProgressRef.current = self.progress;
          },
        });
      }

      gsap.from(".dot-pip", {
        scale: 0,
        opacity: 0,
        stagger: 0.03,
        duration: 0.35,
        ease: "back.out(2)",
        scrollTrigger: {
          trigger: transitionBandRef.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".roast-spec-card", {
        y: 32,
        stagger: 0.08,
        duration: 0.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: transitionBandRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="inside-scava"
      className="scroll-mt-20 bg-[var(--color-taupe)] py-14 md:py-24"
    >
      <div className="mx-auto max-w-[1440px] space-y-20 px-4 md:px-8">
        {/* MOKA "Inside the Cafe" Full-Width Gallery + Butter-Bordered Thumbnail Strip */}
        <div>
          <h2 className="font-display text-center text-[clamp(4.25rem,14vw,11.5rem)] leading-[0.82] font-black tracking-tight text-[var(--color-espresso)] lowercase">
            {CAFE_CONTENT.spaces.heading}
          </h2>

          <div className="relative -mt-4 overflow-hidden rounded-[22px] bg-[var(--color-espresso)] md:-mt-8">
            <div
              ref={galleryFrameRef}
              className="relative aspect-[16/10] w-full overflow-hidden md:aspect-[16/8.5]"
            >
              <AnimatePresence>
                <m.div
                  key={current.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: BRAND_EASE_TUPLE }}
                  className="absolute inset-0"
                >
                  <Image
                    src={current.src}
                    alt={`${current.label} at SCAVA Nellore`}
                    fill
                    loading="eager"
                    sizes="(max-width: 1440px) 100vw, 1360px"
                    className="object-cover"
                  />
                </m.div>
              </AnimatePresence>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#362618]/88 via-transparent to-transparent" />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-4 px-5 pb-6 md:px-8 md:pb-8">
              <div
                role="tablist"
                aria-label="Venue interior gallery scenes"
                className="-mt-14 flex flex-wrap justify-center gap-2 rounded-2xl border-2 border-[var(--color-butter)] bg-[var(--color-espresso)]/94 p-2 shadow-xl backdrop-blur-md"
              >
                {VENUE_SCENES.map((scene, idx) => (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    data-moka-cursor="dot"
                    aria-selected={activeScene === idx}
                    aria-label={scene.label}
                    onClick={() => setActiveScene(idx)}
                    className={`relative h-14 w-20 cursor-pointer overflow-hidden rounded-xl border-2 transition-transform ${
                      activeScene === idx
                        ? "scale-105 border-[var(--color-butter)]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={scene.src}
                      alt={scene.label}
                      fill
                      loading="eager"
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>

              <div className="text-center">
                <h3 className="font-display text-3xl font-black tracking-tight text-[var(--color-butter)] lowercase">
                  {current.label}
                </h3>
                <p className="mt-1 max-w-[56ch] text-sm text-[var(--color-cream)]/92">
                  {current.caption}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* MOKA "Our Beans" -> "Court to Coffee" Sticky Title + Centered 3D Orb + 4 Staggered Spec Cards */}
        <div ref={transitionBandRef} id="court-to-coffee" className="relative scroll-mt-20 py-10">
          {/* Sticky Centered Headline + Floating 3D Procedural Orb Behind Cards */}
          <div className="pointer-events-none lg:sticky lg:top-20 z-0 flex flex-col items-center justify-center overflow-hidden py-4">
            <h2 className="font-display text-center text-[clamp(4rem,13.5vw,12rem)] leading-[0.82] font-black tracking-tight text-[var(--color-espresso)] lowercase select-none">
              {CAFE_CONTENT.roastCards.backdropTitle}
            </h2>
            <div className="-mt-6 lg:-mt-10">
              <CourtCoffeeOrbCanvas scrollProgressRef={orbProgressRef} />
            </div>
          </div>

          {/* 4 Staggered Roast / Spec Cards (2 Left, 2 Right hugging outer edges so 3D Orb breathes in center) */}
          <div className="relative z-10 -mt-8 lg:-mt-20 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,400px)] lg:justify-between">
            {/* Left Column Cards (Cards 1 & 3) */}
            <div className="flex flex-col gap-6 lg:gap-16">
              {ROAST_CARDS.filter((_, i) => i % 2 === 0).map((card) => (
                <article
                  key={card.name}
                  className="roast-spec-card rounded-[18px] bg-[var(--color-espresso)] p-6 md:p-8 text-[var(--color-cream)] border border-[rgba(255,255,168,0.14)] shadow-[0_20px_50px_rgba(34,22,12,0.22)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[var(--color-butter)]">
                        {card.type}
                      </span>
                      <h3 className="font-display mt-1 text-3xl md:text-4xl font-black tracking-tight text-[var(--color-cream)] lowercase">
                        {card.name}
                      </h3>
                    </div>
                    {card.staffPick && <ScallopedPickSeal />}
                  </div>

                  {/* Structured Key-Value Spec Rows */}
                  <dl className="mt-5 divide-y divide-white/12 border-t border-white/12">
                    {card.specs.map((spec) => (
                      <div key={spec.label} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[var(--color-taupe-readable)]">
                          {spec.label}
                        </dt>
                        <dd className="font-display text-lg font-bold text-[var(--color-butter)] lowercase text-right">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* 5-Dot Metric Scales */}
                  <div className="mt-5 space-y-2.5 border-t border-white/12 pt-4">
                    <DotScale label={card.meter1.label} score={card.meter1.score} />
                    <DotScale label={card.meter2.label} score={card.meter2.score} />
                  </div>

                  {/* High-Contrast Bottom Spec Chips */}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {card.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full bg-[#5E4737] px-3 py-1 font-mono-meta text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-butter)]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            {/* Right Column Cards (Cards 2 & 4 — staggered lower on desktop matching MOKA) */}
            <div className="flex flex-col gap-6 lg:mt-40 lg:gap-16">
              {ROAST_CARDS.filter((_, i) => i % 2 === 1).map((card) => (
                <article
                  key={card.name}
                  className="roast-spec-card rounded-[18px] bg-[var(--color-espresso)] p-6 md:p-8 text-[var(--color-cream)] border border-[rgba(255,255,168,0.14)] shadow-[0_20px_50px_rgba(34,22,12,0.22)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[var(--color-butter)]">
                        {card.type}
                      </span>
                      <h3 className="font-display mt-1 text-3xl md:text-4xl font-black tracking-tight text-[var(--color-cream)] lowercase">
                        {card.name}
                      </h3>
                    </div>
                    {card.staffPick && <ScallopedPickSeal />}
                  </div>

                  <dl className="mt-5 divide-y divide-white/12 border-t border-white/12">
                    {card.specs.map((spec) => (
                      <div key={spec.label} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[var(--color-taupe-readable)]">
                          {spec.label}
                        </dt>
                        <dd className="font-display text-lg font-bold text-[var(--color-butter)] lowercase text-right">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-5 space-y-2.5 border-t border-white/12 pt-4">
                    <DotScale label={card.meter1.label} score={card.meter1.score} />
                    <DotScale label={card.meter2.label} score={card.meter2.score} />
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {card.chips.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full bg-[#5E4737] px-3 py-1 font-mono-meta text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-butter)]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
