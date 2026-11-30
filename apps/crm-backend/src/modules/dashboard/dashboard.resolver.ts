import { Resolver, Query } from "@nestjs/graphql";
import { DashboardService } from "./dashboard.service";
import { DashboardMetricsResult, DashboardTileResult } from "./dashboard.types";

@Resolver()
export class DashboardResolver {
  constructor(private readonly dashboardService: DashboardService) {}

  @Query(() => DashboardMetricsResult)
  async dashboardMetrics() {
    return await this.dashboardService.getMetrics();
  }

  @Query(() => [DashboardTileResult])
  async dashboardTiles() {
    return await this.dashboardService.getTiles();
  }
}
