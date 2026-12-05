"use client";

import React from "react";

export const FilmGrainOverlay: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="botanical-grain pointer-events-none fixed inset-0 z-[60] opacity-[0.18]"
    />
  );
};
