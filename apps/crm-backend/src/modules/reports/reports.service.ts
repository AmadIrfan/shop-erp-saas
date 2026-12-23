import { Injectable } from "@nestjs/common";
import {
  getDailySalesReport,
  getReportSchedule,
  saveReportSchedule,
  type ReportScheduleInput,
} from "@/database";

@Injectable()
export class ReportsService {
  async getDailySales(startDate: string, endDate: string, storeLocationId?: string) {
    return await getDailySalesReport({ startDate, endDate, storeLocationId });
  }

  async getSchedule() {
    const row = await getReportSchedule();
    return {
      ...row,
      lastSentAt: row.lastSentAt ? row.lastSentAt.toISOString() : null,
    };
  }

  async updateSchedule(input: ReportScheduleInput) {
    const row = await saveReportSchedule(input);
    return {
      ...row,
      lastSentAt: row.lastSentAt ? row.lastSentAt.toISOString() : null,
    };
  }
}
