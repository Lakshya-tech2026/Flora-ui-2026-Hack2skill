"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type FloraThemeMode = "bright" | "nocturnal";

interface ThemeContextValue {
  mode: FloraThemeMode;
  isNocturnal: boolean;
  toggleMode: () => void;
  setMode: (mode: FloraThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "bright",
  isNocturnal: false,
  toggleMode: () => {},
  setMode: () => {},
});

export function useFloraTheme() {
  return useContext(ThemeContext);
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [mode, setModeState] = useState<FloraThemeMode>("bright");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  const setMode = useCallback((next: FloraThemeMode) => {
    setModeState(next);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => (prev === "bright" ? "nocturnal" : "bright"));
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        mode,
        isNocturnal: mode === "nocturnal",
        toggleMode,
        setMode,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
