"use client";

import { useEffect } from "react";

export interface ProductFormHotkeyListenerProps {
  isOpen: boolean;
  saveKey: string;
  onTriggerSave: (keepOpen: boolean) => void;
}

export function ProductFormHotkeyListener({
  isOpen,
  saveKey,
  onTriggerSave,
}: ProductFormHotkeyListenerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const parts = (saveKey || "Ctrl+Enter").split("+").map((p) => p.trim().toLowerCase());
    const targetKey = parts[parts.length - 1];
    const needCtrl = parts.includes("ctrl");
    const needAlt = parts.includes("alt");

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) !== needCtrl || e.altKey !== needAlt) return;
      if (e.key.toLowerCase() === targetKey) {
        e.preventDefault();
        e.stopPropagation();
        onTriggerSave(e.shiftKey);
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isOpen, saveKey, onTriggerSave]);

  return null;
}
