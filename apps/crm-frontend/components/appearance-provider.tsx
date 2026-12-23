"use client";

import React from "react";

export const ACCENT_STORAGE_KEY = "shop_crm_accent";
export const FONT_SIZE_STORAGE_KEY = "shop_crm_font_size";
export const DEFAULT_ACCENT_COLOR = "#4f46e5";
export const DEFAULT_FONT_SIZE = 14;

export const APPEARANCE_COLOR_PRESETS = [
  { label: "Indigo (Default)", value: "#4f46e5" },
  { label: "Royal Blue", value: "#2563eb" },
  { label: "Emerald", value: "#059669" },
  { label: "Teal", value: "#0d9488" },
  { label: "Rose", value: "#e11d48" },
  { label: "Amber", value: "#d97706" },
];

export const APPEARANCE_FONT_SIZE_OPTIONS = [
  { value: "13", label: "Compact (13px)" },
  { value: "14", label: "Default (14px)" },
  { value: "15", label: "Medium (15px)" },
  { value: "16", label: "Large (16px)" },
  { value: "18", label: "Extra Large (18px)" },
];

export function applyAppearanceToDom(accentColor: string, fontSize: number): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (/^#[0-9a-fA-F]{6}$/.test(accentColor)) {
    root.style.setProperty("--primary", accentColor);
    root.style.setProperty("--ring", accentColor);
  }
  const clamped = Math.min(20, Math.max(12, Number(fontSize) || DEFAULT_FONT_SIZE));
  root.style.fontSize = `${clamped}px`;
}

export function useAppearance() {
  const [state, setState] = React.useState<{ accentColor: string; fontSize: number }>(() => {
    if (typeof window === "undefined") return { accentColor: DEFAULT_ACCENT_COLOR, fontSize: DEFAULT_FONT_SIZE };
    const savedAccent = localStorage.getItem(ACCENT_STORAGE_KEY) || DEFAULT_ACCENT_COLOR;
    const savedFont = Number(localStorage.getItem(FONT_SIZE_STORAGE_KEY)) || DEFAULT_FONT_SIZE;
    return { accentColor: savedAccent, fontSize: savedFont };
  });

  React.useEffect(() => {
    applyAppearanceToDom(state.accentColor, state.fontSize);
  }, [state.accentColor, state.fontSize]);

  React.useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === ACCENT_STORAGE_KEY || e.key === FONT_SIZE_STORAGE_KEY) {
        const nextAccent = localStorage.getItem(ACCENT_STORAGE_KEY) || DEFAULT_ACCENT_COLOR;
        const nextFont = Number(localStorage.getItem(FONT_SIZE_STORAGE_KEY)) || DEFAULT_FONT_SIZE;
        setState({ accentColor: nextAccent, fontSize: nextFont });
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setAccentColor = (hex: string) => {
    localStorage.setItem(ACCENT_STORAGE_KEY, hex);
    setState((p) => ({ ...p, accentColor: hex }));
  };

  const setFontSize = (size: number) => {
    localStorage.setItem(FONT_SIZE_STORAGE_KEY, String(size));
    setState((p) => ({ ...p, fontSize: size }));
  };

  const resetAppearance = () => {
    localStorage.removeItem(ACCENT_STORAGE_KEY);
    localStorage.removeItem(FONT_SIZE_STORAGE_KEY);
    setState({ accentColor: DEFAULT_ACCENT_COLOR, fontSize: DEFAULT_FONT_SIZE });
  };

  return { accentColor: state.accentColor, fontSize: state.fontSize, setAccentColor, setFontSize, resetAppearance };
}

export function AppearanceSync() {
  useAppearance();
  return null;
}
