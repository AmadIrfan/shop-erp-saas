"use client";

import * as React from "react";
import { SearchInput } from "@/components/ui/search-input";
import { DASHBOARD_LABELS } from "../constants";

export interface DashboardSearchBarProps {
  value: string;
  onChange: (val: string) => void;
  filteredCount: number;
  totalCount: number;
}

export function DashboardSearchBar({
  value,
  onChange,
  filteredCount,
  totalCount,
}: DashboardSearchBarProps) {
  return (
    <div className="w-full max-w-md">
      <SearchInput
        id="dashboard-quick-search"
        value={value}
        onChange={onChange}
        placeholder={DASHBOARD_LABELS.SEARCH_PLACEHOLDER}
        shortcut="Ctrl+K"
        countBadge={{ filtered: filteredCount, total: totalCount }}
        className="h-8 bg-card text-xs"
        inputClassName="h-8 text-xs"
      />
    </div>
  );
}
