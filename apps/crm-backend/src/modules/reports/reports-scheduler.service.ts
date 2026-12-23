import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import {
  db,
  eq,
  getDailySalesReport,
  getReportSchedule,
  markReportScheduleSent,
  storeSettings,
} from "@/database";
import { getLocalDateString } from "@/common/local-date";
import { WhatsAppService } from "../messaging/whatsapp.service";
import { MessagingService } from "../messaging/messaging.service";

@Injectable()
export class ReportsSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ReportsSchedulerService.name);
  private timer: NodeJS.Timeout | null = null;
  private isTicking = false;

  constructor(
    private readonly whatsappService: WhatsAppService,
    private readonly messagingService: MessagingService
  ) {}

  onModuleInit() {
    this.timer = setInterval(() => {
      void this.tick();
    }, 60_000);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async tick() {
    if (this.isTicking) return;
    this.isTicking = true;
    try {
      const cfg = await getReportSchedule();
      if (!cfg.isEnabled) return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const currentHHmm = `${hh}:${mm}`;
      if (cfg.sendTime !== currentHHmm) return;

      if (cfg.frequency === "WEEKLY" && now.getDay() !== 0) return;

      if (cfg.lastSentAt) {
        const lastDay = getLocalDateString(new Date(cfg.lastSentAt));
        const today = getLocalDateString(now);
        if (lastDay === today) return;
      }

      await this.dispatchReport(cfg.id);
    } catch (err) {
      this.logger.warn(`Scheduled report tick failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      this.isTicking = false;
    }
  }

  async sendNow() {
    const cfg = await getReportSchedule();
    return await this.dispatchReport(cfg.id);
  }

  private async dispatchReport(scheduleId: string) {
    const cfg = await getReportSchedule();
    const today = getLocalDateString(new Date());
    const startDate =
      cfg.frequency === "WEEKLY"
        ? getLocalDateString(new Date(Date.now() - 6 * 86_400_000))
        : today;

    const [report, storeRows] = await Promise.all([
      getDailySalesReport({ startDate, endDate: today }),
      db.select().from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1),
    ]);

    const storeName = storeRows[0]?.storeName || "Shop CRM";
    const currency = storeRows[0]?.currencySymbol || "Rs";
    const s = report.summary;
    const lines = [
      `*${storeName} — Z-Report (${startDate === today ? today : `${startDate} to ${today}`})*`,
      `Net Revenue: ${currency} ${s.netCollectedRevenue}`,
      `Gross Sales: ${currency} ${s.grossSales} | Tax: ${currency} ${s.totalTax}`,
      `Discounts: ${currency} ${s.totalDiscount} | Unpaid: ${currency} ${s.unpaidTotal}`,
      `Paid Orders: ${s.paidOrdersCount} | Unpaid: ${s.unpaidOrdersCount} | Items Sold: ${s.totalItemsSold}`,
    ];

    if (cfg.includePaymentBreakdown && report.paymentBreakdown.length > 0) {
      lines.push("", "*Payment Tenders:*");
      for (const p of report.paymentBreakdown) {
        if (p.amount > 0 || p.count > 0) {
          lines.push(`• ${p.displayName}: ${currency} ${p.amount.toFixed(2)} (${p.count})`);
        }
      }
    }

    if (cfg.includeTopProducts && report.topProducts.length > 0) {
      lines.push("", "*Top Products:*");
      for (const tp of report.topProducts.slice(0, 5)) {
        lines.push(`• ${tp.productName}: ${tp.quantity} sold (${currency} ${tp.revenue.toFixed(2)})`);
      }
    }

    const body = lines.join("\n");
    const errors: string[] = [];

    if (cfg.channel === "WHATSAPP" || cfg.channel === "BOTH") {
      if (!cfg.recipientPhone) {
        errors.push("Recipient WhatsApp phone is not configured.");
      } else {
        try {
          await this.whatsappService.sendMessage(cfg.recipientPhone, body);
        } catch (err) {
          errors.push(`WhatsApp: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }

    if (cfg.channel === "EMAIL" || cfg.channel === "BOTH") {
      if (!cfg.recipientEmail) {
        errors.push("Recipient email is not configured.");
      } else {
        try {
          await this.messagingService.sendEmail(
            cfg.recipientEmail,
            `${storeName} Daily Z-Report (${today})`,
            body
          );
        } catch (err) {
          errors.push(`Email: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }

    if (errors.length > 0) {
      const msg = errors.join(" | ");
      await markReportScheduleSent(scheduleId, "FAILED", msg);
      throw new Error(msg);
    }

    return await markReportScheduleSent(scheduleId, "SENT");
  }
}
