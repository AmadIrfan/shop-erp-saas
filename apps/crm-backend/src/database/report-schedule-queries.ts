import { eq } from "drizzle-orm";
import { db } from "./index";
import { reportSchedules } from "./schema/report-schedules";

export interface ReportScheduleInput {
  isEnabled: boolean;
  frequency: string;
  sendTime: string;
  channel: string;
  recipientPhone?: string | null;
  recipientEmail?: string | null;
  includeTopProducts: boolean;
  includePaymentBreakdown: boolean;
}

export async function getReportSchedule() {
  const [existing] = await db.select().from(reportSchedules).limit(1);
  if (existing) return existing;
  const [created] = await db
    .insert(reportSchedules)
    .values({
      isEnabled: false,
      frequency: "DAILY",
      sendTime: "21:00",
      channel: "WHATSAPP",
      includeTopProducts: true,
      includePaymentBreakdown: true,
    })
    .returning();
  return created;
}

export async function saveReportSchedule(input: ReportScheduleInput) {
  const existing = await getReportSchedule();
  const [updated] = await db
    .update(reportSchedules)
    .set({
      isEnabled: input.isEnabled,
      frequency: input.frequency,
      sendTime: input.sendTime,
      channel: input.channel,
      recipientPhone: input.recipientPhone?.trim() || null,
      recipientEmail: input.recipientEmail?.trim() || null,
      includeTopProducts: input.includeTopProducts,
      includePaymentBreakdown: input.includePaymentBreakdown,
      updatedAt: new Date(),
    })
    .where(eq(reportSchedules.id, existing.id))
    .returning();
  return updated;
}

export async function markReportScheduleSent(id: string, status: string, error?: string) {
  const [updated] = await db
    .update(reportSchedules)
    .set({
      lastSentAt: new Date(),
      lastStatus: status,
      lastError: error || null,
      updatedAt: new Date(),
    })
    .where(eq(reportSchedules.id, id))
    .returning();
  return updated;
}
