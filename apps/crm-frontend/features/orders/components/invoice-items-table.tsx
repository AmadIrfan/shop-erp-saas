"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import type { PosOrderRecord } from "@/features/pos/types";

type OrderItemRow = PosOrderRecord["items"][number];

export interface InvoiceItemsTableProps {
  items: OrderItemRow[];
  currencySymbol: string;
  showCollectionStatus?: boolean;
}

export function InvoiceItemsTable({ items, currencySymbol, showCollectionStatus = true }: InvoiceItemsTableProps) {
  const columns: Array<DataTableColumn<OrderItemRow>> = [
    { key: "idx", header: "#", render: (_, idx) => <span className="font-mono text-muted-foreground">{idx + 1}</span> },
    { key: "productName", header: "Product", render: (item) => <span className="font-semibold text-foreground">{item.productName}</span> },
    { key: "unit", header: "Unit", render: (item) => <span className="font-mono text-muted-foreground">{item.unitSymbol} ({item.unitType})</span> },
    { key: "qty", header: "Qty", align: "right", render: (item) => <span className="font-mono">{Number(item.quantity)}</span> },
    { key: "rate", header: "Rate", align: "right", render: (item) => <span className="font-mono">{currencySymbol} {Number(item.unitPrice).toFixed(2)}</span> },
    { key: "total", header: "Line Total", align: "right", render: (item) => {
      const baseTotal = Number(item.quantity) * Number(item.unitPrice || 0);
      return <span className="font-mono font-semibold">{currencySymbol} {(baseTotal > 0 ? baseTotal : Number(item.lineTotal)).toFixed(2)}</span>;
    } },
  ];

  if (showCollectionStatus) {
    columns.push({
      key: "collection",
      header: "Collection",
      align: "right",
      render: (item) => <Badge variant={item.isCollected ? "secondary" : "outline"} className="text-[10px]">{item.isCollected ? "Collected" : "Pending"}</Badge>,
    });
  }

  return (
    <div className="border border-border rounded-md overflow-hidden">
      <DataTable columns={columns} data={items} keyExtractor={(item, idx) => item.id || `${item.productId}-${idx}`} />
    </div>
  );
}
