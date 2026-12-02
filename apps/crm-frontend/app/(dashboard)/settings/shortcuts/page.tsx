import React from "react";
import { ShortcutsPageView } from "@/features/shortcuts/components/shortcuts-page-view";

export const metadata = { title: "Keyboard Shortcuts | Settings" };

export default function SettingsShortcutsPage() {
  return <ShortcutsPageView embedded />;
}
