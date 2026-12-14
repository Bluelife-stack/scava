"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m } from "motion/react";
import { ArrowUpRight, ChevronUp, X } from "lucide-react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import { BRAND_EASE_TUPLE } from "@/lib/motion";

const NAV_ITEMS = [
  { label: "about & new this week", href: "#about" },
  { label: "most ordered", href: "#most-ordered" },
  { label: "quick menu", href: "#sticky-menu-section" },
  { label: "three floodlit courts", href: "#merch" },
  { label: "full menu (57+1)", href: "#gridmenu" },
  { label: "inside scava", href: "#spaces" },
  { label: "court to coffee", href: "#roast" },
  { label: "from our feed", href: "#feedsection" },
  { label: "reviews", href: "#review-section" },
  { label: "community board", href: "#articles" },
  { label: "plan ahead & faq", href: "#location" },
];

export default function FloatingHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const mainEl = document.getElementById("main-content");
    const footerEl = document.querySelector("footer");

    if (drawerOpen) {
      mainEl?.setAttribute("inert", "");
      footerEl?.setAttribute("inert", "");
      window.requestAnimationFrame(() => closeBtnRef.current?.focus());
    } else {
      mainEl?.removeAttribute("inert");
      footerEl?.removeAttribute("inert");
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && drawerOpen) {
        setDrawerOpen(false);
        window.requestAnimationFrame(() => triggerBtnRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      mainEl?.removeAttribute("inert");
      footerEl?.removeAttribute("inert");
    };
  }, [drawerOpen]);

  const handleClose = () => {
    setDrawerOpen(false);
    window.requestAnimationFrame(() => triggerBtnRef.current?.focus());
  };

  return (
    <>
      {/* Exact MOKA Top Bar: 20px 60px padding, Top-Left Modak Bubble Logo (#D1DE92) + Top-Right Square [•] (#FFFFA8) */}
      <header className="pointer-events-none fixed top-0 right-0 left-0 z-40 px-5 py-5 md:px-14 md:py-5">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between">
          <a
            href="#hero"
            aria-label={`${CAFE_CONTENT.brand.name} Home`}
            data-moka-cursor="dot"
            className="pointer-events-auto inline-flex min-h-[44px] items-center transition-transform duration-200 hover:scale-[1.04]"
          >
            {CAFE_CONTENT.brand.logoImageSrc ? (
              <Image
                src={CAFE_CONTENT.brand.logoImageSrc}
                alt={CAFE_CONTENT.brand.name}
                width={96}
                height={34}
                className="h-8 w-auto object-contain"
              />
            ) : (
              <span className="font-brand text-[34px] leading-none tracking-[0.01em] text-[var(--color-sage)] lowercase drop-shadow-[0_3px_10px_rgba(36,24,14,0.65)]">
                {CAFE_CONTENT.brand.name}
              </span>
            )}
          </a>

          <button
            ref={triggerBtnRef}
            type="button"
            data-moka-cursor="dot"
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            aria-controls="scava-nav-drawer"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[8px] bg-[var(--color-butter)] text-[var(--color-espresso)] shadow-md transition-transform duration-150 hover:scale-105"
          >
            {drawerOpen ? (
              <ChevronUp className="h-5 w-5" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[var(--color-espresso)]"
              />
            )}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: BRAND_EASE_TUPLE }}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs"
          >
            <m.div
              id="scava-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="SCAVA site navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: BRAND_EASE_TUPLE }}
              className="flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto bg-[var(--color-espresso)] p-6 text-[var(--color-cream)] shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/15 pb-4">
                  <span className="font-brand text-3xl tracking-tight text-[var(--color-butter)] lowercase">
                    {CAFE_CONTENT.brand.name}
                  </span>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={handleClose}
                    className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-[8px] bg-[var(--color-butter)] text-[var(--color-espresso)] transition-transform hover:scale-105"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Primary drawer" className="mt-5 flex flex-col gap-0.5">
                  {NAV_ITEMS.map((item, idx) => (
                    <m.a
                      key={item.href}
                      href={item.href}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.26,
                        delay: Math.min(idx * 0.025, 0.22),
                        ease: BRAND_EASE_TUPLE,
                      }}
                      onClick={() => setDrawerOpen(false)}
                      className="font-display inline-flex min-h-[44px] items-center justify-between rounded-xl px-3 text-xl font-bold tracking-wide text-[var(--color-cream)] lowercase transition-colors hover:bg-white/10 hover:text-[var(--color-butter)]"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 opacity-50" aria-hidden="true" />
                    </m.a>
                  ))}
                </nav>
              </div>

              <div className="mt-8 space-y-3 border-t border-white/15 pt-5">
                <a
                  href={CAFE_CONTENT.contact.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-shadow inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-butter)] px-5 text-sm font-extrabold tracking-wide text-[var(--color-espresso)] lowercase"
                >
                  book a court on scava.in
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={CAFE_CONTENT.contact.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[var(--color-taupe-readable)]/45 px-5 text-xs font-semibold tracking-wider text-[var(--color-cream)] lowercase transition-colors hover:border-[var(--color-butter)] hover:text-[var(--color-butter)]"
                >
                  visit official scava.in
                </a>
                <a
                  href={CAFE_CONTENT.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/25 px-5 text-xs font-semibold tracking-wider text-[var(--color-cream)] lowercase transition-colors hover:border-[var(--color-butter)] hover:text-[var(--color-butter)]"
                >
                  whatsapp {CAFE_CONTENT.contact.phoneDisplay}
                </a>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
