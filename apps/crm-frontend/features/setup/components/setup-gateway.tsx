"use client";

import * as React from "react";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface SetupGatewayProps {
  onSelectChoice: (choice: "fresh" | "backup") => void;
}

export function SetupGateway({ onSelectChoice }: SetupGatewayProps) {
  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 py-4 animate-in fade-in-50 duration-300">
      <div className="text-center space-y-2">
        <Badge variant="outline" className="text-xs font-semibold text-primary border-primary/30">
          Welcome to Shop POS
        </Badge>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          How would you like to get started?
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
          Choose an onboarding method below. You can start fresh with our step-by-step setup wizard or restore from an existing database backup.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        {/* Option 1: Fresh Store Setup */}
        <div
          onClick={() => onSelectChoice("fresh")}
          className="group relative p-6 rounded-md border border-border bg-card hover:border-primary/60 hover:bg-card/90 transition-all duration-200 cursor-pointer shadow-xs flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                <GoogleIcon name="storefront" className="text-2xl" />
              </div>
              <Badge variant="default" className="text-[10px] rounded-sm font-semibold">
                Recommended
              </Badge>
            </div>

            <div>
              <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                Start Clean Store Setup
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                Step-by-step guided wizard for new shops. Configure your business profile, stock rooms, currency, thermal receipt printer, and POS hotkeys.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="default"
            size="sm"
            className="w-full text-xs font-semibold gap-1.5 mt-2"
          >
            <span>Begin Fresh Setup</span>
            <GoogleIcon name="arrow_forward" className="text-sm" />
          </Button>
        </div>

        {/* Option 2: Restore from Backup */}
        <div
          onClick={() => onSelectChoice("backup")}
          className="group relative p-6 rounded-md border border-border bg-card hover:border-indigo-500/60 hover:bg-card/90 transition-all duration-200 cursor-pointer shadow-xs flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-md bg-indigo-500/10 text-indigo-500 flex items-center justify-center group-hover:scale-105 transition-transform">
                <GoogleIcon name="cloud_download" className="text-2xl" />
              </div>
              <Badge variant="secondary" className="text-[10px] rounded-sm font-semibold">
                Quick Restore
              </Badge>
            </div>

            <div>
              <h3 className="text-base font-bold text-foreground group-hover:text-indigo-400 transition-colors">
                Restore from Backup
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                Have a previously saved JSON store export or cloud snapshot? Instant restore of your catalog, past ledgers, Khata balances, and configurations.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full text-xs font-semibold gap-1.5 mt-2 border-border group-hover:border-indigo-500/50"
          >
            <GoogleIcon name="upload_file" className="text-sm" />
            <span>Import Backup File</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

