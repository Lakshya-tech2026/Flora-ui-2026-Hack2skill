"use client";

import { useEffect, useState } from "react";

export interface QualityProfile {
  isMobile: boolean;
  dpr: [number, number];
  particleMultiplier: number;
  geometryDetail: "high" | "medium";
}

export function useAdaptiveQuality(): QualityProfile {
  const [profile, setProfile] = useState<QualityProfile>({
    isMobile: false,
    dpr: [1, 1.75],
    particleMultiplier: 1,
    geometryDetail: "high",
  });

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      const isMobile = width < 768;
      const isTablet = width >= 768 && width < 1024;
      const deviceDpr = window.devicePixelRatio || 1;

      setProfile({
        isMobile,
        dpr: isMobile
          ? [1, Math.min(1.25, deviceDpr)]
          : isTablet
          ? [1, Math.min(1.35, deviceDpr)]
          : [1, Math.min(1.5, deviceDpr)],
        particleMultiplier: isMobile ? 0.42 : isTablet ? 0.68 : 1,
        geometryDetail: isMobile ? "medium" : "high",
      });
    };

    const raf = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", update);
    };
  }, []);

  return profile;
}
