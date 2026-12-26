"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { signOutAction } from "@/features/auth/actions";
import { ROUTES } from "@/lib/routes";

const SETTINGS_GROUPS = [
  {
    title: "Account & Access",
    items: [
      { href: "/settings/profile", label: "My Profile", icon: "person" },
      { href: "/settings/users", label: "Users & Staff", icon: "manage_accounts" },
      { href: "/settings/permissions", label: "Roles & Permissions", icon: "admin_panel_settings" },
    ],
  },
  {
    title: "Store & Hardware",
    items: [
      { href: "/settings/store", label: "Store Settings", icon: "storefront" },
      { href: "/settings/taxes", label: "Taxes & Currencies", icon: "calculate" },
      { href: "/settings/payments", label: "Payment Methods", icon: "payments" },
      { href: "/settings/print", label: "Print Settings", icon: "print" },
      { href: "/settings/devices", label: "Devices & Hardware", icon: "barcode_scanner" },
    ],
  },
  {
    title: "Messaging",
    items: [
      { href: "/settings/templates", label: "Message Templates", icon: "description" },
      { href: "/settings/whatsapp", label: "WhatsApp", icon: "chat" },
      { href: "/settings/email", label: "Email Accounts", icon: "mail" },
      { href: "/settings/sms", label: "SMS Gateway", icon: "sms" },
      { href: "/settings/report-schedule", label: "Report Scheduling", icon: "schedule_send" },
    ],
  },
  {
    title: "Workspace & System",
    items: [
      { href: "/settings/backups", label: "Backups & Cloud Sync", icon: "backup" },
      { href: "/settings/shortcuts", label: "Keyboard Shortcuts", icon: "keyboard" },
      { href: "/settings/theme", label: "Theme & Appearance", icon: "palette" },
      { href: "/settings/activity", label: "Global Activity Log", icon: "history" },
      { href: "/settings/logs", label: "System Logs", icon: "terminal" },
      { href: "/settings/system", label: "System & Diagnostics", icon: "dns" },
    ],
  },
];

export function SettingsSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOutAction();
    if (window.electronAPI) {
      window.electronAPI.navigateTab(ROUTES.LOGIN);
      return;
    }
    router.push(ROUTES.LOGIN);
  };

  return (
    <nav className="space-y-2.5 flex flex-col h-full justify-between">
      <div className="space-y-2.5">
      {SETTINGS_GROUPS.map((grp) => (
        <div key={grp.title} className="space-y-0.5">
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {grp.title}
          </p>
          {grp.items.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Button
                key={item.href}
                type="button"
                variant={isActive ? "default" : "ghost"}
                size="sm"
                onClick={() => router.push(item.href)}
                className="w-full justify-start text-xs h-7 px-2"
              >
                <DynamicIcon name={item.icon} className="text-sm shrink-0" />
                <span className="truncate">{item.label}</span>
              </Button>
            );
          })}
        </div>
      ))}
      </div>
      <div className="pt-2 border-t border-border">
        <Button type="button" variant="outline" size="sm" onClick={() => void handleSignOut()} className="w-full justify-start text-xs h-8 px-2 text-destructive">
          <GoogleIcon name="logout" className="text-sm shrink-0" />
          <span>Sign Out</span>
        </Button>
      </div>
    </nav>
  );
}
