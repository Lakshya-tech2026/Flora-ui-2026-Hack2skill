"use client";

import React from "react";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { CinematicLoader } from "@/components/ui/CinematicLoader";
import { FilmGrainOverlay } from "@/components/ui/FilmGrainOverlay";
import { Navbar } from "@/components/navigation/Navbar";
import { AwakeningStoryWrapper } from "@/components/story/AwakeningStoryWrapper";
import { FlowerLanguageSection } from "@/components/flower-language/FlowerLanguageSection";
import { GardenSection } from "@/components/garden/GardenSection";
import { SeasonsSection } from "@/components/seasons/SeasonsSection";
import { PoetrySection } from "@/components/poetry/PoetrySection";
import { ClosingSection } from "@/components/closing/ClosingSection";

export default function HomePage() {
  return (
    <ThemeProvider>
      <SmoothScrollProvider>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-full focus:bg-[var(--btn-solid-bg)] focus:px-5 focus:py-2.5 focus:text-xs focus:tracking-[0.2em] focus:text-[var(--btn-solid-text)] focus:uppercase"
        >
          Skip to content
        </a>

        <CinematicLoader />
        <FilmGrainOverlay />
        <Navbar />

        <main id="main-content" className="relative w-full overflow-x-clip">
          <AwakeningStoryWrapper />
          <FlowerLanguageSection />
          <GardenSection />
          <SeasonsSection />
          <PoetrySection />
        </main>

        <ClosingSection />
      </SmoothScrollProvider>
    </ThemeProvider>
  );
}
