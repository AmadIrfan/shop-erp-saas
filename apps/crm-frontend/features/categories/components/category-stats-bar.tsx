import React from "react";
import { Card } from "@/components/ui/card";
import { GoogleIcon } from "@/components/ui/google-icon";
import type { CategoryItem } from "../types";

export interface CategoryStatsBarProps {
  categories: CategoryItem[];
}

export function CategoryStatsBar({ categories }: CategoryStatsBarProps) {
  const activeCount = categories.filter((c) => c.isActive !== false).length;
  const disabledCount = categories.filter((c) => c.isActive === false).length;
  const subCount = categories.reduce(
    (acc, curr) => acc + (curr.subcategories?.length || 0),
    0
  );

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <Card className="p-3 bg-card border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Active Verticals
          </p>
          <p className="text-xl font-bold font-mono text-emerald-600 mt-0.5">{activeCount}</p>
        </div>
        <div className="h-8 w-8 rounded-sm bg-emerald-600/10 text-emerald-600 flex items-center justify-center">
          <GoogleIcon name="check_circle" className="text-base" />
        </div>
      </Card>

      <Card className="p-3 bg-card border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Subcategories
          </p>
          <p className="text-xl font-bold font-mono text-blue-500 mt-0.5">{subCount}</p>
        </div>
        <div className="h-8 w-8 rounded-sm bg-blue-500/10 text-blue-500 flex items-center justify-center">
          <GoogleIcon name="layers" className="text-base" />
        </div>
      </Card>

      <Card className="p-3 bg-card border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Disabled / Hidden
          </p>
          <p className="text-xl font-bold font-mono text-rose-500 mt-0.5">{disabledCount}</p>
        </div>
        <div className="h-8 w-8 rounded-sm bg-rose-500/10 text-rose-500 flex items-center justify-center">
          <GoogleIcon name="close" className="text-base" />
        </div>
      </Card>

      <Card className="p-3 bg-card border-border rounded-md shadow-2xs flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
            Total Catalog Verticals
          </p>
          <p className="text-xl font-bold font-mono text-foreground mt-0.5">{categories.length + subCount}</p>
        </div>
        <div className="h-8 w-8 rounded-sm bg-primary/10 text-primary flex items-center justify-center">
          <GoogleIcon name="category" className="text-base" />
        </div>
      </Card>
    </div>
  );
}
