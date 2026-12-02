import { Injectable } from "@nestjs/common";
import { getDailySalesReport } from "@/database";

@Injectable()
export class ReportsService {
  async getDailySales(startDate: string, endDate: string, storeLocationId?: string) {
    return await getDailySalesReport({ startDate, endDate, storeLocationId });
  }
}
