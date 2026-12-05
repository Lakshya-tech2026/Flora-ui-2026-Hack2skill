"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { EASE_CINEMATIC } from "@/animations/transitions";

interface CinematicLoaderProps {
  onComplete?: () => void;
}

export const CinematicLoader: React.FC<CinematicLoaderProps> = ({
  onComplete,
}) => {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      const quick = setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 180);
      return () => clearTimeout(quick);
    }

    const start = performance.now();
    const duration = 620;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, 120);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="flora-loader"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.85, ease: EASE_CINEMATIC },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[var(--bg-primary)] px-6 text-[var(--text-primary)]"
          role="status"
          aria-live="polite"
          aria-label="Entering FLORA digital garden"
        >
          <div className="relative flex flex-col items-center">
            <motion.svg
              viewBox="0 0 120 120"
              className="mb-8 h-20 w-20 text-[var(--text-secondary)]"
              fill="none"
              initial={{ scale: 0.85, opacity: 0, rotate: -12 }}
              animate={{ scale: 1, opacity: 0.9, rotate: 0 }}
              transition={{ duration: 1.0, ease: EASE_CINEMATIC }}
              aria-hidden="true"
            >
              {[0, 60, 120, 180, 240, 300].map((angle) => (
                <path
                  key={angle}
                  d="M60 60 C52 38, 55 22, 60 14 C65 22, 68 38, 60 60 Z"
                  stroke="currentColor"
                  strokeWidth="0.95"
                  strokeOpacity="0.72"
                  transform={`rotate(${angle} 60 60)`}
                />
              ))}
              <circle cx="60" cy="60" r="3.5" fill="#823E48" />
            </motion.svg>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.12 }}
              className="font-editorial text-3xl tracking-[0.28em] text-[var(--text-primary)] sm:text-4xl"
            >
              FLORA
            </motion.p>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ duration: 0.75, delay: 0.25 }}
              className="label-micro mt-3 text-[var(--text-secondary)]"
            >
              Opening the Conservatory
            </motion.p>

            <div className="mt-8 h-px w-48 overflow-hidden bg-[var(--border-subtle)]">
              <div
                className="h-full bg-[var(--accent-burgundy)] transition-[width] duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="mt-3 font-sans text-[11px] tracking-[0.2em] text-[var(--text-secondary)]">
              {progress}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
