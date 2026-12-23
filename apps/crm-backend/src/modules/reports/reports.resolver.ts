import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import { ReportsService } from "./reports.service";
import { ReportsSchedulerService } from "./reports-scheduler.service";
import {
  DailySalesReportResult,
  ReportScheduleType,
  SaveReportScheduleInput,
} from "./reports.types";

@Resolver()
export class ReportsResolver {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly schedulerService: ReportsSchedulerService
  ) {}

  @Query(() => DailySalesReportResult)
  async dailySalesReport(
    @Args("startDate") startDate: string,
    @Args("endDate") endDate: string,
    @Args("storeLocationId", { nullable: true }) storeLocationId?: string
  ) {
    return await this.reportsService.getDailySales(startDate, endDate, storeLocationId);
  }

  @Query(() => ReportScheduleType)
  async reportSchedule() {
    return await this.reportsService.getSchedule();
  }

  @Mutation(() => ReportScheduleType)
  async saveReportSchedule(@Args("input") input: SaveReportScheduleInput) {
    return await this.reportsService.updateSchedule(input);
  }

  @Mutation(() => ReportScheduleType)
  async sendScheduledReportNow() {
    const updated = await this.schedulerService.sendNow();
    return {
      ...updated,
      lastSentAt: updated.lastSentAt ? updated.lastSentAt.toISOString() : null,
    };
  }
}
