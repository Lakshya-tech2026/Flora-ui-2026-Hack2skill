"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, Cuboid, Eye, EyeOff, X } from "lucide-react";
import type { FlowerData } from "@/types/flora";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";
import { useFloraTheme } from "@/components/ui/ThemeProvider";
import {
  modalBackdropVariant,
  modalPanelVariant,
} from "@/animations/transitions";

const FlowerScene = dynamic(
  () => import("@/scenes/FlowerScene").then((m) => m.FlowerScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[var(--surface-stage)]">
        <span className="label-micro text-[var(--text-secondary)]">Cultivating bloom...</span>
      </div>
    ),
  }
);

interface FlowerDetailModalProps {
  flower: FlowerData | null;
  onClose: () => void;
  onSelectFlower: (flower: FlowerData) => void;
  allFlowers: FlowerData[];
}

export const FlowerDetailModal: React.FC<FlowerDetailModalProps> = ({
  flower,
  onClose,
  onSelectFlower,
  allFlowers,
}) => {
  const [revealedForId, setRevealedForId] = useState<string | null>(null);
  const [stageMode, setStageMode] = useState<"3d" | "photo">("3d");
  const reducedMotion = useReducedMotion();
  const { supported: webglSupported } = useWebGLSupport();
  const quality = useAdaptiveQuality();
  const { isNocturnal } = useFloraTheme();
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  const meaningRevealed = Boolean(flower && revealedForId === flower.id);

  useEffect(() => {
    if (!flower) return;
    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [flower, onClose]);

  if (!flower) return null;

  const currentIdx = allFlowers.findIndex((f) => f.id === flower.id);
  const prevFlower =
    allFlowers[(currentIdx - 1 + allFlowers.length) % allFlowers.length];
  const nextFlower = allFlowers[(currentIdx + 1) % allFlowers.length];

  return (
    <AnimatePresence>
      <motion.div
        key="flower-modal-backdrop"
        variants={modalBackdropVariant}
        initial="hidden"
        animate="visible"
        exit="exit"
        className="fixed inset-0 z-[80] flex items-center justify-center p-2 backdrop-blur-xl sm:p-5"
        style={{ backgroundColor: "var(--overlay-scrim)" }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="flower-modal-title"
        onClick={onClose}
      >
        <motion.div
          key={flower.id}
          variants={modalPanelVariant}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
          className="relative max-h-[96vh] w-full max-w-[1500px] overscroll-contain overflow-y-auto rounded-[2px] border border-[var(--border-strong)] bg-[#080B09] shadow-[0_30px_100px_rgba(0,0,0,0.72)] lg:h-[82vh] lg:overflow-hidden"
        >
          {/* Close Button */}
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close flower story"
            className="absolute top-5 right-5 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[rgba(8,11,9,0.82)] text-[var(--text-primary)] backdrop-blur-xl transition-all hover:rotate-90 hover:border-[var(--accent-gold)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          {/* Left 3D Model & Real Photograph Stage */}
          <div className="relative h-[440px] border-b border-[var(--border-subtle)] bg-[var(--surface-stage)] sm:h-[520px] lg:h-full lg:border-b-0">
            <div className="absolute top-4 left-4 z-20 flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)]/88 p-1 backdrop-blur-md">
              <button
                type="button"
                onClick={() => setStageMode("3d")}
                aria-pressed={stageMode === "3d"}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  stageMode === "3d"
                    ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Cuboid className="h-3 w-3" aria-hidden="true" />
                3D Model
              </button>
              <button
                type="button"
                onClick={() => setStageMode("photo")}
                aria-pressed={stageMode === "photo"}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  stageMode === "photo"
                    ? "bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Camera className="h-3 w-3" aria-hidden="true" />
                Real Photo
              </button>
            </div>

            <motion.div
              key={`${flower.id}-stage-title`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute top-20 left-6 z-10 sm:left-8"
            >
              <span className="label-micro block text-[var(--accent-gold)]">
                Specimen {flower.numeral}
              </span>
              <h3
                id="flower-modal-title"
                className="font-editorial mt-2 text-4xl font-light text-[var(--heading-color)] sm:text-6xl"
              >
                {flower.name}
              </h3>
            </motion.div>

            {stageMode === "photo" || !webglSupported ? (
              <div className="relative h-full w-full overflow-hidden bg-[var(--surface-stage)]">
                <Image
                  src={flower.photoPath}
                  alt={`${flower.name} (${flower.botanicalName}) real photograph`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: isNocturnal
                      ? "linear-gradient(to top, #0B100D 0%, transparent 32%)"
                      : "linear-gradient(to top, rgba(242,236,224,0.88) 0%, transparent 28%)",
                  }}
                />
              </div>
            ) : (
              <FlowerScene
                species={flower.species}
                palette={flower.palette}
                modelPath={flower.modelPath}
                bloomProgress={meaningRevealed ? 1.1 : 0.96}
                interactive
                isInView
                reducedMotion={reducedMotion}
                dpr={quality.dpr}
                detail={quality.geometryDetail}
                particleMultiplier={quality.particleMultiplier}
                scale={1.18}
                backgroundHex="#080B09"
                isNocturnal={isNocturnal}
              />
            )}

            <div className="pointer-events-none absolute bottom-4 left-5 right-5 flex items-center justify-between">
              {stageMode === "photo" && (
                <span className="label-micro text-[10px] text-[var(--text-secondary)]">
                  {flower.photoAttribution}
                </span>
              )}
            </div>

            {stageMode === "3d" && (
              <motion.div
                key={`${flower.id}-floating-note`}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="botanical-float pointer-events-none absolute bottom-14 left-6 max-w-[300px] border-l border-[var(--accent-gold)]/70 bg-[rgba(8,11,9,0.66)] px-4 py-3 backdrop-blur-md sm:left-8"
              >
                <span className="label-micro block text-[9px] text-[var(--accent-gold)]">
                  {flower.essence}
                </span>
                <p className="font-editorial mt-1 text-lg italic leading-snug text-[var(--text-primary)]">
                  &ldquo;{flower.shortInterpretation}&rdquo;
                </p>
              </motion.div>
            )}
          </div>

          {/* Floating orbital specimen details */}
          <motion.aside
            key={`${flower.id}-orbital-details`}
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-5 bottom-20 z-20 hidden w-[min(34vw,420px)] border-l border-[var(--accent-gold)]/55 bg-[rgba(8,11,9,0.72)] px-5 py-5 backdrop-blur-md sm:block"
          >
            <span className="label-micro block text-[9px] text-[var(--accent-gold)]">
              {flower.essence}
            </span>
            <p className="font-editorial mt-2 text-xl italic leading-relaxed text-[var(--text-primary)]">
              &ldquo;{flower.shortInterpretation}&rdquo;
            </p>

            <div className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-primary)]/82">
              {flower.poeticStory.slice(0, 2).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setRevealedForId((prev) =>
                  prev === flower.id ? null : flower.id
                )
              }
              aria-expanded={meaningRevealed}
              className="mt-4 inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-[var(--text-secondary)] uppercase transition-colors hover:text-[var(--accent-gold)]"
            >
              {meaningRevealed ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {meaningRevealed ? "Fold secret" : "Reveal meaning"}
            </button>

            <AnimatePresence initial={false}>
              {meaningRevealed && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: "auto", marginTop: 14 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.45 }}
                  className="overflow-hidden border-l border-[var(--accent-burgundy)] pl-3"
                >
                  <p className="text-xs leading-relaxed text-[var(--text-primary)]">
                    {flower.hiddenMeaning}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>

          <div className="pointer-events-auto absolute bottom-5 left-6 right-6 z-30 hidden items-center justify-between sm:flex">
            <button
              type="button"
              onClick={() => onSelectFlower(prevFlower)}
              className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-[var(--text-secondary)] uppercase transition-colors hover:text-[var(--accent-gold)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              {prevFlower.name}
            </button>
            <button
              type="button"
              onClick={() => onSelectFlower(nextFlower)}
              className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] text-[var(--text-secondary)] uppercase transition-colors hover:text-[var(--accent-gold)]"
            >
              {nextFlower.name}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
