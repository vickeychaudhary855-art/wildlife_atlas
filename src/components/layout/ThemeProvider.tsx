"use client";

import { useEffect } from "react";

/** Keep the forest-night palette in place even when an old browser preference says light. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.style.colorScheme = "dark";
    localStorage.removeItem("wildlife-atlas-theme");
  }, []);

  return children;
}

