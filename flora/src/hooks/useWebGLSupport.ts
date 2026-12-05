"use client";

import { useEffect, useState } from "react";
import { detectWebGLSupport } from "@/lib/webgl";

export function useWebGLSupport(): {
  supported: boolean;
  checked: boolean;
} {
  const [state, setState] = useState<{ supported: boolean; checked: boolean }>({
    supported: true,
    checked: false,
  });

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setState({
        supported: detectWebGLSupport(),
        checked: true,
      });
    });
    return () => cancelAnimationFrame(id);
  }, []);

  return state;
}
