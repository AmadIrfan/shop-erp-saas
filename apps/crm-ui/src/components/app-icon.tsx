import * as React from "react";
import { ICON_MAP, toIconName, type IconName } from "./icon-map";
import { cn } from "../lib/utils";

export type { IconName };

export interface AppIconProps {
  name: IconName;
  size?: number | string;
  className?: string;
  stroke?: number;
}

export function AppIcon({ name, size = 18, className, stroke = 1.75 }: AppIconProps) {
  const IconComponent = ICON_MAP[name];
  if (!IconComponent) return null;
  const numSize = typeof size === "number" ? size : parseInt(String(size), 10) || 18;

  return (
    <IconComponent
      size={numSize}
      stroke={stroke}
      className={cn("shrink-0 inline-block align-middle select-none", className)}
      aria-hidden="true"
    />
  );
}

export interface DynamicIconProps {
  name?: string | null;
  size?: number | string;
  className?: string;
  stroke?: number;
}

export function DynamicIcon({ name, size = 18, className, stroke = 1.75 }: DynamicIconProps) {
  const resolved = toIconName(name);
  if (!resolved) return null;
  return <AppIcon name={resolved} size={size} className={className} stroke={stroke} />;
}
