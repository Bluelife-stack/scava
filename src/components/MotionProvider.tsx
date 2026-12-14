"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";

export default function MotionProvider({ children }: { children: React.ReactNode }) {
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureGsapRegistered();
    const reduced = prefersReducedMotion();

    if (reduced) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
    });

    const onScroll = ({ progress }: { progress: number }) => {
      ScrollTrigger.update();
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
      }
    };

    lenis.on("scroll", onScroll);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    // Refresh ScrollTrigger once webfonts & images settle cleanly
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 350);

    return () => {
      window.clearTimeout(refreshId);
      gsap.ticker.remove(tickerFn);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[2px] bg-transparent"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[var(--color-butter)] via-[var(--color-court-lime)] to-[var(--color-amber)]"
          />
        </div>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
