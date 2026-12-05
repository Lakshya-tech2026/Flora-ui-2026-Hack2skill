"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ensureGsapRegistered } from "@/animations/scrollAnimations";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useFloraTheme } from "@/components/ui/ThemeProvider";

const PHILOSOPHY_TOKENS = [
  { text: "A flower", accent: false },
  { text: "is never", accent: false },
  { text: "just a flower.", accent: true },
  { text: "It is", accent: false },
  { text: "a language", accent: true },
  { text: "without words.", accent: false },
];

const PHILOSOPHY_PILLARS = [
  {
    numeral: "01",
    heading: "Memory Pressed in Form",
    copy: "Long before we learned to archive grief or devotion in books, humans placed petals at doorsteps and graves—trusting scent and fragility to carry what speech could not hold.",
  },
  {
    numeral: "02",
    heading: "Silence Made Visible",
    copy: "Every curve of a stem records weather, patience, and survival. A bloom does not announce its meaning; it waits for an attentive eye to recognize itself inside the petal.",
  },
  {
    numeral: "03",
    heading: "The Courage of Impermanence",
    copy: "Because a flower refuses to last forever, its presence becomes an urgent confession—reminding us that what passes quickly may still alter a lifetime.",
  },
];

export const PhilosophySection: React.FC<{ transparent?: boolean }> = ({
  transparent = false,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const pillarRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotion = useReducedMotion();
  const { isNocturnal } = useFloraTheme();

  useEffect(() => {
    ensureGsapRegistered();
    const section = sectionRef.current;
    if (!section) return;

    if (reducedMotion) {
      wordRefs.current.forEach((el) => {
        if (el) {
          el.style.opacity = "1";
          el.style.transform = "none";
        }
      });
      pillarRefs.current.forEach((el) => {
        if (el) {
          el.style.opacity = "1";
          el.style.transform = "none";
        }
      });
      return;
    }

    const ctx = gsap.context(() => {
      const words = wordRefs.current.filter(Boolean);
      gsap.fromTo(
        words,
        { opacity: 0.22, y: 24 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            end: "center 52%",
            scrub: 0.8,
          },
        }
      );

      const pillars = pillarRefs.current.filter(Boolean);
      gsap.fromTo(
        pillars,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.16,
          duration: 0.95,
          ease: "power3.out",
          scrollTrigger: {
            trigger: pillars[0],
            start: "top 82%",
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="philosophy"
      ref={sectionRef}
      aria-label="Section 02 — The Philosophy"
      className={`relative overflow-hidden border-t border-[var(--border-subtle)] py-28 transition-colors duration-700 sm:py-36 lg:py-44 ${
        transparent ? "bg-[#080B09]/35" : "bg-[var(--surface-elevated)]"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          background: isNocturnal
            ? "radial-gradient(ellipse 65% 55% at 20% 30%, rgba(23,37,29,0.52) 0%, transparent 72%)"
            : "radial-gradient(ellipse 65% 55% at 18% 28%, rgba(168,181,155,0.22) 0%, transparent 72%), radial-gradient(ellipse 50% 45% at 85% 75%, rgba(201,142,145,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        {/* Section Header */}
        <div className="mb-16 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:mb-24">
          <span className="label-micro text-[var(--text-secondary)]">
            02 / The Philosophy
          </span>
          <span className="label-micro text-[var(--accent-burgundy)]">
            Floriography · Silent Speech
          </span>
        </div>

        {/* Oversized Progressive Reveal Statement */}
        <div className="max-w-5xl">
          <h2 className="font-editorial text-[clamp(2.5rem,6.4vw,5.75rem)] font-light leading-[1.06] tracking-[-0.015em] text-[var(--heading-color)]">
            &ldquo;
            {PHILOSOPHY_TOKENS.map((token, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  wordRefs.current[idx] = el;
                }}
                className={`inline-block mr-[0.26em] ${
                  token.accent
                    ? "italic text-[var(--accent-wild-rose)]"
                    : "text-[var(--heading-color)]"
                }`}
              >
                {token.text}
              </span>
            ))}
            &rdquo;
          </h2>
        </div>

        {/* Editorial Divider */}
        <div className="my-16 flex items-center gap-6 sm:my-24">
          <span className="h-px flex-1 bg-[var(--border-subtle)]" />
          <span className="label-micro text-[var(--text-secondary)]">
            Botanical Symbols of Human Experience
          </span>
          <span className="h-px w-12 bg-[var(--accent-gold)]" />
        </div>

        {/* Three Poetic Pillars */}
        <div className="grid gap-12 md:grid-cols-3 md:gap-10 lg:gap-16">
          {PHILOSOPHY_PILLARS.map((pillar, idx) => (
            <div
              key={pillar.numeral}
              ref={(el) => {
                pillarRefs.current[idx] = el;
              }}
              className="flex flex-col"
            >
              <span className="label-micro mb-4 text-[var(--accent-wild-rose)]">
                {pillar.numeral}
              </span>
              <h3 className="font-editorial mb-4 text-2xl font-normal text-[var(--heading-color)] sm:text-3xl">
                {pillar.heading}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-primary)]/90 sm:text-[15px]">
                {pillar.copy}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
