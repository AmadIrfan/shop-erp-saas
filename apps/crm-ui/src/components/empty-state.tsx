import * as React from "react";
import { DynamicIcon } from "./app-icon";
import { cn } from "../lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  variant?: "dashed" | "card" | "subtle" | "zero_stock";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const CONTAINER_VARIANTS = {
  dashed: "border border-dashed border-border/80 bg-card/40 rounded-md",
  card: "border border-border bg-card shadow-2xs rounded-md",
  subtle: "bg-muted/30 rounded-md",
  zero_stock: "border border-rose-500/20 bg-rose-500/5 rounded-md",
};

const SIZE_VARIANTS = {
  sm: {
    padding: "py-6 px-4 gap-2",
    iconBox: "h-9 w-9 text-base",
    title: "text-xs font-semibold",
    desc: "text-[11px] max-w-xs",
  },
  md: {
    padding: "py-10 px-6 gap-3",
    iconBox: "h-11 w-11 text-xl",
    title: "text-sm font-bold",
    desc: "text-xs max-w-sm",
  },
  lg: {
    padding: "py-16 px-8 gap-4",
    iconBox: "h-14 w-14 text-2xl",
    title: "text-base font-bold",
    desc: "text-xs max-w-md",
  },
};

export function EmptyState({
  icon = "info",
  title,
  description,
  action,
  variant = "dashed",
  size = "md",
  className,
  ...props
}: EmptyStateProps) {
  const containerStyle = CONTAINER_VARIANTS[variant] || CONTAINER_VARIANTS.dashed;
  const sizeStyle = SIZE_VARIANTS[size] || SIZE_VARIANTS.md;
  const isZeroStock = variant === "zero_stock";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        containerStyle,
        sizeStyle.padding,
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "rounded-sm flex items-center justify-center shrink-0 mb-1",
          sizeStyle.iconBox,
          isZeroStock
            ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
            : "bg-muted text-muted-foreground/80 border border-border/60"
        )}
      >
        <DynamicIcon name={icon} />
      </div>

      <div className="space-y-1">
        <h4 className={cn("text-foreground tracking-tight", sizeStyle.title, isZeroStock && "text-rose-600 dark:text-rose-400")}>
          {title}
        </h4>
        {description && (
          <p className={cn("text-muted-foreground mx-auto leading-relaxed", sizeStyle.desc)}>
            {description}
          </p>
        )}
      </div>

      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

