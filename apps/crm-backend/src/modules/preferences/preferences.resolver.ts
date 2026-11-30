import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import { PreferencesService } from "./preferences.service";
import {
  KeyboardShortcutResult,
  SavePreferencesResult,
  UpdateShortcutInput,
} from "./preferences.types";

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
}
