"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { formatLocalDateTime } from "@/lib/date-utils";
import { ROUTES } from "@/lib/routes";
import { LOG_LEVEL_CLASS_MAP } from "../constants";
import type { SystemLogEntry } from "../types";

export function SystemLogDetailView({ log }: { log: SystemLogEntry | null }) {
  const router = useRouter();

  const handleCopy = (label: string, content: string) => {
    void navigator.clipboard.writeText(content);
    toast.success(`${label} copied to clipboard`);
  };

  if (!log) {
    return (
      <Card className="p-6 bg-card border-border rounded-md space-y-3 text-center">
        <p className="text-sm font-semibold text-foreground">Log entry not found</p>
        <p className="text-xs text-muted-foreground">The requested log record may have been pruned or removed.</p>
        <div>
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SETTINGS_LOGS)}>
            <GoogleIcon name="arrow_back" className="text-sm" />
            <span>Back to System Logs</span>
          </Button>
        </div>
      </Card>
    );
  }

  const metaJson = log.metadata ? JSON.stringify(log.metadata, null, 2) : null;

  return (
    <div className="space-y-2.5">
      <Card className="p-3.5 bg-card border-border rounded-md flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SETTINGS_LOGS)}>
            <GoogleIcon name="arrow_back" className="text-sm" />
            <span>All Logs</span>
          </Button>
          <Badge variant="outline" className={`text-[10px] font-mono ${LOG_LEVEL_CLASS_MAP[log.level] || ""}`}>
            {log.level}
          </Badge>
          <Badge variant="outline" className="text-[10px] font-mono">{log.source}</Badge>
          <span className="font-mono text-xs font-bold text-foreground truncate">{log.action}</span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">{formatLocalDateTime(log.createdAt)}</span>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
        <Card className="p-3 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-muted-foreground">Log ID</p>
          <p className="text-xs font-mono text-foreground break-all mt-0.5">{log.id}</p>
        </Card>
        <Card className="p-3 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-muted-foreground">Route &amp; Method</p>
          <p className="text-xs font-mono text-foreground break-all mt-0.5">
            {log.httpMethod ? `${log.httpMethod} ` : ""}{log.routePath || "—"}
          </p>
        </Card>
        <Card className="p-3 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-muted-foreground">Status &amp; Duration</p>
          <p className="text-xs font-mono text-foreground mt-0.5">
            {log.statusCode ?? "—"} {log.durationMs !== null && log.durationMs !== undefined ? `(${log.durationMs} ms)` : ""}
          </p>
        </Card>
        <Card className="p-3 bg-card border-border rounded-md">
          <p className="text-[10px] font-bold uppercase text-muted-foreground">Actor / Error Code</p>
          <p className="text-xs font-mono text-foreground mt-0.5">
            {log.actorName || "System"}{log.actorRole ? ` (${log.actorRole})` : ""}{log.errorCode ? ` • ${log.errorCode}` : ""}
          </p>
        </Card>
      </div>

      <Card className="p-3.5 bg-card border-border rounded-md space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Full Message</span>
          <Button type="button" variant="outline" size="sm" onClick={() => handleCopy("Message", log.message)}>
            <GoogleIcon name="content_copy" className="text-xs" />
            <span>Copy</span>
          </Button>
        </div>
        <p className="text-xs font-mono text-foreground whitespace-pre-wrap break-words bg-muted/40 p-2.5 rounded-md border border-border/60">
          {log.message}
        </p>
      </Card>

      {log.stackTrace && (
        <Card className="p-3.5 bg-card border-border rounded-md space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-destructive">Stack Trace</span>
            <Button type="button" variant="outline" size="sm" onClick={() => handleCopy("Stack trace", log.stackTrace || "")}>
              <GoogleIcon name="content_copy" className="text-xs" />
              <span>Copy Stack</span>
            </Button>
          </div>
          <pre className="text-[11px] font-mono text-foreground whitespace-pre-wrap break-all bg-muted/40 p-2.5 rounded-md border border-border/60 overflow-x-auto max-h-72">
            {log.stackTrace}
          </pre>
        </Card>
      )}

      {metaJson && (
        <Card className="p-3.5 bg-card border-border rounded-md space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Request / Context Metadata</span>
            <Button type="button" variant="outline" size="sm" onClick={() => handleCopy("Metadata JSON", metaJson)}>
              <GoogleIcon name="content_copy" className="text-xs" />
              <span>Copy JSON</span>
            </Button>
          </div>
          <pre className="text-[11px] font-mono text-foreground whitespace-pre-wrap break-all bg-muted/40 p-2.5 rounded-md border border-border/60 overflow-x-auto max-h-72">
            {metaJson}
          </pre>
        </Card>
      )}
    </div>
  );
}
