"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Cuboid } from "lucide-react";
import { SEASONS } from "@/data/seasons";
import { FLOWERS } from "@/data/flowers";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";
import { useFloraTheme } from "@/components/ui/ThemeProvider";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { ensureGsapRegistered } from "@/animations/scrollAnimations";
import { EASE_CINEMATIC } from "@/animations/transitions";

const FlowerScene = dynamic(
  () => import("@/scenes/FlowerScene").then((m) => m.FlowerScene),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[var(--bg-primary)]" />,
  }
);

export const SeasonsSection: React.FC = () => {
  const { ref: sectionRef, isInView } = useInView<HTMLElement>({
    rootMargin: "150px 0px",
  });
  const [activeIdx, setActiveIdx] = useState(0);
  const [seasonStageMode, setSeasonStageMode] = useState<"3d" | "photo">("3d");
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollProgressRef = useRef(0);

  const reducedMotion = useReducedMotion();
  const { supported: webglSupported } = useWebGLSupport();
  const quality = useAdaptiveQuality();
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
          start: "top bottom",
          end: "bottom top",
          scrub: 0.75,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, sectionRef]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    chapterRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveIdx(idx);
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const currentSeason = SEASONS[activeIdx];
  const matchedFlower = FLOWERS.find((f) => f.species === currentSeason.species);
  const activeBg = isNocturnal
    ? currentSeason.nocturnalBg
    : currentSeason.environmentBg;

  const jumpToChapter = (idx: number) => {
    setActiveIdx(idx);
    const target = chapterRefs.current[idx];
    if (target) {
      target.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
      });
    }
  };

  return (
    <section
      id="seasons"
      ref={sectionRef}
      aria-label="Section 05 — The Seasons"
      className="relative border-t border-[var(--border-subtle)] transition-colors duration-1000"
      style={{ backgroundColor: activeBg }}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
        style={{
          background: `radial-gradient(circle at 72% 45%, ${currentSeason.glowColor}24 0%, transparent 60%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 py-28 sm:px-10 sm:py-36 lg:px-14">
        {/* Header */}
        <div className="mb-16 flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 lg:flex-row lg:items-end">
          <div>
            <span className="label-micro block text-[var(--text-secondary)]">
              05 / The Seasons
            </span>
            <h2 className="font-editorial mt-4 text-4xl font-light text-[var(--heading-color)] sm:text-5xl lg:text-6xl">
              Four Chapters of Becoming
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Select season chapter"
          >
            {SEASONS.map((season, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={season.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => jumpToChapter(idx)}
                  className={`rounded-full border px-4 py-2 text-[11px] tracking-[0.2em] uppercase transition-all ${
                    active
                      ? "border-[var(--btn-solid-bg)] bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                      : "border-[var(--border-subtle)] bg-[var(--surface-elevated)]/65 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {season.number}. {season.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky 3D / Real Photo Chapter Stage + Scrolling Storytelling Chapters */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-24 lg:col-span-6 lg:space-y-40 lg:py-10">
            {SEASONS.map((season, idx) => {
              const isCurrent = idx === activeIdx;
              const chapterFlower = FLOWERS.find(
                (f) => f.species === season.species
              );
              return (
                <div
                  key={season.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  onClick={() => setActiveIdx(idx)}
                  className={`cursor-pointer border-l-2 pl-6 transition-all duration-700 sm:pl-8 ${
                    isCurrent
                      ? "border-[var(--accent-burgundy)] opacity-100"
                      : "border-[var(--border-subtle)] opacity-55 hover:opacity-85"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="label-micro text-[var(--accent-burgundy)]">
                      Chapter {season.number}
                    </span>
                    <span className="h-px w-8 bg-[#C6A66B]" />
                    <span className="label-micro text-[10px] text-[var(--text-secondary)]">
                      {season.atmosphereLabel}
                    </span>
                  </div>

                  <h3 className="font-editorial mt-4 text-4xl font-light tracking-wide text-[var(--heading-color)] sm:text-5xl">
                    {season.number}. {season.title}
                  </h3>
                  <p className="font-editorial mt-1 text-xl italic text-[var(--accent-wild-rose)] sm:text-2xl">
                    {season.subtitle}
                  </p>

                  <blockquote className="font-editorial mt-7 space-y-1.5 text-xl leading-relaxed text-[var(--text-primary)] sm:text-2xl">
                    {season.poetry.map((line, lineIdx) => (
                      <p key={lineIdx}>{line}</p>
                    ))}
                  </blockquote>

                  <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                    {season.reflection}
                  </p>

                  {chapterFlower && (
                    <div className="relative mt-6 h-32 w-52 overflow-hidden rounded-xs border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1 shadow-xs">
                      <div className="relative h-full w-full overflow-hidden">
                        <Image
                          src={chapterFlower.photoPath}
                          alt={`${chapterFlower.name} real photograph`}
                          fill
                          sizes="208px"
                          className="object-cover"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <div className="sticky top-28 overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm">
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/88 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setSeasonStageMode("3d")}
                  aria-pressed={seasonStageMode === "3d"}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] tracking-[0.18em] uppercase transition-colors ${
                    seasonStageMode === "3d"
                      ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Cuboid className="h-3 w-3" aria-hidden="true" />
                  3D Model
                </button>
                <button
                  type="button"
                  onClick={() => setSeasonStageMode("photo")}
                  aria-pressed={seasonStageMode === "photo"}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] tracking-[0.18em] uppercase transition-colors ${
                    seasonStageMode === "photo"
                      ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Camera className="h-3 w-3" aria-hidden="true" />
                  Real Photo
                </button>
              </div>

              <div className="relative h-[380px] w-full sm:h-[500px]">
                {seasonStageMode === "photo" && matchedFlower ? (
                  <div className="relative h-full w-full overflow-hidden bg-[var(--surface-stage)]">
                    <Image
                      key={matchedFlower.photoPath}
                      src={matchedFlower.photoPath}
                      alt={`${matchedFlower.name} real photograph`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="object-cover"
                    />
                  </div>
                ) : webglSupported ? (
                  <FlowerScene
                    species={currentSeason.species}
                    palette={matchedFlower?.palette}
                    modelPath={matchedFlower?.modelPath}
                    bloomProgress={0.62 + activeIdx * 0.14}
                    scrollProgressRef={scrollProgressRef}
                    interactive={false}
                    isInView={isInView}
                    reducedMotion={reducedMotion}
                    dpr={quality.dpr}
                    detail={quality.geometryDetail}
                    particleMultiplier={quality.particleMultiplier}
                    scale={1.15}
                    backgroundHex="#080B09"
                    isNocturnal={isNocturnal}
                  />
                ) : (
                  <WebGLFallback
                    title={currentSeason.title}
                    subtitle={currentSeason.subtitle}
                    accentColor={currentSeason.accentColor}
                    photoPath={matchedFlower?.photoPath}
                  />
                )}

                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                  style={{
                    background:
                      "linear-gradient(to top, var(--surface-card) 5%, transparent 100%)",
                  }}
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSeason.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                  className="flex items-center justify-between border-t border-[#795C46]/25 px-6 py-5 sm:px-8"
                >
                  <div>
                    <span className="label-micro block text-[10px] text-[var(--card-text)]/80">
                      Seasonal Emblem
                    </span>
                    <span className="font-editorial text-2xl text-[var(--card-heading)]">
                      {currentSeason.flowerName}
                    </span>
                  </div>
                  <span className="label-micro text-[var(--accent-wild-rose)]">
                    {currentSeason.number} / 04
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
