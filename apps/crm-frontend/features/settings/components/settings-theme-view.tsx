"use client";

import React from "react";
import { useTheme } from "@/components/ui/theme-provider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { GoogleIcon } from "@/components/ui/google-icon";
import {
  APPEARANCE_COLOR_PRESETS,
  APPEARANCE_FONT_SIZE_OPTIONS,
  useAppearance,
} from "@/components/appearance-provider";

const THEME_OPTIONS = [
  { value: "light" as const, label: "Light Mode", description: "Crisp daylight enterprise theme", icon: "light_mode" },
  { value: "dark" as const, label: "Dark Mode", description: "Low-glare dark workspace", icon: "dark_mode" },
  { value: "system" as const, label: "System Default", description: "Match OS appearance", icon: "contrast" },
];

export function SettingsThemeView() {
  const { theme, setTheme } = useTheme();
  const { accentColor, fontSize, setAccentColor, setFontSize, resetAppearance } = useAppearance();

  return (
    <div className="space-y-3">
      <Card className="p-4 bg-card border-border rounded-md space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="palette" className="text-primary text-base" />
            Theme &amp; Appearance
          </span>
          <Button type="button" variant="outline" size="sm" onClick={resetAppearance}>
            <GoogleIcon name="restart_alt" className="text-sm" />
            <span>Reset Defaults</span>
          </Button>
        </div>

        <OptionButtonGroup
          label="Application Color Theme"
          description="Applies immediately across POS, Customers, Orders, and Settings."
          value={theme || "system"}
          options={THEME_OPTIONS}
          columns={3}
          onChange={(v) => setTheme(v)}
        />

        <div className="space-y-2 pt-2 border-t border-border/60">
          <p className="text-xs font-semibold text-foreground">Custom App Accent Color</p>
          <p className="text-[11px] text-muted-foreground">Choose a preset or pick any custom brand color.</p>
          <div className="flex flex-wrap items-center gap-2">
            {APPEARANCE_COLOR_PRESETS.map((preset) => (
              <Button
                key={preset.value}
                type="button"
                size="sm"
                variant={accentColor.toLowerCase() === preset.value ? "default" : "outline"}
                onClick={() => setAccentColor(preset.value)}
              >
                <span className="h-3 w-3 rounded-sm border border-border shrink-0" style={{ backgroundColor: preset.value }} />
                <span>{preset.label}</span>
              </Button>
            ))}
            <label className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-border bg-muted/20 text-xs cursor-pointer">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-5 w-6 bg-transparent border-0 cursor-pointer p-0"
              />
              <span className="font-mono">{accentColor.toUpperCase()}</span>
            </label>
          </div>
        </div>

        <div className="pt-2 border-t border-border/60">
          <OptionButtonGroup
            label="Application Font Size"
            description="Scales all text, tables, inputs, and buttons dynamically."
            value={String(fontSize)}
            options={APPEARANCE_FONT_SIZE_OPTIONS}
            columns={3}
            onChange={(v) => setFontSize(Number(v))}
          />
        </div>
      </Card>

      <Card className="p-4 bg-card border-border rounded-md space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Live Appearance Preview</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm">Primary Action</Button>
          <Button type="button" variant="outline" size="sm">Secondary Button</Button>
          <Badge variant="secondary">Font: {fontSize}px</Badge>
          <Badge variant="outline" className="font-mono">{accentColor.toUpperCase()}</Badge>
          <Input readOnly value="Sample input text" className="h-8 w-44 text-xs" />
        </div>
      </Card>
    </div>
  );
}
