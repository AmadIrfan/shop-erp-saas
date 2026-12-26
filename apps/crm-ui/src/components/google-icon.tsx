import * as React from "react";
import { AppIcon, type IconName } from "./app-icon";

export type { IconName };

export interface GoogleIconProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "size"> {
  name: IconName;
  filled?: boolean;
  size?: number | string;
}

/**
 * Universal Icon Component powered by Tabler Icons.
 * Retains GoogleIcon interface for seamless backward compatibility.
 */
export function GoogleIcon({ name, size, className }: GoogleIconProps) {
  return <AppIcon name={name} size={size} className={className} />;
}
