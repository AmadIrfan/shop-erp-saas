import * as React from "react";
import { IconBox } from "@tabler/icons-react";
import { ICON_MAP } from "./icon-map";
import { cn } from "../lib/utils";

export interface AppIconProps {
  name: string;
  size?: number | string;
  className?: string;
  stroke?: number;
}

export function AppIcon({ name, size = 18, className, stroke = 1.75 }: AppIconProps) {
  const IconComponent = ICON_MAP[name] || IconBox;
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
