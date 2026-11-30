import * as React from "react";
import { AppIcon } from "./app-icon";

export interface GoogleIconProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "size"> {
  name: string;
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
