"use client";

import { useEffect, useRef } from "react";
import { Calendar, Globe, MessageCircle, Phone } from "lucide-react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import {
  BOOKING_URL,
  OFFICIAL_SITE_URL,
  VERIFIED_CONTACT,
  WHATSAPP_URL,
} from "@/lib/scava";
import { prefersReducedMotion } from "@/lib/motion";

const WAVE_TEXT = CAFE_CONTENT.footer.waveText;

interface GravityBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  angle: number;
  omega: number;
  kind: "bean" | "pickleball";
}

/**
 * MOKA `CursorGravityStack` recreation:
 * 24 interactive coffee beans & pickleballs with 2D gravity, floor/wall/circle collisions,
 * and pointer impulse scatter across the footer canvas (Image 2).
 */
function CursorGravityStackCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = prefersReducedMotion();
    let visible = true;
    let rafId = 0;

    let width = 1280;
    let height = 460;
    const bodies: GravityBody[] = [];

    const initBodies = (w: number, h: number) => {
      bodies.length = 0;
      const count = w < 640 ? 14 : 24;
      for (let i = 0; i < count; i += 1) {
        const r = w < 640 ? 22 + (i % 4) * 5 : 28 + (i % 5) * 7;
        const cols = Math.max(4, Math.floor(w / (r * 2.5)));
        const col = i % cols;
        const row = Math.floor(i / cols);
        bodies.push({
          x: (w / (cols + 1)) * (col + 1) + ((i % 3) - 1) * 14,
          y: reduced ? h - r - 6 - row * r * 1.45 : -40 - row * 72 - (i % 4) * 26,
          vx: ((i % 5) - 2) * 0.4,
          vy: 0,
          r,
          angle: (i * 0.72) % (Math.PI * 2),
          omega: ((i % 3) - 1) * 0.015,
          kind: i % 4 === 0 ? "pickleball" : "bean",
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(300, rect.width);
      height = Math.max(360, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (bodies.length === 0) initBodies(width, height);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const drawBean = (b: GravityBody) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      if (b.kind === "pickleball") {
        // Subtle matte cream/lime pickleball accent mixed lightly into stack
        const grad = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, 2, 0, 0, b.r);
        grad.addColorStop(0, "#FFFFA8");
        grad.addColorStop(0.6, "#D1DE92");
        grad.addColorStop(1, "#5E6B38");
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = "#362618";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#362618";
        [
          [-0.38, -0.25],
          [0.32, -0.32],
          [0, 0.05],
          [-0.32, 0.36],
          [0.36, 0.28],
        ].forEach(([hx, hy]) => {
          ctx.beginPath();
          ctx.arc(hx * b.r, hy * b.r, b.r * 0.14, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Roasted 3D-shaded coffee bean
        const rx = b.r * 1.18;
        const ry = b.r * 0.86;
        const grad = ctx.createRadialGradient(-rx * 0.28, -ry * 0.32, 3, 0, 0, rx);
        grad.addColorStop(0, "#8B5A3C");
        grad.addColorStop(0.55, "#4E2E1A");
        grad.addColorStop(1, "#1D1008");

        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Specular highlight rim
        ctx.strokeStyle = "rgba(255, 255, 168, 0.16)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // S-curve bean roast crease
        ctx.beginPath();
        ctx.moveTo(-rx * 0.82, 0);
        ctx.bezierCurveTo(-rx * 0.25, -ry * 0.36, rx * 0.25, ry * 0.36, rx * 0.82, 0);
        ctx.strokeStyle = "#140A05";
        ctx.lineWidth = Math.max(2.5, b.r * 0.14);
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-rx * 0.78, 1.5);
        ctx.bezierCurveTo(-rx * 0.25, -ry * 0.32, rx * 0.25, ry * 0.4, rx * 0.78, 1.5);
        ctx.strokeStyle = "rgba(203, 180, 163, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawAll = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < bodies.length; i += 1) {
        drawBean(bodies[i]);
      }
    };

    if (reduced) {
      drawAll();
      return () => ro.disconnect();
    }

    const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (nx < 0 || ny < 0 || nx > rect.width || ny > rect.height) {
        pointer.active = false;
        return;
      }
      pointer.vx = Math.max(-24, Math.min(24, nx - pointer.x));
      pointer.vy = Math.max(-24, Math.min(24, ny - pointer.y));
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const stepPhysics = () => {
      rafId = window.requestAnimationFrame(stepPhysics);
      if (!visible) return;

      const gravity = 0.42;
      const damping = 0.988;
      const bounce = 0.42;

      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        b.vy += gravity;

        // Cursor scatter impulse
        if (pointer.active) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const triggerDist = b.r + 68;
          if (dist < triggerDist && dist > 0.01) {
            const force = (1 - dist / triggerDist) * 3.8;
            b.vx += (dx / dist) * force + pointer.vx * 0.22;
            b.vy += (dy / dist) * force - 2.4 + pointer.vy * 0.16;
            b.omega += (dx > 0 ? 0.06 : -0.06) * force;
          }
        }

        b.vx *= damping;
        b.vy *= damping;
        b.omega *= 0.96;

        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.omega;

        // Walls & floor collision
        if (b.x - b.r < 0) {
          b.x = b.r;
          b.vx = Math.abs(b.vx) * bounce;
        } else if (b.x + b.r > width) {
          b.x = width - b.r;
          b.vx = -Math.abs(b.vx) * bounce;
        }

        const floorY = height - 6;
        if (b.y + b.r > floorY) {
          b.y = floorY - b.r;
          if (Math.abs(b.vy) > 1.2) {
            b.vy = -b.vy * bounce;
          } else {
            b.vy = 0;
          }
          b.vx *= 0.9;
        }
      }

      // Circle-circle stacking & collision resolution (2 solver passes for crisp piles)
      for (let pass = 0; pass < 2; pass += 1) {
        for (let i = 0; i < bodies.length; i += 1) {
          for (let j = i + 1; j < bodies.length; j += 1) {
            const a = bodies[i];
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const minDist = a.r + b.r;
            const distSq = dx * dx + dy * dy;
            if (distSq < minDist * minDist && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const overlap = (minDist - dist) * 0.5;
              const nx = dx / dist;
              const ny = dy / dist;

              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                const impulse = -(1 + bounce) * velAlongNormal * 0.5;
                a.vx -= impulse * nx;
                a.vy -= impulse * ny;
                b.vx += impulse * nx;
                b.vy += impulse * ny;
                a.omega -= impulse * 0.02;
                b.omega += impulse * 0.02;
              }
            }
          }
        }
      }

      pointer.vx *= 0.5;
      pointer.vy *= 0.5;
      drawAll();
    };

    rafId = window.requestAnimationFrame(stepPhysics);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 block h-full w-full"
    />
  );
}

export default function MarqueeFooter() {
  const waveWrapperRef = useRef<HTMLDivElement>(null);
  const textPathRef = useRef<SVGTextPathElement>(null);

  useEffect(() => {
    const wrapper = waveWrapperRef.current;
    const tp = textPathRef.current;
    if (!wrapper || !tp || prefersReducedMotion()) return;

    let isVisible = true;
    let paused = false;
    let offset = 0;
    let rafId = 0;

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: "80px" }
    );
    io.observe(wrapper);

    const onPause = () => {
      paused = true;
    };
    const onResume = () => {
      paused = false;
    };
    wrapper.addEventListener("mouseenter", onPause);
    wrapper.addEventListener("mouseleave", onResume);
    wrapper.addEventListener("focusin", onPause);
    wrapper.addEventListener("focusout", onResume);

    let lastTime = performance.now();
    const step = (now: number) => {
      rafId = window.requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!isVisible || paused) return;
      offset -= dt * 2.2;
      if (offset <= -50) offset += 50;
      tp.setAttribute("startOffset", `${offset}%`);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      wrapper.removeEventListener("mouseenter", onPause);
      wrapper.removeEventListener("mouseleave", onResume);
      wrapper.removeEventListener("focusin", onPause);
      wrapper.removeEventListener("focusout", onResume);
    };
  }, []);

  return (
    <footer
      data-moka-cursor="dot"
      className="relative min-h-[540px] overflow-hidden bg-[var(--color-taupe)] pt-14 pb-8 text-[var(--color-espresso)]"
    >
      {/* MOKA CursorGravityStack Physics Beans/Balls Canvas */}
      <CursorGravityStackCanvas />

      <div className="relative z-20 mx-auto max-w-[1440px] px-4 md:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
          <div>
            <a
              href={VERIFIED_CONTACT.emailHref}
              data-moka-cursor="dot"
              className="font-display block text-[clamp(2.85rem,7.2vw,6.2rem)] leading-[0.9] font-black tracking-[0.03em] text-[#22160C] lowercase transition-colors hover:text-[var(--color-butter)]"
            >
              {VERIFIED_CONTACT.email}
            </a>

            <nav aria-label="Footer navigation" className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
              <a
                href="#gridmenu"
                data-moka-cursor="dot"
                className="font-display inline-flex min-h-[44px] items-center text-lg font-extrabold tracking-[0.06em] text-[#22160C] lowercase hover:text-[var(--color-butter)]"
              >
                menu
              </a>
              <a
                href="#courts"
                data-moka-cursor="dot"
                className="font-display inline-flex min-h-[44px] items-center text-lg font-extrabold tracking-[0.06em] text-[#22160C] lowercase hover:text-[var(--color-butter)]"
              >
                book a court
              </a>
              <a
                href="#inside-scava"
                data-moka-cursor="dot"
                className="font-display inline-flex min-h-[44px] items-center text-lg font-extrabold tracking-[0.06em] text-[#22160C] lowercase hover:text-[var(--color-butter)]"
              >
                our cafe
              </a>
              <a
                href="#memberships"
                data-moka-cursor="dot"
                className="font-display inline-flex min-h-[44px] items-center text-lg font-extrabold tracking-[0.06em] text-[#22160C] lowercase hover:text-[var(--color-butter)]"
              >
                memberships
              </a>
              <a
                href="#events"
                data-moka-cursor="dot"
                className="font-display inline-flex min-h-[44px] items-center text-lg font-extrabold tracking-[0.06em] text-[#22160C] lowercase hover:text-[var(--color-butter)]"
              >
                plan ahead
              </a>
            </nav>
          </div>

          {/* 4 MOKA-Style Butter-Yellow Square Redirect Icons (Directed to Official scava.in & Verified Phone/WhatsApp) */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={OFFICIAL_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Official SCAVA website (scava.in)"
              data-moka-cursor="dot"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] bg-[var(--color-butter)] text-[var(--color-espresso)] shadow-md transition-transform hover:-translate-y-1"
            >
              <Globe className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Book a court on scava.in/book"
              data-moka-cursor="dot"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] bg-[var(--color-butter)] text-[var(--color-espresso)] shadow-md transition-transform hover:-translate-y-1"
            >
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={VERIFIED_CONTACT.phoneHref}
              aria-label={`Call ${VERIFIED_CONTACT.phoneDisplay}`}
              data-moka-cursor="dot"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] bg-[var(--color-butter)] text-[var(--color-espresso)] shadow-md transition-transform hover:-translate-y-1"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="SCAVA WhatsApp"
              data-moka-cursor="dot"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[8px] bg-[var(--color-butter)] text-[var(--color-espresso)] shadow-md transition-transform hover:-translate-y-1"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Exact MOKA Curved Yellow Wave SVG TextPath Marquee */}
      <div
        ref={waveWrapperRef}
        className="relative z-20 my-8 w-full overflow-hidden py-4 select-none"
      >
        <p className="sr-only">
          Ceremonial matcha, cold brew on tap, three floodlit courts, Vietnamese cold coffee, boba
          tea, handmade gelato, Saturday mixers.
        </p>
        <svg viewBox="0 0 1440 140" className="h-24 w-full min-w-[900px] md:h-36" aria-hidden="true">
          <path
            id="scava-v3-footer-wave"
            d="M -200 72 Q 200 -42 600 72 T 1400 72 T 2200 72 T 3000 72"
            fill="none"
          />
          <text
            fill="#FFFFA8"
            className="font-display"
            style={{
              fontSize: "76px",
              fontWeight: 800,
              letterSpacing: "0.06em",
              textTransform: "lowercase",
            }}
          >
            <textPath ref={textPathRef} href="#scava-v3-footer-wave" startOffset="0%">
              {WAVE_TEXT}
              {WAVE_TEXT}
              {WAVE_TEXT}
            </textPath>
          </text>
        </svg>
      </div>

      {/* Clean SCAVA Footer Credits (High-contrast #362618 capsule over tumbling canvas, zero watermarks) */}
      <div className="relative z-20 mx-auto mt-16 max-w-[1440px] px-4 md:px-8">
        <div className="flex flex-col justify-between gap-3 rounded-2xl bg-[#362618]/92 px-5 py-4 text-sm font-bold text-[var(--color-butter)] backdrop-blur-sm sm:flex-row sm:items-center">
          <a
            href={OFFICIAL_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-moka-cursor="dot"
            className="font-display text-lg tracking-wider lowercase hover:underline"
          >
            © 2026 {CAFE_CONTENT.brand.name} — {CAFE_CONTENT.brand.legalEntity.toLowerCase()}
          </a>

          <div className="font-display flex items-center gap-3 text-lg tracking-wider lowercase">
            <a href="#faq" className="hover:underline">
              faq
            </a>
            <span aria-hidden="true">|</span>
            <a href={VERIFIED_CONTACT.phoneHref} className="hover:underline">
              {VERIFIED_CONTACT.phoneDisplay}
            </a>
          </div>

          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-moka-cursor="dot"
            className="font-display text-lg tracking-wider lowercase hover:underline"
          >
            scava nellore · {CAFE_CONTENT.brand.tagline}
          </a>
        </div>
      </div>
    </footer>
  );
}
