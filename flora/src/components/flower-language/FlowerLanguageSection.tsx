"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { motion } from "framer-motion";
import { ArrowUpRight, Camera, Cuboid, Sparkles } from "lucide-react";
import { FLOWERS } from "@/data/flowers";
import type { FlowerData } from "@/types/flora";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";
import { useFloraTheme } from "@/components/ui/ThemeProvider";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { ensureGsapRegistered } from "@/animations/scrollAnimations";
import { FlowerDetailModal } from "./FlowerDetailModal";

const FlowerScene = dynamic(
  () => import("@/scenes/FlowerScene").then((m) => m.FlowerScene),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[var(--surface-stage)]" />,
  }
);

export const FlowerLanguageSection: React.FC = () => {
  const { ref: sectionRef, isInView } = useInView<HTMLElement>({
    rootMargin: "150px 0px",
  });
  const [activeFlower, setActiveFlower] = useState<FlowerData>(FLOWERS[0]);
  const [selectedModalFlower, setSelectedModalFlower] =
    useState<FlowerData | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [previewMode, setPreviewMode] = useState<"3d" | "photo">("3d");
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollProgressRef = useRef(0);
  const rowRefs = useRef<(HTMLElement | null)[]>([]);
  const headerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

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
          start: "top top",
          end: "bottom bottom",
          scrub: 0.75,
        },
      });

      if (headerRef.current) {
        gsap.fromTo(
          headerRef.current,
          { y: 30, opacity: 0.72 },
          {
            y: -18,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "top 15%",
              scrub: 0.8,
            },
          }
        );
      }

      if (stageRef.current) {
        gsap.fromTo(
          stageRef.current,
          { y: 70, scale: 0.94, opacity: 0.55 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 82%",
              end: "top 25%",
              scrub: 0.9,
            },
          }
        );
      }

      gsap.fromTo(
        rowRefs.current.filter(Boolean),
        { x: -28, opacity: 0.35 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 72%",
            end: "top 20%",
            scrub: 0.75,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [reducedMotion, sectionRef]);

  // Automatically spotlight each flower as you scroll down through the list
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    rowRefs.current.forEach((row, idx) => {
      if (!row) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveFlower(FLOWERS[idx]);
            }
          });
        },
        { rootMargin: "-42% 0px -48% 0px" }
      );
      obs.observe(row);
      observers.push(obs);
    });
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const scheduleActiveFlower = (flower: FlowerData) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setActiveFlower(flower);
    }, 65);
  };

  const toggleMeaningInline = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="language"
      ref={sectionRef}
      aria-label="Section 03 — The Language"
      className="relative border-t border-[var(--border-subtle)] bg-[var(--bg-primary)] py-28 transition-colors duration-700 sm:py-36"
    >
      <div className="mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
        {/* Header */}
        <div
          ref={headerRef}
          className="mb-14 flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <span className="label-micro block text-[var(--text-secondary)]">
              03 / The Language
            </span>
            <h2 className="font-editorial mt-4 text-4xl font-light text-[var(--heading-color)] sm:text-5xl lg:text-6xl">
              Seven Botanical Confessions
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-primary)]/85">
            Every bloom pairs real macro photography with an interactive 3D
            study. Select any flower to open its full poetic story.
          </p>
        </div>

        {/* Editorial Split Stage: Index with Real Photos + Live 3D/Photo Stage */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Interactive Flower Index */}
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] lg:col-span-7">
            {FLOWERS.map((flower, idx) => {
              const isActive = activeFlower.id === flower.id;
              const isInlineRevealed = Boolean(revealedIds[flower.id]);

              return (
                <article
                  key={flower.id}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => scheduleActiveFlower(flower)}
                  className={`group relative py-6 transition-colors duration-300 sm:py-7 ${
                    isActive
                      ? "bg-[#263D30]/35"
                      : "hover:bg-[#263D30]/20"
                  }`}
                >
                  <div className="flex flex-col gap-5 px-3 sm:flex-row sm:items-start sm:justify-between sm:px-5">
                    <div className="flex flex-1 items-start gap-4 sm:gap-5">
                      {/* Real Flower Macro Portrait (Warm Sand Card Frame) */}
                      <button
                        type="button"
                        onClick={() => setSelectedModalFlower(flower)}
                        aria-label={`Inspect ${flower.name} story and photograph`}
                        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xs border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1 shadow-xs sm:h-28 sm:w-22"
                      >
                        <div className="relative h-full w-full overflow-hidden">
                          <Image
                            src={flower.photoPath}
                            alt={`${flower.name} real photograph`}
                            fill
                            sizes="96px"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </div>
                      </button>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-baseline gap-3">
                          <span className="label-micro text-[var(--accent-wild-rose)]">
                            {flower.numeral}
                          </span>
                          <button
                            type="button"
                            onFocus={() => setActiveFlower(flower)}
                            onClick={() => setSelectedModalFlower(flower)}
                            className="text-left focus:outline-none"
                          >
                            <h3 className="font-editorial text-3xl font-light text-[var(--heading-color)] transition-colors group-hover:text-[var(--accent-wild-rose)] sm:text-4xl">
                              {flower.name}
                            </h3>
                          </button>
                          <span className="hidden text-xs italic text-[var(--text-secondary)] sm:inline">
                            {flower.botanicalName}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs tracking-[0.2em] text-[var(--text-secondary)] uppercase">
                          {flower.essence}
                        </p>

                        <p className="font-editorial mt-2 text-lg italic text-[var(--text-primary)]/85">
                          &ldquo;{flower.shortInterpretation}&rdquo;
                        </p>

                        {isInlineRevealed && (
                          <motion.p
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-3 border-l-2 border-[var(--accent-wild-rose)] pl-3 text-xs leading-relaxed text-[var(--text-primary)] sm:text-sm"
                          >
                            {flower.hiddenMeaning}
                          </motion.p>
                        )}
                      </div>
                    </div>

                    {/* Interactive Actions */}
                    <div className="flex shrink-0 items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={(e) => toggleMeaningInline(flower.id, e)}
                        aria-expanded={isInlineRevealed}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[#0C130F] px-3.5 py-2 text-[11px] tracking-[0.18em] text-[var(--text-primary)] uppercase transition-colors hover:border-[var(--accent-wild-rose)]"
                      >
                        <Sparkles className="h-3 w-3 text-[var(--accent-gold)]" aria-hidden="true" />
                        {isInlineRevealed ? "Hide" : "Secret"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedModalFlower(flower)}
                        aria-label={`Open full story for ${flower.name}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--btn-solid-bg)] bg-[var(--btn-solid-bg)] px-4 py-2 text-[11px] tracking-[0.2em] text-[var(--btn-solid-text)] uppercase transition-all hover:border-[var(--btn-solid-hover)] hover:bg-[var(--btn-solid-hover)]"
                      >
                        <span>Story</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Sticky Live 3D Model & Real Photo Card (Warm Sand #D6C6A9) */}
          <div className="lg:col-span-5">
            <div
              ref={stageRef}
              className="sticky top-28 overflow-hidden rounded-sm border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-sm"
            >
              {/* Stage Mode Switcher */}
              <div className="absolute top-4 right-4 z-20 flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/88 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setPreviewMode("3d")}
                  aria-pressed={previewMode === "3d"}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] tracking-[0.18em] uppercase transition-colors ${
                    previewMode === "3d"
                      ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Cuboid className="h-3 w-3" aria-hidden="true" />
                  3D Model
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("photo")}
                  aria-pressed={previewMode === "photo"}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] tracking-[0.18em] uppercase transition-colors ${
                    previewMode === "photo"
                      ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Camera className="h-3 w-3" aria-hidden="true" />
                  Real Photo
                </button>
              </div>

              <div className="relative h-[380px] w-full sm:h-[460px]">
                {previewMode === "photo" || !webglSupported ? (
                  <div className="relative h-full w-full overflow-hidden bg-[var(--surface-stage)]">
                    <Image
                      key={activeFlower.photoPath}
                      src={activeFlower.photoPath}
                      alt={`${activeFlower.name} (${activeFlower.botanicalName}) real photograph`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background: isNocturnal
                          ? "linear-gradient(to top, #0E1612 0%, transparent 32%)"
                          : "linear-gradient(to top, rgba(255,252,246,0.85) 0%, transparent 28%)",
                      }}
                    />
                    <span className="label-micro absolute bottom-4 left-5 z-10 text-[9px] text-[var(--text-primary)]">
                      {activeFlower.photoAttribution}
                    </span>
                  </div>
                ) : webglSupported ? (
                  <FlowerScene
                    species={activeFlower.species}
                    palette={activeFlower.palette}
                    modelPath={activeFlower.modelPath}
                    bloomProgress={1}
                    scrollProgressRef={scrollProgressRef}
                    interactive={false}
                    isInView={isInView && !selectedModalFlower}
                    reducedMotion={reducedMotion}
                    dpr={quality.dpr}
                    detail={quality.geometryDetail}
                    particleMultiplier={quality.particleMultiplier}
                    scale={1.12}
                    backgroundHex="#080B09"
                    isNocturnal={isNocturnal}
                  />
                ) : (
                  <WebGLFallback
                    title={activeFlower.name}
                    subtitle={activeFlower.essence}
                    accentColor={activeFlower.palette.glow}
                    photoPath={activeFlower.photoPath}
                  />
                )}

                {previewMode === "3d" && (
                  <button
                    type="button"
                    onClick={() => setPreviewMode("photo")}
                    aria-label={`View real photograph of ${activeFlower.name}`}
                    className="group absolute bottom-4 left-4 z-20 flex items-center gap-2.5 rounded-sm border border-[var(--border-strong)] bg-[var(--surface-elevated)]/90 p-1.5 pr-3 backdrop-blur-md transition-colors hover:border-[var(--accent-burgundy)]"
                  >
                    <div className="relative h-10 w-10 overflow-hidden rounded-xs">
                      <Image
                        src={activeFlower.photoPath}
                        alt={activeFlower.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <span className="label-micro text-[9px] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                      Real Photo
                    </span>
                  </button>
                )}

                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                  style={{
                    background:
                      "linear-gradient(to top, var(--surface-card) 5%, transparent 100%)",
                  }}
                />
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="label-micro text-[var(--accent-wild-rose)]">
                    Active Specimen · {activeFlower.numeral}
                  </span>
                  <span className="font-editorial text-sm italic text-[var(--card-text)]/80">
                    {activeFlower.botanicalName}
                  </span>
                </div>

                <h4 className="font-editorial mt-2 text-3xl font-light text-[var(--card-heading)]">
                  {activeFlower.name}
                </h4>

                <p className="mt-2 text-sm leading-relaxed text-[var(--card-text)]">
                  {activeFlower.hiddenMeaning}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedModalFlower(activeFlower)}
                  className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-full border border-[var(--btn-solid-bg)] bg-[var(--btn-solid-bg)] px-6 py-3.5 text-xs tracking-[0.25em] text-[var(--btn-solid-text)] uppercase transition-all hover:bg-[var(--btn-solid-hover)]"
                >
                  <span>Enter {activeFlower.name} Story</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Immersive Flower Story Modal */}
      <FlowerDetailModal
        flower={selectedModalFlower}
        onClose={() => setSelectedModalFlower(null)}
        onSelectFlower={(f) => setSelectedModalFlower(f)}
        allFlowers={FLOWERS}
      />
    </section>
  );
};
