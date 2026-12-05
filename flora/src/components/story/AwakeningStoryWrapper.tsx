"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { FLOWERS } from "@/data/flowers";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";
import { useSmoothScroll } from "@/components/ui/SmoothScrollProvider";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { PhilosophySection } from "@/components/philosophy/PhilosophySection";
import { ensureGsapRegistered } from "@/animations/scrollAnimations";
import { EASE_CINEMATIC } from "@/animations/transitions";

const ScrollBotanicalStage = dynamic(
  () =>
    import("@/scenes/ScrollBotanicalStage").then(
      (m) => m.ScrollBotanicalStage
    ),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[#080B09]" />,
  }
);

export const AwakeningStoryWrapper: React.FC = () => {
  const { ref: wrapperRef, isInView } = useInView<HTMLDivElement>({
    rootMargin: "150px 0px",
  });
  const ribbonTrackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const reducedMotion = useReducedMotion();
  const { supported: webglSupported } = useWebGLSupport();
  const quality = useAdaptiveQuality();
  const { scrollTo } = useSmoothScroll();

  useEffect(() => {
    ensureGsapRegistered();
    const wrapper = wrapperRef.current;
    if (!wrapper || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.to(scrollProgressRef, {
        current: 1,
        ease: "none",
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.75,
        },
      });

      if (ribbonTrackRef.current) {
        gsap.fromTo(
          ribbonTrackRef.current,
          { xPercent: 8 },
          {
            xPercent: -18,
            ease: "none",
            scrollTrigger: {
              trigger: ribbonTrackRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.85,
            },
          }
        );
      }
    }, wrapper);

    return () => ctx.revert();
  }, [reducedMotion, wrapperRef]);

  return (
    <div ref={wrapperRef} className="relative w-full bg-[#080B09]">
      {/* Sticky Full-Screen 3D Movable Flower Canvas spanning Hero -> Philosophy -> Photo Ribbon */}
      <div className="pointer-events-auto sticky top-0 z-0 h-screen w-full overflow-hidden">
        {webglSupported ? (
          <ScrollBotanicalStage
            scrollProgressRef={scrollProgressRef}
            isInView={isInView}
            reducedMotion={reducedMotion}
            dpr={quality.dpr}
            detail={quality.geometryDetail}
            particleMultiplier={quality.particleMultiplier}
          />
        ) : (
          <WebGLFallback
            title="FLORA"
            subtitle="Scroll-choreographed botanical bloom"
            accentColor="#D6C6A9"
          />
        )}

        {/* Atmospheric Obsidian Vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 48%, transparent 18%, rgba(8,11,9,0.52) 68%, rgba(8,11,9,0.9) 100%)",
          }}
        />
      </div>

      {/* Foreground Content Flow scrolling smoothly over the movable 3D flower */}
      <div className="relative z-10 -mt-[100vh]">
        {/* SECTION 01 — THE AWAKENING */}
        <section
          id="home"
          aria-label="Section 01 — The Awakening"
          className="pointer-events-none flex min-h-screen w-full flex-col justify-between pt-24 pb-10"
        >
          <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-6 sm:px-10 lg:px-14">
            <span className="label-micro text-[var(--text-secondary)]">
              01 / The Awakening
            </span>
            <span className="label-micro hidden text-[var(--text-secondary)] sm:inline">
              Floriography · Nature&apos;s Essence
            </span>
          </div>

          <div className="mx-auto my-auto flex w-full max-w-[1400px] flex-col items-center px-6 text-center sm:px-10">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease: EASE_CINEMATIC }}
              className="label-micro mb-5 text-xs font-bold text-[#8B1E2D] drop-shadow-[0_1px_8px_rgba(139,30,45,0.38)] sm:text-sm"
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
              className="pointer-events-auto mt-10"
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

          <div className="mx-auto flex w-full max-w-[1400px] items-end justify-between px-6 sm:px-10 lg:px-14">
            <span aria-hidden="true" />

            <button
              type="button"
              onClick={() => scrollTo("#philosophy")}
              aria-label="Scroll to The Philosophy section"
              className="pointer-events-auto mx-auto flex flex-col items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:mx-0"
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

        {/* SECTION 02 — THE PHILOSOPHY (Transparent backdrop so movable 3D flower shines through!) */}
        <PhilosophySection transparent />

        {/* HORIZONTAL REAL PHOTOGRAPHY RIBBON (Vensa-inspired panoramic strip over 3D space) */}
        <section
          aria-label="Botanical Photography Panorama"
          className="relative overflow-hidden py-20 sm:py-28"
        >
          <div className="mx-auto mb-8 flex max-w-[1400px] items-center justify-between px-6 sm:px-10 lg:px-14">
            <span className="label-micro text-[var(--accent-gold)]">
              Living Plates · Macro Archive
            </span>
            <span className="label-micro hidden text-[var(--text-secondary)] sm:inline">
              Real Photography &amp; 3D Form
            </span>
          </div>

          <div
            ref={ribbonTrackRef}
            className="flex gap-4 px-6 sm:gap-6 sm:px-10"
          >
            {FLOWERS.map((flower) => (
              <a
                key={flower.id}
                href="#language"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#language");
                }}
                className="group relative h-[280px] w-[220px] shrink-0 border border-[#D4AE5E]/55 bg-[#080B09] p-2 shadow-[0_18px_50px_rgba(8,11,9,0.48)] transition-all duration-700 hover:-translate-y-1 hover:border-[#D4AE5E]/90 sm:h-[360px] sm:w-[290px]"
              >
                <div className="relative h-full w-full overflow-hidden border border-[#D4AE5E]/35">
                  <Image
                    src={flower.photoPath}
                    alt={`${flower.name} macro photograph`}
                    fill
                    sizes="300px"
                    className="object-cover brightness-90 transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(8,11,9,0.88) 0%, transparent 55%)",
                    }}
                  />
                  <div className="absolute right-4 bottom-4 left-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-end gap-3">
                    <div className="min-w-0 text-left">
                      <span className="label-micro block text-[9px] text-[var(--accent-gold)]">
                        {flower.numeral}
                      </span>
                      <span className="font-editorial text-2xl text-[#D6C6A9]">
                        {flower.name}
                      </span>
                    </div>
                    <span className="text-right text-[10px] leading-relaxed tracking-[0.18em] text-[#A8B49A] uppercase">
                      {flower.essence}
                    </span>
                  </div>
                </div>
                <span className="pointer-events-none absolute top-1 left-1 h-3 w-3 border-t border-l border-[#D4AE5E]" />
                <span className="pointer-events-none absolute top-1 right-1 h-3 w-3 border-t border-r border-[#D4AE5E]" />
                <span className="pointer-events-none absolute bottom-1 left-1 h-3 w-3 border-b border-l border-[#D4AE5E]" />
                <span className="pointer-events-none absolute right-1 bottom-1 h-3 w-3 border-r border-b border-[#D4AE5E]" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
