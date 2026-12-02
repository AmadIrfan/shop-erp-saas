"use client";

import React from "react";
import { useTheme } from "@/components/ui/theme-provider";
import { Card } from "@/components/ui/card";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";

const THEME_OPTIONS = [
  { value: "light" as const, label: "Light Mode", description: "Crisp daylight enterprise theme", icon: "light_mode" },
  { value: "dark" as const, label: "Dark Mode", description: "Low-glare dark workspace", icon: "dark_mode" },
  { value: "system" as const, label: "System Default", description: "Match OS appearance", icon: "contrast" },
];

export function SettingsThemeView() {
  const { theme, setTheme } = useTheme();

  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="flex items-center gap-1.5 border-b border-border/60 pb-2.5">
        <GoogleIcon name="palette" className="text-primary text-base" />
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Theme &amp; Appearance</span>
      </div>

      <OptionButtonGroup
        label="Application Color Theme"
        description="Applies immediately across POS, Customers, Orders, and Settings."
        value={theme || "system"}
        options={THEME_OPTIONS}
        columns={3}
        onChange={(v) => setTheme(v)}
      />
    </Card>
  );
}
