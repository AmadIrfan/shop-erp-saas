"use server";

import { apiClient } from "@/lib/api-client";
import type { ServerActionResult } from "@/lib/error-handler";

export interface DashboardInProgressItem {
  id: string;
  kind: "HELD_BILL" | "TO_COLLECT" | "LOW_STOCK" | "SCHEDULED";
  title: string;
  subtitle: string;
  route: string;
  icon: string;
  badge: string;
}

interface RawOrderRow {
  id: string;
  orderNumber: string;
  draftTitle?: string | null;
  status: string;
  fulfillmentStatus?: string | null;
  total: string | number;
  customer?: { name?: string | null } | null;
}

export async function fetchInProgressItemsAction(
  currencySymbol = "Rs",
  lowStockCount = 0
): Promise<ServerActionResult<DashboardInProgressItem[]>> {
  const [res, backupRes] = await Promise.all([
    apiClient.graphql<{ orders: RawOrderRow[] }>(`query InProgressOrders { orders }`, undefined, { silent: true }),
    apiClient.graphql<{ backupStatus: { cloudConnected: boolean; config: { isAutoBackupEnabled: boolean; frequency: string; backupTime: string } } }>(`query BackupStatus { backupStatus }`, undefined, { silent: true }),
  ]);

  const items: DashboardInProgressItem[] = [];

  if (res.success && Array.isArray(res.data?.orders)) {
    for (const o of res.data.orders) {
      if (o.status === "HOLD") {
        items.push({
          id: `hold-${o.id}`,
          kind: "HELD_BILL",
          title: o.draftTitle?.trim() || `Held #${o.orderNumber}`,
          subtitle: `${o.customer?.name || "Walk-in"} • ${currencySymbol} ${Number(o.total || 0).toFixed(2)}`,
          route: `/pos?savedOrderId=${o.id}`,
          icon: "pause_circle",
          badge: "HELD BILL",
        });
      } else if (o.status !== "VOID" && o.fulfillmentStatus === "TO_COLLECT") {
        items.push({
          id: `collect-${o.id}`,
          kind: "TO_COLLECT",
          title: `Order #${o.orderNumber}`,
          subtitle: `${o.customer?.name || "Walk-in"} • Ready for collection`,
          route: "/fulfillment",
          icon: "local_shipping",
          badge: "TO COLLECT",
        });
      }
    }
  }

  if (backupRes.success && backupRes.data?.backupStatus?.config?.isAutoBackupEnabled) {
    const { config, cloudConnected } = backupRes.data.backupStatus;
    items.push({
      id: "scheduled-backup",
      kind: "SCHEDULED",
      title: `Auto-Backup (${config.frequency})`,
      subtitle: `Next run at ${config.backupTime} • ${cloudConnected ? "Local + Global" : "Local"}`,
      route: "/settings/backups",
      icon: "schedule",
      badge: "UPCOMING",
    });
  }

  if (lowStockCount > 0) {
    items.push({
      id: "low-stock-alert",
      kind: "LOW_STOCK",
      title: `${lowStockCount} Low Stock Product(s)`,
      subtitle: "At or below minimum stock threshold",
      route: "/inventory/low-stock",
      icon: "warning",
      badge: "RESTOCK",
    });
  }

  return { success: true, data: items.slice(0, 15) };
}
