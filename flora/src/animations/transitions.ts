import type { Variants } from "framer-motion";

export const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.95,
      delay,
      ease: EASE_CINEMATIC,
    },
  }),
};

export const modalBackdropVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.45, ease: EASE_CINEMATIC },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.35, ease: EASE_CINEMATIC },
  },
};

export const modalPanelVariant: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 18 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_CINEMATIC },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 12,
    transition: { duration: 0.35, ease: EASE_CINEMATIC },
  },
};
