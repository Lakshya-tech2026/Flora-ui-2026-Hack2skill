"use client";

import React from "react";
import Image from "next/image";

interface WebGLFallbackProps {
  title?: string;
  subtitle?: string;
  accentColor?: string;
  photoPath?: string;
  className?: string;
}

export const WebGLFallback: React.FC<WebGLFallbackProps> = ({
  title = "FLORA",
  subtitle = "Botanical Study",
  accentColor = "#D6C6A9",
  photoPath,
  className = "",
}) => {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#080B09] ${className}`}
      role="img"
      aria-label={`${title} — ${subtitle}`}
    >
      {photoPath ? (
        <>
          <Image
            src={photoPath}
            alt={`${title} — ${subtitle}`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, transparent 25%, rgba(8,11,9,0.78) 85%, #080B09 100%)",
            }}
          />
        </>
      ) : (
        <>
          <div
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${accentColor}26 0%, transparent 78%)`,
            }}
          />
          <svg
            viewBox="0 0 240 240"
            className="relative h-56 w-56 opacity-85"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="120"
              cy="120"
              r="92"
              stroke={accentColor}
              strokeOpacity="0.25"
              strokeWidth="0.75"
            />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M120 120 C104 82, 108 48, 120 32 C132 48, 136 82, 120 120 Z"
                stroke={accentColor}
                strokeOpacity="0.55"
                strokeWidth="1"
                fill="#A85F67"
                fillOpacity="0.12"
                transform={`rotate(${deg} 120 120)`}
              />
            ))}
            <circle cx="120" cy="120" r="8" fill="#D4AE5E" fillOpacity="0.9" />
          </svg>
        </>
      )}
    </div>
  );
};
