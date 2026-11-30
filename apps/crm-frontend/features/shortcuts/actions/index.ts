"use server";

import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import { DEFAULT_KEYBOARD_SHORTCUTS } from "../constants";
import type { KeyboardShortcutItem } from "../types";

export async function fetchKeyboardShortcutsAction(): Promise<
  ServerActionResult<KeyboardShortcutItem[]>
> {
  try {
    const res = await apiClient.graphql<{ shortcuts: KeyboardShortcutItem[] }>(
      `query Shortcuts {
        shortcuts { id actionCode label category keyCombination description isEnabled }
      }`,
      undefined,
      { silent: true }
    );
    if (res.success && res.data?.shortcuts && res.data.shortcuts.length > 0) {
      return { success: true, data: res.data.shortcuts };
    }
    return { success: true, data: DEFAULT_KEYBOARD_SHORTCUTS };
  } catch (error) {
    return handleServerError(error, "Failed to load keyboard shortcuts");
  }
}

export async function updateKeyboardShortcutAction(
  id: string,
  updates: { keyCombination?: string; isEnabled?: boolean }
): Promise<ServerActionResult<KeyboardShortcutItem>> {
  try {
    const res = await apiClient.graphql<{ updateShortcut: KeyboardShortcutItem }>(
      `mutation UpdateShortcut($id: String!, $input: UpdateShortcutInput!) {
        updateShortcut(id: $id, input: $input) {
          id actionCode label category keyCombination description isEnabled
        }
      }`,
      { id, input: updates },
      { silent: true }
    );
    if (res.success && res.data?.updateShortcut) {
      return { success: true, data: res.data.updateShortcut };
    }
    return {
      success: false,
      error: !res.success ? res.error : "Failed to update shortcut",
    };
  } catch (error) {
    return handleServerError(error, "Failed to update shortcut");
  }
}

export async function resetKeyboardShortcutsAction(): Promise<
  ServerActionResult<KeyboardShortcutItem[]>
> {
  try {
    const res = await apiClient.graphql<{ resetShortcuts: KeyboardShortcutItem[] }>(
      `mutation ResetShortcuts {
        resetShortcuts { id actionCode label category keyCombination description isEnabled }
      }`,
      undefined,
      { silent: true }
    );
    if (res.success && res.data?.resetShortcuts) {
      return { success: true, data: res.data.resetShortcuts };
    }
    return { success: true, data: DEFAULT_KEYBOARD_SHORTCUTS };
  } catch (error) {
    return handleServerError(error, "Failed to reset keyboard shortcuts");
  }
}

