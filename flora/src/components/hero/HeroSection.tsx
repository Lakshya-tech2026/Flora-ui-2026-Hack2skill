"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ArrowDown } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";
import { useSmoothScroll } from "@/components/ui/SmoothScrollProvider";
import { useFloraTheme } from "@/components/ui/ThemeProvider";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { ensureGsapRegistered } from "@/animations/scrollAnimations";
import { EASE_CINEMATIC } from "@/animations/transitions";

const HeroFlowerCanvas = dynamic(
  () => import("@/scenes/HeroFlower").then((m) => m.HeroFlowerCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full bg-[var(--bg-primary)]" />
    ),
  }
);

export const HeroSection: React.FC = () => {
  const { ref: sectionRef, isInView } = useInView<HTMLElement>({
    rootMargin: "100px 0px",
  });
  const scrollProgressRef = useRef(0);
  const reducedMotion = useReducedMotion();
  const { supported: webglSupported } = useWebGLSupport();
  const quality = useAdaptiveQuality();
  const { scrollTo } = useSmoothScroll();
  const { isNocturnal } = useFloraTheme();

  useEffect(() => {
    ensureGsapRegistered();
    const el = sectionRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.to(scrollProgressRef, {
        current: 1,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, sectionRef]);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Section 01 — The Awakening"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[var(--bg-primary)] pt-24 pb-10 transition-colors duration-700"
    >
      {/* 3D Botanical Canvas Layer */}
      <div className="absolute inset-0 z-0">
        {webglSupported ? (
          <HeroFlowerCanvas
            scrollProgressRef={scrollProgressRef}
            isInView={isInView}
            reducedMotion={reducedMotion}
            dpr={quality.dpr}
            detail={quality.geometryDetail}
            particleMultiplier={quality.particleMultiplier}
            isNocturnal={isNocturnal}
          />
        ) : (
          <WebGLFallback
            title="FLORA"
            subtitle="Giant white bloom"
            accentColor={isNocturnal ? "#D9CFC0" : "#344B3A"}
          />
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, transparent 18%, rgba(8,11,9,0.58) 65%, rgba(8,11,9,0.92) 100%)",
          }}
        />
      </div>

      {/* Top micro metadata */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 sm:px-10 lg:px-14">
        <span className="label-micro text-[var(--text-secondary)]">
          01 / The Awakening
        </span>
        <span className="label-micro hidden text-[var(--text-secondary)] sm:inline">
          Floriography · {isNocturnal ? "Nocturnal Sanctuary" : "Nature's Essence"}
        </span>
      </div>

      {/* Central Hero Editorial Composition */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1400px] flex-col items-center px-6 text-center sm:px-10">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE_CINEMATIC }}
          className="label-micro mb-5 text-xs font-bold text-[#8B1E2D] sm:text-sm"
        >
          THE LANGUAGE OF FLOWERS.
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.3, ease: EASE_CINEMATIC }}
          className="font-editorial text-[clamp(4.25rem,14vw,11rem)] font-light leading-[0.88] tracking-[0.14em] text-[var(--heading-color)]"
        >
          FLORA
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.45, ease: EASE_CINEMATIC }}
          className="font-editorial mt-7 max-w-xl text-xl italic leading-relaxed text-[var(--text-primary)] sm:text-2xl"
        >
          &ldquo;Every bloom has a story. Every petal holds a secret.&rdquo;
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.6, ease: EASE_CINEMATIC }}
          className="mt-10"
        >
          <button
            type="button"
            onClick={() => scrollTo("#garden")}
            className="group relative inline-flex items-center gap-4 overflow-hidden rounded-full border border-[var(--btn-solid-bg)] bg-[var(--btn-solid-bg)] px-8 py-4 text-xs tracking-[0.28em] text-[var(--btn-solid-text)] uppercase shadow-sm transition-all duration-500 hover:border-[var(--btn-solid-hover)] hover:bg-[var(--btn-solid-hover)]"
          >
            <span>ENTER THE GARDEN</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-gold)] transition-transform duration-500 group-hover:scale-150" />
          </button>
        </motion.div>
      </div>

      {/* Bottom Scroll Indicator */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] items-end justify-between px-6 sm:px-10 lg:px-14">
        <span aria-hidden="true" />

        <button
          type="button"
          onClick={() => scrollTo("#philosophy")}
          aria-label="Scroll to The Philosophy section"
          className="mx-auto flex flex-col items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:mx-0"
        >
          <ArrowDown
            className="h-4 w-4 animate-bounce opacity-80"
            aria-hidden="true"
          />
        </button>

        <span className="hidden text-xs tracking-[0.2em] text-[var(--text-secondary)] sm:inline">
          Seven Blooms · Four Seasons
        </span>
      </div>
    </section>
  );
};
