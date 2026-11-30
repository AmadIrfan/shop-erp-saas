import React from "react";
import { ShortcutsPageView } from "@/features/shortcuts/components/shortcuts-page-view";

export const metadata = {
  title: "Keyboard Shortcuts | Store POS",
  description: "Customize application, navigation, tab, and POS keyboard shortcuts stored in PostgreSQL.",
};

export default function ShortcutsPage() {
  return <ShortcutsPageView />;
}
