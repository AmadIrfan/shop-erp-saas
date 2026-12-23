"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { signOutAction, verifyUserPinAction } from "../actions";
import { ROUTES } from "@/lib/routes";

export interface PosLockOverlayProps {
  storeName: string;
  branchCode?: string | null;
  userId: string;
  userName: string;
  onUnlock: () => void;
}

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "←"];

export function PosLockOverlay({ storeName, branchCode, userId, userName, onUnlock }: PosLockOverlayProps) {
  const [state, setState] = React.useState<{ pin: string; error: string; isVerifying: boolean }>({
    pin: "",
    error: "",
    isVerifying: false,
  });

  const handleUnlock = async (pinToVerify = state.pin) => {
    if (!pinToVerify.trim()) {
      setState((p) => ({ ...p, error: "Enter your POS PIN" }));
      return;
    }
    setState((p) => ({ ...p, error: "", isVerifying: true }));
    const res = await verifyUserPinAction(userId, pinToVerify);
    if (res.success) {
      setState({ pin: "", error: "", isVerifying: false });
      onUnlock();
      return;
    }
    setState((p) => ({ ...p, pin: "", error: res.error || "Invalid POS PIN", isVerifying: false }));
  };

  const handleKeyPress = (k: string) => {
    if (k === "C") { setState((p) => ({ ...p, pin: "", error: "" })); return; }
    if (k === "←") { setState((p) => ({ ...p, pin: p.pin.slice(0, -1), error: "" })); return; }
    if (state.pin.length < 6) setState((p) => ({ ...p, pin: `${p.pin}${k}`, error: "" }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex items-center justify-center p-4">
      <Card className="w-full max-w-sm p-5 bg-card border-border rounded-md space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <GoogleIcon name="lock" className="text-lg" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground truncate">{storeName}</p>
              <p className="text-[11px] font-mono text-muted-foreground">{branchCode || "MAIN-01"} • Locked</p>
            </div>
          </div>
          <Badge variant="outline" className="text-[10px] shrink-0">{userName}</Badge>
        </div>

        <div className="space-y-2">
          <Input
            type="password"
            inputMode="numeric"
            autoFocus
            value={state.pin}
            onChange={(e) => setState((p) => ({ ...p, pin: e.target.value.replace(/\D/g, "").slice(0, 6), error: "" }))}
            onKeyDown={(e) => { if (e.key === "Enter") void handleUnlock(); }}
            placeholder="Enter 4–6 digit POS PIN"
            className="h-10 text-center font-mono text-base tracking-[0.35em]"
          />
          {state.error && <p className="text-xs text-destructive text-center font-medium">{state.error}</p>}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {DIGITS.map((d) => (
            <Button key={d} type="button" variant="outline" size="sm" onClick={() => handleKeyPress(d)} className="h-9 font-mono text-sm">
              {d}
            </Button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              void signOutAction().then(() => {
                onUnlock();
                if (window.electronAPI?.navigateTab) {
                  window.electronAPI.navigateTab(ROUTES.LOGIN);
                } else {
                  window.location.href = ROUTES.LOGIN;
                }
              })
            }
            className="text-destructive"
          >
            <GoogleIcon name="logout" className="text-sm" /><span>Sign Out</span>
          </Button>
          <Button type="button" size="sm" disabled={state.isVerifying || !state.pin} onClick={() => void handleUnlock()}>
            <GoogleIcon name="lock_open" className="text-sm" /><span>{state.isVerifying ? "Checking..." : "Unlock"}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
