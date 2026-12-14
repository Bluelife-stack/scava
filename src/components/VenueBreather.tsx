"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";

interface PillBody {
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  va: number;
  w: number;
  h: number;
}

/**
 * MOKA `#filler-section`:
 * Full-bleed lounge photograph + interactive 2D GravityPills `<canvas>`
 * that drops & tumbles the 7 `#FFFFA8` pill badges into a settled floor heap
 * when the section enters the viewport, plus pointer impulse & click scatter.
 */
export default function VenueBreather() {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduced, setReduced] = useState(false);

  const pills = CAFE_CONTENT.filler.gravityPills;

  useEffect(() => {
    setReduced(prefersReducedMotion());
  }, []);

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (prefersReducedMotion()) return;

      if (photoRef.current && sectionRef.current) {
        gsap.fromTo(
          photoRef.current,
          { scale: 1.09 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.35,
            },
          }
        );
      }
    },
    { scope: sectionRef }
  );

  // 2D Physics GravityPills Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section || prefersReducedMotion()) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = section.clientWidth;
    let height = section.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let visible = false;
    let hasDropped = false;
    let rafId = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    const bodies: PillBody[] = [];

    const setupSizes = () => {
      width = Math.max(320, section.clientWidth);
      height = Math.max(420, section.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    const seedBodies = () => {
      bodies.length = 0;
      const isNarrow = width < 640;
      const pillH = isNarrow ? 40 : 52;
      ctx.save();
      ctx.font = `800 ${isNarrow ? 15 : 21}px var(--font-display), sans-serif`;

      pills.forEach((label, idx) => {
        const textW = Math.max(120, Math.round(ctx.measureText(label.toLowerCase()).width + 44));
        const cols = isNarrow ? 2 : 4;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const startX = (width / (cols + 1)) * (col + 1) + (Math.random() - 0.5) * 40;
        const startY = -60 - row * 120 - Math.random() * 90;
        bodies.push({
          label: label.toLowerCase(),
          x: Math.min(width - textW / 2 - 12, Math.max(textW / 2 + 12, startX)),
          y: startY,
          vx: (Math.random() - 0.5) * 2.2,
          vy: Math.random() * 1.5,
          angle: (Math.random() - 0.5) * 0.28,
          va: (Math.random() - 0.5) * 0.025,
          w: textW,
          h: pillH,
        });
      });
      ctx.restore();
    };

    setupSizes();
    seedBodies();

    const drawRoundRect = (w: number, h: number, r: number) => {
      const hw = w / 2;
      const hh = h / 2;
      const rr = Math.min(r, hw, hh);
      ctx.beginPath();
      ctx.moveTo(-hw + rr, -hh);
      ctx.lineTo(hw - rr, -hh);
      ctx.quadraticCurveTo(hw, -hh, hw, -hh + rr);
      ctx.lineTo(hw, hh - rr);
      ctx.quadraticCurveTo(hw, hh, hw - rr, hh);
      ctx.lineTo(-hw + rr, hh);
      ctx.quadraticCurveTo(-hw, hh, -hw, hh - rr);
      ctx.lineTo(-hw, -hh + rr);
      ctx.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
      ctx.closePath();
    };

    const stepPhysics = () => {
      const floorY = height - 22;
      const grav = 0.42;

      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        b.vy += grav;
        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.va;

        b.vx *= 0.992;
        b.va *= 0.96;

        // Pointer repulsion
        if (pointer.active) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = b.w * 0.55;
          if (dist < radius && dist > 1) {
            const push = (radius - dist) * 0.08;
            b.vx += (dx / dist) * push;
            b.vy += (dy / dist) * push - 0.8;
            b.va += (dx / dist) * 0.015;
          }
        }

        // Walls & floor
        const halfW = b.w * 0.5;
        const halfH = b.h * 0.5;
        if (b.x - halfW < 10) {
          b.x = 10 + halfW;
          b.vx = Math.abs(b.vx) * 0.6;
        } else if (b.x + halfW > width - 10) {
          b.x = width - 10 - halfW;
          b.vx = -Math.abs(b.vx) * 0.6;
        }
        if (b.y + halfH > floorY) {
          b.y = floorY - halfH;
          b.vy = -Math.abs(b.vy) * 0.34;
          b.vx *= 0.86;
          if (Math.abs(b.vy) < 0.45) b.vy = 0;
          // Gently settle tilt toward horizontal range
          b.va += (-b.angle * 0.03);
        }
      }

      // Simple AABB separation between pills so they pile cleanly
      for (let iter = 0; iter < 2; iter += 1) {
        for (let i = 0; i < bodies.length; i += 1) {
          for (let j = i + 1; j < bodies.length; j += 1) {
            const a = bodies[i];
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minX = (a.w + b.w) * 0.46;
            const minY = (a.h + b.h) * 0.48;
            if (Math.abs(dx) < minX && Math.abs(dy) < minY) {
              const overlapX = minX - Math.abs(dx);
              const overlapY = minY - Math.abs(dy);
              if (overlapY < overlapX) {
                const sy = dy >= 0 ? 1 : -1;
                a.y -= sy * overlapY * 0.5;
                b.y += sy * overlapY * 0.5;
                const avgVy = (a.vy + b.vy) * 0.5;
                a.vy = avgVy - sy * 0.25;
                b.vy = avgVy + sy * 0.25;
              } else {
                const sx = dx >= 0 ? 1 : -1;
                a.x -= sx * overlapX * 0.5;
                b.x += sx * overlapX * 0.5;
                a.vx -= sx * 0.45;
                b.vx += sx * 0.45;
              }
            }
          }
        }
      }
    };

    const draw = () => {
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const isNarrow = width < 640;
      ctx.font = `800 ${isNarrow ? 15 : 21}px var(--font-display), "Barlow Condensed", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      bodies.forEach((b) => {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);

        ctx.shadowColor = "rgba(20, 12, 6, 0.35)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;

        drawRoundRect(b.w, b.h, 14);
        ctx.fillStyle = "#FFFFA8";
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#362618";
        ctx.stroke();

        ctx.fillStyle = "#362618";
        ctx.fillText(b.label, 0, 1);
        ctx.restore();
      });

      ctx.restore();
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (!visible || !hasDropped) return;
      stepPhysics();
      draw();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onClick = () => {
      bodies.forEach((b) => {
        b.vy = -8 - Math.random() * 5;
        b.vx = (Math.random() - 0.5) * 6;
        b.va = (Math.random() - 0.5) * 0.08;
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !hasDropped) {
          hasDropped = true;
          seedBodies();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(section);

    const onResize = () => {
      setupSizes();
      if (hasDropped) {
        bodies.forEach((b) => {
          b.x = Math.min(width - b.w / 2 - 12, Math.max(b.w / 2 + 12, b.x));
        });
      }
    };

    window.addEventListener("resize", onResize);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
    };
  }, [pills]);

  return (
    <section
      id="venue-breather"
      ref={sectionRef}
      aria-label="SCAVA Kondayapalem café & court atmosphere with interactive perk pills"
      className="relative scroll-mt-20 bg-[var(--color-taupe)] px-[6px] py-[6px]"
    >
      <div className="relative h-[86vh] min-h-[540px] max-h-[960px] w-full overflow-hidden rounded-[16px] bg-[var(--color-espresso)]">
        <div ref={photoRef} className="absolute inset-0 will-change-transform">
          <Image
            src={CAFE_CONTENT.filler.photo}
            alt="SCAVA Nellore communal wood tables beside floor-to-ceiling glass overlooking outdoor floodlit pickleball courts"
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(20,13,8,0.42) 0%, rgba(20,13,8,0.16) 50%, rgba(20,13,8,0.58) 100%)",
            }}
          />
        </div>

        <div className="pointer-events-none relative z-10 p-[clamp(24px,4vw,48px)] flex items-start justify-between gap-4">
          <span className="inline-block rounded-full bg-[rgba(34,22,12,0.88)] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-butter)]">
            built for kondayapalem · hover or click to bounce pills
          </span>
        </div>

        {/* Interactive GravityPills Physics Overlay */}
        {!reduced ? (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 z-20 cursor-pointer"
          />
        ) : null}

        {/* Accessible screen-reader / reduced-motion static pills */}
        <ul
          className={
            reduced
              ? "relative z-20 flex flex-wrap justify-center gap-3 px-6 pb-10 mt-auto pt-28"
              : "sr-only"
          }
        >
          {pills.map((label) => (
            <li
              key={label}
              className="rounded-xl border-2 border-[var(--color-espresso)] bg-[var(--color-butter)] px-4 py-2 font-display text-lg font-bold text-[var(--color-espresso)] lowercase"
            >
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
