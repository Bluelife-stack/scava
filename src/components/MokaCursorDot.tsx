"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Replicates MOKA's butter-yellow (#ffffa8) circular dot cursor
 * that appears over interactive tabs, menu cards, links, and footer beans.
 */
export default function MokaCursorDot() {
  const dotRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const dot = dotRef.current;
    if (!dot || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const qx = gsap.quickTo(dot, "x", { duration: 0.16, ease: "power3.out" });
    const qy = gsap.quickTo(dot, "y", { duration: 0.16, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      qx(e.clientX);
      qy(e.clientY);
      const target = e.target as HTMLElement | null;
      const hoverTrigger = target?.closest("[data-moka-cursor='dot']");
      setActive(Boolean(hoverTrigger));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[60] hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-butter)] shadow-[0_0_14px_rgba(255,255,168,0.55)] transition-[opacity,transform] duration-150 md:block ${
        active ? "scale-100 opacity-100" : "scale-0 opacity-0"
      }`}
    />
  );
}
