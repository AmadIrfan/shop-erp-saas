import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import { PreferencesService } from "./preferences.service";
import {
  KeyboardShortcutResult,
  SavePreferencesResult,
  UpdateShortcutInput,
} from "./preferences.types";
import {
  CurrencyConfigResult,
  FinanceActorInput,
  PaymentMethodConfigResult,
  SavePaymentMethodInput,
  SaveTaxRuleInput,
  TaxRuleResult,
  UpdateCurrencyConfigInput,
} from "./finance-config.types";

@Resolver()
export class PreferencesResolver {
  constructor(private readonly preferencesService: PreferencesService) {}

  @Query(() => [String])
  async dashboardPreferences() {
    return await this.preferencesService.getDashboardTileIds();
  }

  @Mutation(() => SavePreferencesResult)
  async saveDashboardPreferences(
    @Args("tileIds", { type: () => [String] }) tileIds: string[]
  ) {
    return await this.preferencesService.saveDashboardTileIds(tileIds);
  }

  @Query(() => [String])
  async completedTours(@Args("userId", { nullable: true }) userId?: string) {
    return await this.preferencesService.getCompletedTours(userId);
  }

  @Mutation(() => [String])
  async markTourCompleted(
    @Args("tourId") tourId: string,
    @Args("userId", { nullable: true }) userId?: string
  ) {
    return await this.preferencesService.markTourCompleted(tourId, userId);
  }

  @Mutation(() => SavePreferencesResult)
  async resetAllTours(@Args("userId", { nullable: true }) userId?: string) {
    return await this.preferencesService.resetAllTours(userId);
  }

  @Query(() => [KeyboardShortcutResult])
  async shortcuts() {
    return await this.preferencesService.getShortcuts();
  }

  @Mutation(() => KeyboardShortcutResult)
  async updateShortcut(
    @Args("id") id: string,
    @Args("input") input: UpdateShortcutInput
  ) {
    return await this.preferencesService.updateShortcut(id, input);
  }

  @Mutation(() => [KeyboardShortcutResult])
  async resetShortcuts() {
    return await this.preferencesService.resetShortcuts();
  }

  @Query(() => [TaxRuleResult])
  async taxRules() { return await this.preferencesService.getTaxRules(); }

  @Mutation(() => TaxRuleResult)
  async saveTaxRule(@Args("input") input: SaveTaxRuleInput) { return await this.preferencesService.saveTax(input); }

  @Mutation(() => TaxRuleResult)
  async deleteTaxRule(@Args("id") id: string, @Args("performedBy", { nullable: true }) performedBy?: FinanceActorInput) {
    return await this.preferencesService.deleteTax(id, performedBy);
  }

  @Query(() => [CurrencyConfigResult])
  async allCurrencies() { return await this.preferencesService.getCurrencies(); }

  @Mutation(() => CurrencyConfigResult)
  async updateCurrencyConfig(@Args("input") input: UpdateCurrencyConfigInput) { return await this.preferencesService.updateCurrency(input); }

  @Query(() => [PaymentMethodConfigResult])
  async allPaymentMethods() { return await this.preferencesService.getPaymentMethods(); }

  @Mutation(() => PaymentMethodConfigResult)
  async savePaymentMethod(@Args("input") input: SavePaymentMethodInput) { return await this.preferencesService.savePayment(input); }

  @Mutation(() => PaymentMethodConfigResult)
  async togglePaymentMethod(
    @Args("id") id: string,
    @Args("isEnabled") isEnabled: boolean,
    @Args("performedBy", { nullable: true }) performedBy?: FinanceActorInput
  ) {
    return await this.preferencesService.togglePayment(id, isEnabled, performedBy);
  }
}
