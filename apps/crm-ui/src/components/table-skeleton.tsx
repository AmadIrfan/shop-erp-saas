import * as React from "react";
import { Skeleton } from "./skeleton";

export interface TableSkeletonProps {
  rows?: number;
  cols?: number;
  className?: string;
}

export function TableSkeleton({
  rows = 6,
  cols = 6,
  className,
}: TableSkeletonProps) {
  const rowList = Array.from({ length: rows });
  const colList = Array.from({ length: cols });

  return (
    <>
      {rowList.map((_, rIdx) => (
        <tr
          key={rIdx}
          className="border-b border-border/40 hover:bg-muted/10 transition-colors"
        >
          {colList.map((_, cIdx) => (
            <td key={cIdx} className="px-3 py-2">
              <Skeleton
                className={
                  className ||
                  (cIdx === 0
                    ? "h-4 w-6"
                    : cIdx === 1
                    ? "h-4 w-32"
                    : "h-4 w-20")
                }
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

