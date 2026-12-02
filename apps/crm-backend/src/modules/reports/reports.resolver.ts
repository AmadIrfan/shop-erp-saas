import { Resolver, Query, Args } from "@nestjs/graphql";
import { ReportsService } from "./reports.service";
import { DailySalesReportResult } from "./reports.types";

@Resolver()
export class ReportsResolver {
  constructor(private readonly reportsService: ReportsService) {}

  @Query(() => DailySalesReportResult)
  async dailySalesReport(
    @Args("startDate") startDate: string,
    @Args("endDate") endDate: string,
    @Args("storeLocationId", { nullable: true }) storeLocationId?: string
  ) {
    return await this.reportsService.getDailySales(startDate, endDate, storeLocationId);
  }
}
