"use client";

import React, { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { UNSPOKEN_POEMS } from "@/data/poems";
import { FLOWERS } from "@/data/flowers";
import { EASE_CINEMATIC } from "@/animations/transitions";

export const PoetrySection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});

  const activePoem = UNSPOKEN_POEMS[activeIndex];
  const matchedFlower = FLOWERS.find((f) => f.species === activePoem.species);
  const isRevealed = Boolean(revealedMap[activePoem.id]);

  const toggleWhisper = () => {
    setRevealedMap((prev) => ({
      ...prev,
      [activePoem.id]: !prev[activePoem.id],
    }));
  };

  return (
    <section
      id="unspoken"
      aria-label="Section 06 — The Unspoken"
      className="relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--surface-elevated)] py-32 transition-colors duration-700 sm:py-44"
    >
      {/* Abstract Botanical Line Art Watermark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <svg
          viewBox="0 0 400 400"
          className="botanical-orbit h-[520px] w-[520px] opacity-[0.11] sm:h-[680px] sm:w-[680px]"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="200" cy="200" r="165" stroke="#A8B59B" strokeWidth="0.9" />
          <circle
            cx="200"
            cy="200"
            r="112"
            stroke="#C98E91"
            strokeWidth="0.9"
            strokeDasharray="3 6"
          />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
            (deg) => (
              <path
                key={deg}
                d="M200 200 C180 130, 186 72, 200 32 C214 72, 220 130, 200 200 Z"
                stroke="currentColor"
                strokeWidth="0.7"
                transform={`rotate(${deg} 200 200)`}
              />
            )
          )}
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center sm:px-10">
        <span className="label-micro text-[var(--text-secondary)]">
          06 / The Unspoken
        </span>

        <h2 className="font-editorial mt-5 text-3xl font-light tracking-wide text-[var(--heading-color)] sm:text-4xl">
          Verses Left Between Petals
        </h2>

        {/* Poem Selector */}
        <div
          className="mt-10 flex items-center justify-center gap-4"
          role="tablist"
          aria-label="Select poetic verse"
        >
          {UNSPOKEN_POEMS.map((poem, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={poem.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full border px-4 py-1.5 text-xs tracking-[0.22em] uppercase transition-all ${
                  active
                    ? "border-[var(--btn-solid-bg)] bg-[var(--btn-solid-bg)] text-[var(--btn-solid-text)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-primary)]/70 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                }`}
              >
                {poem.numeral}
              </button>
            );
          })}
        </div>

        {/* Minimalist Staged Verse */}
        <div className="mt-16 min-h-[260px] sm:mt-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePoem.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.65, ease: EASE_CINEMATIC }}
            >
              {matchedFlower && (
                <div className="relative mx-auto mb-7 h-24 w-24 overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-primary)] p-1 shadow-xs">
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <Image
                      src={matchedFlower.photoPath}
                      alt={`${matchedFlower.name} real photograph`}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                </div>
              )}

              <p className="label-micro mb-8 text-[var(--accent-burgundy)]">
                Inspired by {activePoem.flowerRef}
              </p>

              <blockquote className="font-editorial space-y-2 text-[clamp(1.75rem,4vw,3.15rem)] font-light leading-[1.32] text-[var(--text-primary)]">
                {activePoem.lines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </blockquote>

              {/* Interactive Poetic Whisper */}
              <div className="mt-12 flex flex-col items-center">
                <button
                  type="button"
                  onClick={toggleWhisper}
                  aria-expanded={isRevealed}
                  className="group inline-flex items-center gap-3 border-b border-[var(--border-strong)] pb-2 text-xs tracking-[0.26em] text-[var(--text-secondary)] uppercase transition-colors hover:border-[var(--accent-burgundy)] hover:text-[var(--accent-burgundy)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-burgundy)] transition-transform group-hover:scale-150" />
                  <span>
                    {isRevealed ? "Close unspoken note" : activePoem.hiddenPrompt}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isRevealed && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
                      className="font-editorial mt-7 max-w-xl text-xl italic leading-relaxed text-[var(--accent-burgundy)]"
                    >
                      &ldquo;{activePoem.revealedWhisper}&rdquo;
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
