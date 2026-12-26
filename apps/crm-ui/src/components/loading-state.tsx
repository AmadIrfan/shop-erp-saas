import * as React from "react";
import { DynamicIcon } from "./app-icon";
import { cn } from "../lib/utils";

export interface LoadingStateProps extends React.HTMLAttributes<HTMLDivElement> {
  message?: string;
  size?: "sm" | "md" | "lg";
  icon?: string;
  className?: string;
}

const SIZE_VARIANTS = {
  sm: {
    container: "py-6 gap-2 text-xs",
    iconSize: 18,
  },
  md: {
    container: "py-12 gap-2.5 text-xs",
    iconSize: 22,
  },
  lg: {
    container: "py-20 gap-3 text-sm",
    iconSize: 28,
  },
};

export function LoadingState({
  message = "Loading data...",
  size = "md",
  icon = "progress_activity",
  className,
  ...props
}: LoadingStateProps) {
  const variant = SIZE_VARIANTS[size] || SIZE_VARIANTS.md;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center text-muted-foreground",
        variant.container,
        className
      )}
      {...props}
    >
      <div className="animate-spin text-primary flex items-center justify-center">
        <DynamicIcon name={icon} size={variant.iconSize} />
      </div>
      {message && <span className="font-medium">{message}</span>}
    </div>
  );
}

