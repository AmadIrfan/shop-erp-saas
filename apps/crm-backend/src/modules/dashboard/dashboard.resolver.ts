import { Resolver, Query, Mutation, Args, Int } from "@nestjs/graphql";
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

  @Mutation(() => DashboardTileResult, { nullable: true })
  async updateDashboardTileSize(
    @Args("tileCode") tileCode: string,
    @Args("colSpan", { type: () => Int }) colSpan: number,
    @Args("rowSpan", { type: () => Int }) rowSpan: number
  ) {
    return await this.dashboardService.updateTileSize(tileCode, colSpan, rowSpan);
  }
}
