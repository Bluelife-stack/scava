"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";

interface ScrubTextProps {
  text: string;
  as?: "h2" | "h3" | "p";
  className?: string;
  fromColor?: string;
  toColor?: string;
  highlightWords?: string[];
  highlightColor?: string;
  secondaryHighlightWords?: string[];
  secondaryHighlightColor?: string;
  start?: string;
  end?: string;
}

/**
 * Replicates MOKA's scroll-scrubbed word illumination & micro-scale settle.
 * Uses WCAG AA compliant starting taupe (#CBB4A3) -> bright #FFFFA8 / #FEFAE7 / #FFBAD8.
 */
export default function ScrubText({
  text,
  as: Tag = "p",
  className = "",
  fromColor = "#CBB4A3",
  toColor = "#FFFFA8",
  highlightWords = [],
  highlightColor = "#FEFAE7",
  secondaryHighlightWords = [],
  secondaryHighlightColor = "#FFBAD8",
  start = "top 85%",
  end = "center 42%",
}: ScrubTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const words = text.split(" ");
  const highlightSet = new Set(highlightWords.map((w) => w.toLowerCase()));
  const secondarySet = new Set(secondaryHighlightWords.map((w) => w.toLowerCase()));

  useGSAP(
    () => {
      ensureGsapRegistered();
      const root = containerRef.current;
      if (!root) return;

      const spans = gsap.utils.toArray<HTMLElement>(".scrub-word", root);
      if (spans.length === 0) return;

      const resolveTargetColor = (el: HTMLElement) => {
        if (el.dataset.highlight === "secondary") return secondaryHighlightColor;
        if (el.dataset.highlight === "primary") return highlightColor;
        return toColor;
      };

      if (prefersReducedMotion()) {
        spans.forEach((span) => {
          span.style.color = resolveTargetColor(span);
          span.style.transform = "none";
        });
        return;
      }

      gsap.fromTo(
        spans,
        {
          color: fromColor,
          y: 6,
          rotate: -1.5,
        },
        {
          color: (_i, el: HTMLElement) => resolveTargetColor(el),
          y: 0,
          rotate: 0,
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start,
            end,
            scrub: 0.35,
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef}>
      <Tag className={className} aria-label={text}>
        <span aria-hidden="true">
          {words.map((word, idx) => {
            const clean = word.replace(/[.,!?;:—–]/g, "").toLowerCase();
            const full = word.toLowerCase();
            const tier =
              secondarySet.has(clean) || secondarySet.has(full)
                ? "secondary"
                : highlightSet.has(clean) || highlightSet.has(full)
                ? "primary"
                : "none";
            const settled =
              tier === "secondary"
                ? secondaryHighlightColor
                : tier === "primary"
                ? highlightColor
                : toColor;
            return (
              <span
                key={`${word}-${idx}`}
                data-highlight={tier}
                className="scrub-word inline-block will-change-transform"
                style={{ color: settled }}
              >
                {word}
                {idx < words.length - 1 ? "\u00A0" : ""}
              </span>
            );
          })}
        </span>
      </Tag>
    </div>
  );
}
