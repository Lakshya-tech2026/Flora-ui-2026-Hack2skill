"use client";

import React from "react";
import dynamic from "next/dynamic";
import { ArrowUp } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { useAdaptiveQuality } from "@/hooks/useAdaptiveQuality";
import { useSmoothScroll } from "@/components/ui/SmoothScrollProvider";
import { useFloraTheme } from "@/components/ui/ThemeProvider";
import { WebGLFallback } from "@/components/ui/WebGLFallback";

const ClosingBloomCanvas = dynamic(
  () => import("@/scenes/ClosingBloom").then((m) => m.ClosingBloomCanvas),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[var(--footer-bg)]" />,
  }
);

export const ClosingSection: React.FC = () => {
  const { ref: sectionRef, isInView } = useInView<HTMLElement>({
    rootMargin: "150px 0px",
  });
  const reducedMotion = useReducedMotion();
  const { supported: webglSupported } = useWebGLSupport();
  const quality = useAdaptiveQuality();
  const { scrollTo } = useSmoothScroll();
  const { isNocturnal } = useFloraTheme();

  return (
    <footer
      id="closing"
      ref={sectionRef}
      aria-label="Section 07 — The Last Bloom"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden border-t border-[#D4AE5E]/25 bg-[var(--footer-bg)] pt-20 pb-12 text-[var(--footer-text)] transition-colors duration-700"
    >
      {/* 3D Releasing Petals Canvas */}
      <div className="absolute inset-0 z-0">
        {webglSupported ? (
          <ClosingBloomCanvas
            isInView={isInView}
            reducedMotion={reducedMotion}
            dpr={quality.dpr}
            detail={quality.geometryDetail}
            particleMultiplier={quality.particleMultiplier}
            isNocturnal={isNocturnal}
          />
        ) : (
          <WebGLFallback
            title="The Last Bloom"
            subtitle="Petals dissolving into stillness"
            accentColor="#D4AE5E"
          />
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: isNocturnal
              ? "radial-gradient(circle at 50% 45%, transparent 15%, rgba(8,11,9,0.68) 68%, rgba(8,11,9,0.96) 100%)"
              : "radial-gradient(circle at 50% 45%, transparent 18%, rgba(38,61,48,0.62) 68%, rgba(38,61,48,0.95) 100%)",
          }}
        />
      </div>

      {/* Top Section Tag */}
      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 sm:px-10 lg:px-14">
        <span className="label-micro text-[#D4AE5E]">
          07 / The Last Bloom
        </span>
      </div>

      {/* Final Poetic Statement */}
      <div className="relative z-10 mx-auto my-auto max-w-4xl px-6 text-center sm:px-10">
        <blockquote className="font-editorial text-[clamp(1.85rem,4.4vw,3.75rem)] font-light italic leading-[1.24] text-[#D6C6A9]">
          &ldquo;Perhaps flowers were never meant to last forever. Perhaps they
          were meant to teach us how beautiful a moment can be.&rdquo;
        </blockquote>

        <div className="mt-14 flex flex-col items-center gap-6">
          <span className="h-10 w-px bg-gradient-to-b from-[#D4AE5E] to-transparent" />
          <p className="font-editorial text-4xl tracking-[0.3em] text-[#D6C6A9] sm:text-5xl">
            FLORA
          </p>
          <p className="label-micro text-[#A8B49A]">
            The Language of Flowers
          </p>
        </div>
      </div>

      {/* Bottom Identity & Return Trigger */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-6 border-t border-[#D6C6A9]/20 px-6 pt-8 sm:flex-row sm:px-10 lg:px-14">
        <p className="text-xs tracking-[0.18em] text-[#D6C6A9]">
          Every bloom has a story. Every petal holds a secret.
        </p>

        <button
          type="button"
          onClick={() => scrollTo("#home")}
          aria-label="Return to the beginning"
          className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AE5E]/45 bg-[#596B45] px-5 py-2.5 text-[11px] tracking-[0.22em] text-[#D6C6A9] uppercase transition-colors hover:border-[#D4AE5E] hover:bg-[#A85F67]"
        >
          <span>Return to Awakening</span>
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </footer>
  );
};
