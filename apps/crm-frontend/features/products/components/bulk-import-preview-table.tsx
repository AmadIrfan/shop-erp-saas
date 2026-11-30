"use client";

import React from "react";
import type { BulkImportRowPayload } from "../types";

export interface BulkImportPreviewTableProps {
  rows: BulkImportRowPayload[];
}

export function BulkImportPreviewTable({ rows }: BulkImportPreviewTableProps) {
  if (rows.length === 0) return null;

  return (
    <div className="border border-border rounded-md overflow-x-auto max-h-60">
      <table className="w-full text-xs text-left">
        <thead className="bg-muted/60 border-b border-border text-[11px] text-muted-foreground">
          <tr>
            <th className="p-2">SKU</th>
            <th className="p-2">Name</th>
            <th className="p-2">Category</th>
            <th className="p-2">Unit</th>
            <th className="p-2 text-right">Price</th>
            <th className="p-2 text-right">Stock</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/60">
          {rows.slice(0, 50).map((r, i) => (
            <tr key={`${r.sku}-${i}`} className="hover:bg-muted/20">
              <td className="p-2 font-mono">{r.sku}</td>
              <td className="p-2 font-medium">{r.name}</td>
              <td className="p-2 text-muted-foreground">
                {r.category || "—"}
                {r.subcategory ? ` / ${r.subcategory}` : ""}
              </td>
              <td className="p-2 font-mono">{r.primaryUnit || "PCS"}</td>
              <td className="p-2 text-right font-mono">Rs {r.price}</td>
              <td className="p-2 text-right font-mono">{r.openingStock ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
