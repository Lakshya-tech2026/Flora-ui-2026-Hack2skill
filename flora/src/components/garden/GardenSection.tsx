"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Sparkles, X } from "lucide-react";
import { FLOWERS } from "@/data/flowers";
import type { FlowerData } from "@/types/flora";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";
import { useFloraTheme } from "@/components/ui/ThemeProvider";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { EASE_CINEMATIC } from "@/animations/transitions";
import { FlowerDetailModal } from "@/components/flower-language/FlowerDetailModal";

const InteractiveGardenCanvas = dynamic(
  () =>
    import("@/scenes/InteractiveGarden").then(
      (m) => m.InteractiveGardenCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[var(--surface-garden)]">
        <span className="label-micro text-[var(--text-secondary)]">
          Opening the botanical sanctuary...
        </span>
      </div>
    ),
  }
);

export const GardenSection: React.FC = () => {
  const { ref: sectionRef, isInView } = useInView<HTMLElement>({
    rootMargin: "150px 0px",
  });
  const [selectedFlower, setSelectedFlower] = useState<FlowerData | null>(null);
  const [hoveredFlower, setHoveredFlower] = useState<FlowerData | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [cameraYawOffset, setCameraYawOffset] = useState(0);
  const [detailFlower, setDetailFlower] = useState<FlowerData | null>(null);

  const reducedMotion = useReducedMotion();
  const { supported: webglSupported } = useWebGLSupport();
  const quality = useAdaptiveQuality();
  const { isNocturnal } = useFloraTheme();

  const handleSelectFlower = (flower: FlowerData) => {
    setSelectedFlower(flower);
    setDetailFlower(flower);
    setDiscoveredIds((prev) =>
      prev.includes(flower.id) ? prev : [...prev, flower.id]
    );
  };

  return (
    <section
      id="garden"
      ref={sectionRef}
      aria-label="Section 04 — The Garden"
      className="relative min-h-[92vh] w-full overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--surface-garden)] transition-colors duration-700"
    >
      {/* Full-Bleed 3D Interactive Botanical Sanctuary */}
      <div className="relative h-[88vh] min-h-[640px] w-full sm:h-[94vh]">
        {webglSupported ? (
          <InteractiveGardenCanvas
            selectedId={selectedFlower?.id ?? null}
            onSelectFlower={handleSelectFlower}
            onHoverFlower={setHoveredFlower}
            isInView={isInView}
            reducedMotion={reducedMotion}
            dpr={quality.dpr}
            detail={quality.geometryDetail}
            particleMultiplier={quality.particleMultiplier}
            cameraYawOffset={cameraYawOffset}
            isNocturnal={isNocturnal}
          />
        ) : (
          <WebGLFallback
            title="The Conservatory Garden"
            subtitle="Interactive 3D Botanical Space"
            accentColor={isNocturnal ? "#823E48" : "#344B3A"}
          />
        )}

        {/* Top soft Obsidian atmospheric gradient */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-44"
          style={{
            background:
              "linear-gradient(to bottom, rgba(8,11,9,0.92) 0%, transparent 100%)",
          }}
        />
        {/* Bottom soft Obsidian atmospheric gradient */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-52"
          style={{
            background:
              "linear-gradient(to top, rgba(8,11,9,0.96) 18%, transparent 100%)",
          }}
        />

        {/* Top Overlay Header */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 z-10 mx-auto flex max-w-[1400px] flex-col justify-between gap-4 px-6 pt-12 sm:flex-row sm:items-end sm:px-10 lg:px-14">
          <div>
            <span className="label-micro block text-[var(--text-secondary)]">
              04 / The Garden
            </span>
            <h2 className="font-editorial mt-3 text-3xl font-light text-[var(--heading-color)] sm:text-5xl">
              Walk Among Living Blooms
            </h2>
          </div>

          <div className="pointer-events-auto flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)]/95 px-4 py-2 backdrop-blur-md">
              <Sparkles
                className="h-3.5 w-3.5 text-[var(--accent-wild-rose)]"
                aria-hidden="true"
              />
              <span className="label-micro text-[10px] text-[var(--card-heading)]">
                {discoveredIds.length} / {FLOWERS.length} Secrets Found
              </span>
            </div>

            <div className="hidden items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-card)]/95 p-1 backdrop-blur-md sm:flex">
              <button
                type="button"
                onClick={() => setCameraYawOffset((v) => Math.max(-2.2, v - 0.9))}
                aria-label="Pan garden camera left"
                className="rounded-full px-3 py-1.5 text-[10px] tracking-[0.2em] text-[var(--card-heading)] uppercase transition-colors hover:text-[var(--accent-wild-rose)]"
              >
                Left
              </button>
              <Compass
                className="h-3.5 w-3.5 text-[var(--accent-wild-rose)]"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => setCameraYawOffset((v) => Math.min(2.2, v + 0.9))}
                aria-label="Pan garden camera right"
                className="rounded-full px-3 py-1.5 text-[10px] tracking-[0.2em] text-[var(--card-heading)] uppercase transition-colors hover:text-[var(--accent-wild-rose)]"
              >
                Right
              </button>
            </div>
          </div>
        </div>

        {/* Live Hover Whisper Pill */}
        <AnimatePresence>
          {hoveredFlower && !selectedFlower && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
              className="pointer-events-none absolute top-32 left-1/2 z-10 -translate-x-1/2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)]/95 px-5 py-2 text-center shadow-sm backdrop-blur-md"
            >
              <span className="font-editorial text-lg text-[var(--card-heading)]">
                {hoveredFlower.name}
              </span>
              <span className="mx-2 text-[var(--accent-wild-rose)]">·</span>
              <span className="text-xs tracking-[0.18em] text-[var(--card-text)] uppercase">
                {hoveredFlower.essence}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Discovered Flower Hidden Message Overlay */}
        <AnimatePresence>
          {selectedFlower && (
            <motion.aside
              key={selectedFlower.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
              aria-label={`Hidden message of ${selectedFlower.name}`}
              className="absolute right-4 bottom-24 left-4 z-20 rounded-sm border border-[var(--border-strong)] bg-[var(--surface-card)]/96 p-6 shadow-xl backdrop-blur-xl sm:right-10 sm:left-auto sm:w-[410px] sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xs border border-[var(--border-subtle)]">
                    <Image
                      src={selectedFlower.photoPath}
                      alt={`${selectedFlower.name} real photograph`}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <span className="label-micro text-[var(--accent-wild-rose)]">
                      Discovered · {selectedFlower.numeral}
                    </span>
                    <h3 className="font-editorial mt-1 text-3xl font-light text-[var(--card-heading)]">
                      {selectedFlower.name}
                    </h3>
                    <p className="text-xs tracking-[0.2em] text-[var(--card-text)]/80 uppercase">
                      {selectedFlower.essence}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFlower(null)}
                  aria-label="Dismiss flower message"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#795C46]/30 text-[var(--card-heading)] transition-colors hover:border-[var(--card-heading)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-5 border-l-2 border-[var(--accent-burgundy)] pl-4">
                <p className="text-sm leading-relaxed text-[var(--card-text)]">
                  {selectedFlower.hiddenMeaning}
                </p>
                <p className="font-editorial mt-3 text-base italic text-[var(--card-heading)]">
                  &ldquo;{selectedFlower.whisper}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDetailFlower(selectedFlower)}
                className="mt-5 inline-flex items-center rounded-full border border-[var(--btn-solid-bg)] bg-[var(--btn-solid-bg)] px-5 py-2.5 text-[10px] tracking-[0.22em] text-[var(--btn-solid-text)] uppercase transition-colors hover:bg-[var(--btn-solid-hover)]"
              >
                Open full flower story
              </button>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Bottom Accessible Botanical Navigation Strip */}
        <div className="absolute right-0 bottom-5 left-0 z-10 mx-auto max-w-[1400px] px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="label-micro text-[10px] text-[var(--text-secondary)]">
              Click any bloom in the garden or select below
            </span>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Explore blooms in the garden"
            >
              {FLOWERS.map((flower) => {
                const isSelected = selectedFlower?.id === flower.id;
                const isFound = discoveredIds.includes(flower.id);
                return (
                  <button
                    key={flower.id}
                    type="button"
                    onClick={() => handleSelectFlower(flower)}
                    aria-pressed={isSelected}
                    className={`rounded-full border px-3.5 py-1.5 text-[11px] tracking-[0.16em] uppercase transition-all ${
                      isSelected
                        ? "border-[var(--btn-solid-bg)] bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                        : isFound
                        ? "border-[var(--accent-burgundy)]/65 bg-[var(--surface-elevated)]/90 text-[var(--accent-burgundy)] hover:border-[var(--border-strong)]"
                        : "border-[var(--border-subtle)] bg-[var(--surface-elevated)]/82 text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    {flower.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <FlowerDetailModal
        flower={detailFlower}
        onClose={() => {
          setDetailFlower(null);
          setSelectedFlower(null);
        }}
        onSelectFlower={(flower) => {
          setDetailFlower(flower);
          setSelectedFlower(flower);
          setDiscoveredIds((prev) =>
            prev.includes(flower.id) ? prev : [...prev, flower.id]
          );
        }}
        allFlowers={FLOWERS}
      />
    </section>
  );
};
