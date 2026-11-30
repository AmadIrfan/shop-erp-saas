"use client";

import { useEffect, useCallback } from "react";
import { useShortcutsContext } from "../context/shortcuts-context";

export interface UseEntityShortcutsOptions {
  onNew?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onRefresh?: () => void;
  onSave?: () => void;
  disabled?: boolean;
}

function matchesCombo(e: KeyboardEvent, comboStr: string): boolean {
  if (!comboStr) return false;
  const parts = comboStr.split("+").map((p) => p.trim().toLowerCase());
  const needsAlt = parts.includes("alt");
  const needsCtrl = parts.includes("ctrl") || parts.includes("meta");
  const needsShift = parts.includes("shift");

  if (Boolean(e.altKey) !== needsAlt) return false;
  if (Boolean(e.ctrlKey || e.metaKey) !== needsCtrl) return false;
  if (Boolean(e.shiftKey) !== needsShift) return false;

  const keyName = parts.find((p) => !["alt", "ctrl", "meta", "shift"].includes(p));
  if (!keyName) return false;

  const evKey = e.key.toLowerCase();
  const evCode = e.code.toLowerCase();

  if (keyName === "enter" && (evKey === "enter" || evCode === "enter")) return true;
  if (keyName === "escape" && (evKey === "escape" || evCode === "escape")) return true;
  if (keyName === "delete" && (evKey === "delete" || evCode === "delete")) return true;

  return evKey === keyName || evCode === `key${keyName}` || evCode === keyName;
}

export function useEntityShortcuts({
  onNew,
  onEdit,
  onDelete,
  onRefresh,
  onSave,
  disabled = false,
}: UseEntityShortcutsOptions) {
  const { getShortcutKey } = useShortcutsContext();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (disabled) return;

      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      // Only allow shortcuts with Alt or Ctrl modifiers when user is actively inside an input
      const hasModifier = e.altKey || e.ctrlKey || e.metaKey;
      if (isInput && !hasModifier) return;

      const newKey = getShortcutKey("CREATE_ITEM");
      const editKey = getShortcutKey("EDIT_ITEM");
      const deleteKey = getShortcutKey("DELETE_ITEM");
      const refreshKey = getShortcutKey("REFRESH_DATA");
      const saveKey = getShortcutKey("SAVE_FORM");

      if (onNew && matchesCombo(e, newKey)) {
        e.preventDefault();
        onNew();
      } else if (onEdit && matchesCombo(e, editKey)) {
        e.preventDefault();
        onEdit();
      } else if (onDelete && matchesCombo(e, deleteKey)) {
        e.preventDefault();
        onDelete();
      } else if (onRefresh && matchesCombo(e, refreshKey)) {
        e.preventDefault();
        onRefresh();
      } else if (onSave && matchesCombo(e, saveKey)) {
        e.preventDefault();
        onSave();
      }
    },
    [disabled, getShortcutKey, onNew, onEdit, onDelete, onRefresh, onSave]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

