import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import { StockService } from "./stock.service";
import {
  StockLocationResult,
  SaveStockLocationInput,
  TransferStockInput,
  TransferStockResult,
  RestockProductInput,
  RestockProductResult,
  LowStockReportResult,
} from "./stock.types";

@Resolver()
export class StockResolver {
  constructor(private readonly stockService: StockService) {}

  @Query(() => [StockLocationResult])
  async stockLocations() {
    return await this.stockService.getLocations();
  }

  @Query(() => [StockLocationResult])
  async allStockLocations() {
    return await this.stockService.getAllLocations();
  }

  @Mutation(() => StockLocationResult)
  async saveStockLocation(@Args("input") input: SaveStockLocationInput) {
    return await this.stockService.saveLocation(input);
  }

  @Mutation(() => StockLocationResult)
  async toggleStockLocationStatus(
    @Args("id") id: string,
    @Args("isActive") isActive: boolean
  ) {
    return await this.stockService.toggleLocationStatus(id, isActive);
  }

  @Query(() => LowStockReportResult)
  async lowStockReport(
    @Args("locationId", { nullable: true }) locationId?: string,
    @Args("includeZeroOnly", { nullable: true }) includeZeroOnly?: boolean
  ) {
    return await this.stockService.getLowStock(locationId, includeZeroOnly);
  }

  @Mutation(() => TransferStockResult)
  async transferStock(@Args("input") input: TransferStockInput) {
    return await this.stockService.transfer(input);
  }

  @Mutation(() => RestockProductResult)
  async restockProduct(@Args("input") input: RestockProductInput) {
    return await this.stockService.restock(input);
  }
}
