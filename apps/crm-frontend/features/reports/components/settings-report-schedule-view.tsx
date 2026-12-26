"use client";

import React from "react";
import { showToast } from "@/lib/toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { CustomSelect } from "@/components/ui/custom-select";
import { OptionButtonGroup } from "@/components/ui/option-button-group";
import { formatLocalDateTime } from "@/lib/date-utils";
import {
  fetchReportScheduleAction,
  saveReportScheduleAction,
  sendScheduledReportNowAction,
} from "../actions/schedule-actions";
import {
  INITIAL_SCHEDULE_STATE,
  applyScheduleConfig,
  type ScheduleViewState,
} from "../types/schedule-types";

export function SettingsReportScheduleView() {
  const [state, setState] = React.useState<ScheduleViewState>(INITIAL_SCHEDULE_STATE);

  React.useEffect(() => {
    void fetchReportScheduleAction().then((res) => {
      if (res.success) {
        setState((prev) => applyScheduleConfig(prev, res.data));
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
        showToast.error(res.error);
      }
    });
  }, []);

  const handleSave = async () => {
    setState((prev) => ({ ...prev, isSaving: true }));
    const res = await saveReportScheduleAction({
      isEnabled: state.isEnabled,
      frequency: state.frequency,
      sendTime: state.sendTime,
      channel: state.channel,
      recipientPhone: state.recipientPhone.trim() || undefined,
      recipientEmail: state.recipientEmail.trim() || undefined,
      includeTopProducts: state.includeTopProducts,
      includePaymentBreakdown: state.includePaymentBreakdown,
    });
    setState((prev) => (res.success ? { ...applyScheduleConfig(prev, res.data), isSaving: false } : { ...prev, isSaving: false }));
    if (res.success) showToast.success("Report schedule saved.");
    else showToast.error(res.error);
  };

  const handleSendNow = async () => {
    setState((prev) => ({ ...prev, isSendingNow: true }));
    const res = await sendScheduledReportNowAction();
    setState((prev) => (res.success ? { ...applyScheduleConfig(prev, res.data), isSendingNow: false } : { ...prev, isSendingNow: false }));
    if (res.success) showToast.success("Z-Report dispatched successfully.");
    else showToast.error(res.error);
  };

  const showPhone = state.channel === "WHATSAPP" || state.channel === "BOTH";
  const showEmail = state.channel === "EMAIL" || state.channel === "BOTH";

  return (
    <div className="space-y-3">
      <Card>
        <CardHeader className="py-2.5 px-3 border-b border-border flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GoogleIcon name="schedule_send" className="text-base text-primary" />
            <div>
              <CardTitle className="text-xs">Automated Report Scheduling</CardTitle>
              <p className="text-[11px] text-muted-foreground">Send daily or weekly Z-Reports automatically via WhatsApp or Email.</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Button type="button" variant="outline" size="sm" disabled={state.isLoading || state.isSendingNow} onClick={handleSendNow}>
              <GoogleIcon name="send" className="text-xs mr-1" />
              {state.isSendingNow ? "Sending..." : "Send Test Now"}
            </Button>
            <Button type="button" size="sm" disabled={state.isLoading || state.isSaving} onClick={handleSave}>
              <GoogleIcon name="save" className="text-xs mr-1" />
              {state.isSaving ? "Saving..." : "Save Schedule"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-3 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px]">Schedule Status</Label>
              <OptionButtonGroup
                columns={2}
                value={state.isEnabled ? "ON" : "OFF"}
                onChange={(val) => setState((prev) => ({ ...prev, isEnabled: val === "ON" }))}
                options={[
                  { value: "ON", label: "Enabled", icon: "check_circle" },
                  { value: "OFF", label: "Paused", icon: "pause_circle" },
                ]}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Frequency</Label>
              <CustomSelect
                value={state.frequency}
                onChange={(val) => setState((prev) => ({ ...prev, frequency: val }))}
                options={[
                  { value: "DAILY", label: "Daily (Every Day)" },
                  { value: "WEEKLY", label: "Weekly (Every Sunday)" },
                ]}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-[11px]">Delivery Time (Local)</Label>
              <Input type="time" value={state.sendTime} onChange={(e) => setState((prev) => ({ ...prev, sendTime: e.target.value }))} className="h-8 text-xs" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label className="text-[11px]">Delivery Channel</Label>
              <CustomSelect
                value={state.channel}
                onChange={(val) => setState((prev) => ({ ...prev, channel: val }))}
                options={[
                  { value: "WHATSAPP", label: "WhatsApp Only" },
                  { value: "EMAIL", label: "Email Only" },
                  { value: "BOTH", label: "WhatsApp + Email" },
                ]}
              />
            </div>
            {showPhone && (
              <div className="space-y-1">
                <Label className="text-[11px]">Recipient WhatsApp Number</Label>
                <Input placeholder="+923001234567" value={state.recipientPhone} onChange={(e) => setState((prev) => ({ ...prev, recipientPhone: e.target.value }))} className="h-8 text-xs" />
              </div>
            )}
            {showEmail && (
              <div className="space-y-1">
                <Label className="text-[11px]">Recipient Email Address</Label>
                <Input type="email" placeholder="owner@store.com" value={state.recipientEmail} onChange={(e) => setState((prev) => ({ ...prev, recipientEmail: e.target.value }))} className="h-8 text-xs" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <OptionButtonGroup
              columns={2}
              value={state.includePaymentBreakdown ? "YES" : "NO"}
              onChange={(val) => setState((prev) => ({ ...prev, includePaymentBreakdown: val === "YES" }))}
              options={[
                { value: "YES", label: "Include Payment Tenders", icon: "payments" },
                { value: "NO", label: "Hide Tenders", icon: "visibility_off" },
              ]}
            />
            <OptionButtonGroup
              columns={2}
              value={state.includeTopProducts ? "YES" : "NO"}
              onChange={(val) => setState((prev) => ({ ...prev, includeTopProducts: val === "YES" }))}
              options={[
                { value: "YES", label: "Include Top 5 Products", icon: "inventory_2" },
                { value: "NO", label: "Hide Top Products", icon: "visibility_off" },
              ]}
            />
          </div>

          {state.lastSentAt && (
            <div className="flex items-center justify-between border border-border rounded-md px-3 py-2 bg-muted/20 text-xs">
              <div className="flex items-center gap-2">
                <GoogleIcon name="history" className="text-sm text-muted-foreground" />
                <span>Last Dispatch: {formatLocalDateTime(state.lastSentAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={state.lastStatus === "SENT" ? "default" : "destructive"}>{state.lastStatus || "UNKNOWN"}</Badge>
                {state.lastError && <span className="text-[11px] text-destructive">{state.lastError}</span>}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
