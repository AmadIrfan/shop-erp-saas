import React from "react";
import { Card } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";

export default function SettingsTemplatesLoading() {
  return (
    <Card className="p-4 bg-card border-border rounded-md">
      <TableSkeleton rows={5} cols={6} />
    </Card>
  );
}
