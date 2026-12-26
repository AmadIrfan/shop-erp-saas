"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { ThemeToggle } from "@shops/crm-ui";
import { useShortcutsContext } from "@/features/shortcuts";
import { signOutAction } from "@/features/auth/actions";
import { ROUTES } from "@/lib/routes";
import type { StoreMetadataSummary } from "../types";
import type { AuthUserSession } from "@/features/auth/types";

export interface ContextualHeaderProps {
  store: StoreMetadataSummary | null;
  session: AuthUserSession | null;
}

function getBreadcrumbData(pathname: string) {
  if (pathname === ROUTES.HOME || pathname === "") {
    return [{ label: "Dashboard", href: ROUTES.HOME, icon: "dashboard" }];
  }
  if (pathname.startsWith("/categories/")) {
    return [
      { label: "Categories", href: ROUTES.CATEGORIES, icon: "category" },
      { label: "Category Details", icon: "folder_open" },
    ];
  }
  if (pathname === ROUTES.CATEGORIES) {
    return [{ label: "Categories & Verticals", href: ROUTES.CATEGORIES, icon: "category" }];
  }
  if (pathname.startsWith("/products/")) {
    return [
      { label: "Products", href: ROUTES.PRODUCTS, icon: "inventory_2" },
      { label: "Product Details", icon: "qr_code" },
    ];
  }
  if (pathname === ROUTES.PRODUCTS) {
    return [{ label: "Products Catalog", href: ROUTES.PRODUCTS, icon: "inventory_2" }];
  }
  if (pathname === "/pos") {
    return [{ label: "POS Terminal", href: "/pos", icon: "point_of_sale" }];
  }
  return [{ label: "Overview", href: ROUTES.HOME, icon: "storefront" }];
}

export function ContextualHeader({ store, session }: ContextualHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { openShortcutsDialog } = useShortcutsContext();
  const breadcrumbs = React.useMemo(() => getBreadcrumbData(pathname), [pathname]);

  const handleSignOut = async () => {
    await signOutAction();
    router.push(ROUTES.LOGIN);
  };

  return (
    <header className="h-11 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between px-3 shrink-0 z-20">
      {/* 1. Store Home & Contextual Breadcrumb Navigation */}
      <div className="flex items-center gap-2 min-w-0">
        <Link
          href={ROUTES.HOME}
          className="flex items-center gap-1.5 text-xs font-bold text-foreground hover:text-primary transition-colors pr-2 border-r border-border shrink-0"
        >
          <GoogleIcon name="storefront" className="text-sm text-primary" />
          <span className="truncate max-w-[160px]">{store?.storeName || store?.appName || "Shop POS"}</span>
        </Link>
        {breadcrumbs.map((crumb, idx) => {
          const isLast = idx === breadcrumbs.length - 1;
          return (
            <React.Fragment key={crumb.label}>
              {idx > 0 && <span className="text-muted-foreground/60 text-xs">/</span>}
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors truncate"
                >
                  <DynamicIcon name={crumb.icon} className="text-xs" />
                  <span>{crumb.label}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-1 text-xs font-semibold text-foreground truncate">
                  <DynamicIcon name={crumb.icon} className="text-xs text-primary" />
                  <span>{crumb.label}</span>
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* 2. Right Context Actions & Profile */}
      <div className="flex items-center gap-2 shrink-0">
        <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0 border-border text-muted-foreground hidden sm:inline-flex">
          {store?.currencyCode || "PKR"} ({store?.currencySymbol || "Rs"})
        </Badge>

        <ThemeToggle showLabel className="h-7 text-xs px-2 gap-1" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={openShortcutsDialog}
          className="h-7 text-xs px-2 gap-1 text-muted-foreground hover:text-foreground hidden sm:flex"
          title="Keyboard Shortcuts (Ctrl+/)"
        >
          <GoogleIcon name="keyboard" className="text-xs" />
          <span className="text-[10px] font-mono text-muted-foreground">Ctrl+/</span>
        </Button>

        <div className="flex items-center gap-1.5 pl-1.5 border-l border-border text-xs">
          <div className="h-6 w-6 rounded-sm bg-primary/10 text-primary flex items-center justify-center text-xs">
            <GoogleIcon name="person" className="text-xs" />
          </div>
          <span className="font-semibold text-foreground hidden md:inline text-xs truncate max-w-[120px]">
            {session?.name || "Cashier"}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            title="Sign Out"
          >
            <GoogleIcon name="logout" className="text-sm" />
          </Button>
        </div>
      </div>
    </header>
  );
}
