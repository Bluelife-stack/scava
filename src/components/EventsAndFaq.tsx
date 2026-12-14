"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, ChevronDown, MapPin, Phone } from "lucide-react";
import { CAFE_CONTENT } from "@/content/cafe-content";
import { MAPS_DIRECTIONS_URL, WHATSAPP_URL } from "@/lib/scava";
import { ensureGsapRegistered, prefersReducedMotion } from "@/lib/motion";

const EVENT_TYPES = [
  "Birthday Celebration",
  "Corporate Offsite",
  "Brand Launch",
  "Pickleball Tournament / Club League",
  "Private Gathering",
];

const FAQS = [
  {
    q: "Where is SCAVA located in Nellore?",
    a: "Official reported address: D. No. 26-12-1077/3 & 26-12-1077/4, Beside Bharat Petrol Bunk, Kondayapalem Road, Kondayapalem, SPSR Nellore, Andhra Pradesh – 524004. (Note: a third-party listing references 26-12-1077-2, Rajula Complex; confirm final door signage with SCAVA management.)",
  },
  {
    q: "What are the pickleball court and café operating hours?",
    a: "Pickleball courts operate daily from 5:00 AM – 11:00 PM. Café hours per scava.in are 11:00 AM – 11:00 PM daily (a third-party Justdial listing reports 10:00 AM – 11:00 PM; displayed provisionally pending management confirmation).",
  },
  {
    q: "How many courts are available and are paddles & balls included?",
    a: "SCAVA has three regulation outdoor cushioned acrylic courts with tournament nets and floodlights. Paddles and balls are included with bookings.",
  },
  {
    q: "How does court booking work and what is the cancellation policy?",
    a: "Court bookings happen directly on https://www.scava.in/book (select date, 30/60/90/120 min duration, start time, Court 1–3, review price, and pay online). Reported policy: full refund (5–7 business days) when cancelled more than 24 hours ahead; non-refundable within 24 hours.",
  },
  {
    q: "Are beginner coaching, Saturday mixers, and parking available?",
    a: "Yes — SCAVA hosts beginner, intermediate, and junior coaching clinics, Saturday mixers, changing rooms with fresh towels/showers/lockers, Wi-Fi & plug points at café tables, and free covered two-wheeler and four-wheeler parking.",
  },
];

export default function EventsAndFaq() {
  const sectionRef = useRef<HTMLElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [guests, setGuests] = useState("20");
  const [errorMsg, setErrorMsg] = useState("");
  const [whatsappHref, setWhatsappHref] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useGSAP(
    () => {
      ensureGsapRegistered();
      if (prefersReducedMotion()) return;

      gsap.from(".events-panel", {
        y: 26,
        stagger: 0.08,
        duration: 0.68,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#events",
          start: "top 86%",
          toggleActions: "play none none reverse",
        },
      });
    },
    { scope: sectionRef }
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (name.trim().length < 2 || phone.trim().length < 8) {
      setErrorMsg("Please enter your name and valid contact number.");
      setWhatsappHref("");
      return;
    }
    setErrorMsg("");
    const msg = `Hi SCAVA Nellore, I'd like to plan an event:\nName: ${name.trim()}\nPhone: ${phone.trim()}\nEvent Type: ${eventType}\nExpected Guests: ${guests}`;
    setWhatsappHref(`${WHATSAPP_URL}?text=${encodeURIComponent(msg)}`);
  }

  return (
    <section ref={sectionRef} className="bg-[var(--color-taupe)] py-6 md:py-10">
      <div className="mx-auto max-w-[1440px] space-y-10 px-[6px] md:px-4">
        {/* Exact MOKA 50/50 Location + Plan Ahead Split (6px gap, min-h 697px feel) */}
        <div id="events" className="grid scroll-mt-20 grid-cols-1 gap-[6px] lg:grid-cols-12">
          <div className="events-panel flex min-h-[540px] lg:min-h-[697px] flex-col justify-between rounded-[16px] bg-[var(--color-espresso)] p-7 text-[var(--color-cream)] md:p-10 lg:col-span-5">
            <div>
              <span className="font-mono-meta text-xs tracking-[0.16em] text-[var(--color-butter)] lowercase">
                visit scava · kondayapalem road
              </span>
              <h2 className="font-display mt-3 text-[clamp(2.5rem,4.5vw,4rem)] leading-[0.88] font-black tracking-tight text-[var(--color-butter)] lowercase">
                some days need coffee. some days need three sets. most days need both.
              </h2>

              <div className="mt-6 space-y-3 text-sm text-[var(--color-taupe-readable)]">
                <p className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-butter)]"
                    aria-hidden="true"
                  />
                  <span>{CAFE_CONTENT.contact.address}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[var(--color-butter)]" aria-hidden="true" />
                  <a href={CAFE_CONTENT.contact.phoneHref} className="underline-offset-4 hover:underline">
                    {CAFE_CONTENT.contact.phoneDisplay}
                  </a>
                </p>
                <p className="font-mono-meta text-xs text-[var(--color-cream)]/85">
                  {CAFE_CONTENT.contact.hoursSummary}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-moka-cursor="dot"
                className="neubrutal-btn inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--color-butter)] px-5 py-2.5 font-mono text-xs font-extrabold tracking-wider text-[var(--color-espresso)] uppercase"
              >
                open in maps
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={CAFE_CONTENT.contact.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-moka-cursor="dot"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-butter)] px-5 py-2.5 font-mono text-xs font-extrabold tracking-wider text-[var(--color-butter)] uppercase hover:bg-[var(--color-butter)] hover:text-[var(--color-espresso)] transition-colors"
              >
                scava.in/book
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="events-panel flex min-h-[540px] lg:min-h-[697px] flex-col justify-between rounded-[16px] bg-[var(--color-butter)] p-7 text-[var(--color-espresso)] md:p-10 lg:col-span-7">
            <span className="font-display text-lg font-extrabold tracking-wide lowercase">
              plan ahead
            </span>
            <h2 className="font-display mt-1 text-[clamp(2.75rem,5vw,4.25rem)] leading-[0.88] font-black tracking-tight lowercase">
              claim your favourite corner or court.
            </h2>
            <p className="mt-2 text-sm text-[var(--color-espresso)]/85">
              Birthdays, office offsites, brand launches, tournaments, and private court-and-café
              buyouts.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-name"
                  className="font-display block text-sm font-bold lowercase"
                >
                  name
                </label>
                <input
                  id="event-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="your name"
                  className="mt-1 min-h-[44px] w-full rounded-[8px] border border-[var(--color-espresso)] bg-[var(--color-butter)] px-3.5 text-sm text-[var(--color-espresso)] placeholder:text-[var(--color-espresso)]/55 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="event-phone"
                  className="font-display block text-sm font-bold lowercase"
                >
                  phone number
                </label>
                <input
                  id="event-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98..."
                  className="mt-1 min-h-[44px] w-full rounded-[8px] border border-[var(--color-espresso)] bg-[var(--color-butter)] px-3.5 text-sm text-[var(--color-espresso)] placeholder:text-[var(--color-espresso)]/55 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="event-type"
                  className="font-display block text-sm font-bold lowercase"
                >
                  type of event
                </label>
                <select
                  id="event-type"
                  value={eventType}
                  onChange={(e) => setEventType(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-[8px] border border-[var(--color-espresso)] bg-[var(--color-butter)] px-3.5 text-sm text-[var(--color-espresso)] focus:outline-none"
                >
                  {EVENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-guests"
                  className="font-display block text-sm font-bold lowercase"
                >
                  people
                </label>
                <input
                  id="event-guests"
                  type="number"
                  min={4}
                  max={300}
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-[8px] border border-[var(--color-espresso)] bg-[var(--color-butter)] px-3.5 text-sm text-[var(--color-espresso)] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-bold text-[#9B1C1C] sm:col-span-2">
                  {errorMsg}
                </p>
              )}

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  data-moka-cursor="dot"
                  className="pill-shadow inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-lg bg-[var(--color-espresso)] px-6 text-sm font-extrabold tracking-wider text-[var(--color-butter)] lowercase"
                >
                  fill out the enquiry
                </button>
              </div>

              {whatsappHref && (
                <div
                  role="status"
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--color-espresso)] bg-[var(--color-cream)] p-4 sm:col-span-2 sm:flex-row sm:items-center"
                >
                  <p className="text-xs font-medium text-[var(--color-espresso)]">
                    Enquiry drafted for <strong>{eventType}</strong> ({guests} guests). Send
                    directly to SCAVA on WhatsApp:
                  </p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-[var(--color-espresso)] px-4 text-xs font-bold text-[var(--color-butter)] lowercase"
                  >
                    send via whatsapp
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Smooth FAQ Accordion */}
        <div
          id="faq"
          className="scroll-mt-20 rounded-[16px] bg-[var(--color-espresso)] p-6 text-[var(--color-cream)] md:p-10"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(2.75rem,5vw,4.25rem)] leading-[0.88] font-black tracking-tight text-[var(--color-butter)] lowercase">
              frequently asked
            </h2>
            <span className="font-mono-meta text-xs text-[var(--color-taupe-readable)] lowercase">
              verified details &amp; booking terms
            </span>
          </div>

          <div className="divide-y divide-white/12">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              const panelId = `faq-panel-${idx}`;
              return (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-2xl font-bold tracking-tight text-[var(--color-cream)]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[var(--color-butter)] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div id={panelId} data-open={isOpen} className="accordion-panel">
                    <div className="accordion-inner">
                      <p className="mt-2 max-w-[76ch] pb-2 text-sm leading-relaxed text-[var(--color-cream)]/84">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
