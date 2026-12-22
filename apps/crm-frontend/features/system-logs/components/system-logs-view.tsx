"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppSearchBar } from "@/components/ui/app-search-bar";
import { CustomSelect } from "@/components/ui/custom-select";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import { LOG_LEVEL_CLASS_MAP, LOG_LEVEL_OPTIONS, LOG_SOURCE_OPTIONS } from "../constants";
import { useSystemLogsHandlers } from "../handlers/use-system-logs-handlers";
import type { SystemLogEntry, SystemLogsListResponse } from "../types";

export function SystemLogsView({ initialData }: { initialData: SystemLogsListResponse }) {
  const { state, refreshLogs, handleClearOldLogs, handleOpenDetail } =
    useSystemLogsHandlers(initialData);

  const columns: Array<DataTableColumn<SystemLogEntry>> = [
    {
      key: "time",
      header: "Date & Time",
      render: (log) => (
        <span className="font-mono text-[11px] text-muted-foreground whitespace-nowrap">
          {formatLocalDateTime(log.createdAt)}
        </span>
      ),
    },
    {
      key: "level",
      header: "Level",
      render: (log) => (
        <Badge
          variant="outline"
          className={`text-[10px] font-mono ${LOG_LEVEL_CLASS_MAP[log.level] || ""}`}
        >
          {log.level}
        </Badge>
      ),
    },
    {
      key: "source",
      header: "Source",
      render: (log) => (
        <Badge variant="outline" className="text-[10px] font-mono">
          {log.source}
        </Badge>
      ),
    },
    {
      key: "action",
      header: "Action / Route",
      render: (log) => (
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold truncate max-w-[200px]">{log.action}</p>
          {log.routePath && (
            <p className="font-mono text-[10px] text-muted-foreground truncate max-w-[200px]">
              {log.httpMethod ? `${log.httpMethod} ` : ""}{log.routePath}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "message",
      header: "Message",
      render: (log) => (
        <span className="text-xs text-foreground truncate max-w-[280px] block" title={log.message}>
          {log.message}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status / Time",
      render: (log) => (
        <span className="font-mono text-[11px] text-muted-foreground whitespace-nowrap">
          {log.statusCode ?? "—"}
          {log.durationMs !== null && log.durationMs !== undefined ? ` • ${log.durationMs}ms` : ""}
        </span>
      ),
    },
    {
      key: "details",
      header: "Inspect",
      render: (log) => (
        <Button type="button" variant="outline" size="sm" onClick={() => handleOpenDetail(log.id)}>
          <GoogleIcon name="open_in_new" className="text-xs" />
          <span>Details</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Card className="p-2.5 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-muted-foreground">Total Logs</p>
          <p className="text-base font-bold font-mono text-foreground">{state.summary.total}</p>
        </Card>
        <Card className="p-2.5 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">Success</p>
          <p className="text-base font-bold font-mono text-foreground">{state.summary.successCount}</p>
        </Card>
        <Card className="p-2.5 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400">Warnings</p>
          <p className="text-base font-bold font-mono text-foreground">{state.summary.warnCount}</p>
        </Card>
        <Card className="p-2.5 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-destructive">Errors &amp; Exceptions</p>
          <p className="text-base font-bold font-mono text-destructive">
            {state.summary.errorCount + state.summary.exceptionCount}
          </p>
        </Card>
      </div>

      <Card className="p-4 bg-card border-border rounded-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <GoogleIcon name="terminal" className="text-primary text-base" />
            System Exception, Error &amp; Success Logs ({state.items.length})
          </span>
          <div className="flex items-center gap-1.5">
            <Button type="button" variant="outline" size="sm" onClick={() => void refreshLogs()} disabled={state.isLoading}>
              <GoogleIcon name="refresh" className="text-sm" />
              <span>Refresh</span>
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => void handleClearOldLogs(30)}>
              <GoogleIcon name="delete_sweep" className="text-sm" />
              <span>Prune 30d+</span>
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <AppSearchBar
            value={state.search}
            onChange={(val) => void refreshLogs({ search: val })}
            placeholder="Search action, error message, route, code..."
            className="w-full sm:w-72"
          />
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40">
              <CustomSelect
                value={state.level}
                options={LOG_LEVEL_OPTIONS}
                onChange={(val) => void refreshLogs({ level: val })}
              />
            </div>
            <div className="w-40">
              <CustomSelect
                value={state.source}
                options={LOG_SOURCE_OPTIONS}
                onChange={(val) => void refreshLogs({ source: val })}
              />
            </div>
          </div>
        </div>

        <DataTable
          data={state.items}
          columns={columns}
          isLoading={state.isLoading}
          keyExtractor={(item) => item.id}
          emptyState={{
            icon: "terminal",
            title: "No system logs found",
            description: "Recorded exceptions, API errors, and mutation successes will appear here automatically.",
          }}
        />
      </Card>
    </div>
  );
}
