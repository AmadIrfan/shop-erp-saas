import React from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TableSkeleton } from "@/components/ui/table-skeleton";

export function PosTerminalSkeleton() {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2 bg-card border border-border rounded-md px-3 py-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-16 rounded-md" />
          <Skeleton className="h-5 w-44 rounded-sm" />
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-md" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <Card className="lg:col-span-7 p-3 bg-card border-border rounded-md space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-md" />
            ))}
          </div>
        </Card>
        <Card className="lg:col-span-5 p-3 bg-card border-border rounded-md space-y-3">
          <Skeleton className="h-8 w-full rounded-md" />
          <TableSkeleton rows={4} cols={3} />
          <div className="space-y-1.5 pt-2 border-t border-border">
            <Skeleton className="h-4 w-full rounded-sm" />
            <Skeleton className="h-6 w-full rounded-sm" />
          </div>
        </Card>
      </div>
    </div>
  );
}

export function DirectoryTableSkeleton({ showKpis = false }: { showKpis?: boolean }) {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2 bg-card border border-border rounded-md px-3 py-2.5">
        <div className="flex items-center gap-2.5">
          <Skeleton className="h-7 w-16 rounded-md" />
          <Skeleton className="h-5 w-48 rounded-sm" />
        </div>
        <Skeleton className="h-8 w-32 rounded-md" />
      </div>
      {showKpis && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="p-3 bg-card border-border rounded-md space-y-1.5">
              <Skeleton className="h-3 w-24 rounded-sm" />
              <Skeleton className="h-6 w-20 rounded-sm" />
            </Card>
          ))}
        </div>
      )}
      <Card className="p-3 bg-card border-border rounded-md space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-8 w-72 rounded-md" />
          <Skeleton className="h-8 w-36 rounded-md" />
        </div>
        <TableSkeleton rows={6} cols={5} />
      </Card>
    </div>
  );
}

export function DetailWorkspaceSkeleton() {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2 bg-card border border-border rounded-md px-3.5 py-2.5">
        <Skeleton className="h-7 w-48 rounded-md" />
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 rounded-md" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        <div className="lg:col-span-4 space-y-2.5">
          <Card className="p-3.5 bg-card border-border rounded-md space-y-3">
            <Skeleton className="h-12 w-full rounded-md" />
            <Skeleton className="h-24 w-full rounded-md" />
          </Card>
          <div className="grid grid-cols-2 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-md" />
            ))}
          </div>
        </div>
        <Card className="lg:col-span-8 p-3.5 bg-card border-border rounded-md space-y-3">
          <Skeleton className="h-8 w-full rounded-md" />
          <TableSkeleton rows={6} cols={5} />
        </Card>
      </div>
    </div>
  );
}

export function SettingsFormSkeleton() {
  return (
    <Card className="p-4 bg-card border-border rounded-md space-y-4">
      <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
        <Skeleton className="h-5 w-48 rounded-sm" />
        <Skeleton className="h-8 w-28 rounded-md" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3 w-24 rounded-sm" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        ))}
      </div>
    </Card>
  );
}
