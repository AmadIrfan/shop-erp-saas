import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import type {
  SaveSetupProgressPayload,
  SetupPayload,
  StoreBackupData,
} from "@/database";
import { SetupService } from "./setup.service";
import { SetupMutationResult, SetupStatusResult } from "./setup.types";

@Resolver()
export class SetupResolver {
  constructor(private readonly setupService: SetupService) {}

  @Query(() => SetupStatusResult)
  async setupStatus() {
    return await this.setupService.getStatus();
  }

  @Query(() => GraphQLJSON)
  async setupMetadata() {
    return await this.setupService.getMetadata();
  }

  @Query(() => GraphQLJSON, { nullable: true })
  async setupConfig() {
    return await this.setupService.getConfig();
  }

  @Query(() => GraphQLJSON, { nullable: true })
  async setupDraft(
    @Args("draftKey", { nullable: true }) draftKey?: string
  ) {
    return await this.setupService.getDraft(draftKey);
  }

  @Mutation(() => SetupMutationResult)
  async saveSetupDraft(
    @Args("input", { type: () => GraphQLJSON }) input: SaveSetupProgressPayload
  ) {
    await this.setupService.saveDraft(input);
    return { success: true };
  }

  @Mutation(() => SetupMutationResult)
  async clearSetupDraft(
    @Args("draftKey", { nullable: true }) draftKey?: string
  ) {
    await this.setupService.clearDraft(draftKey);
    return { success: true };
  }

  @Mutation(() => GraphQLJSON)
  async completeSetup(
    @Args("input", { type: () => GraphQLJSON }) input: SetupPayload
  ) {
    return await this.setupService.completeSetup(input);
  }

  @Mutation(() => GraphQLJSON)
  async restoreSetupBackup(
    @Args("input", { type: () => GraphQLJSON }) input: StoreBackupData
  ) {
    return await this.setupService.restoreBackup(input);
  }

  @Mutation(() => GraphQLJSON)
  async updateStoreBillingRules(
    @Args("input", { type: () => GraphQLJSON })
    input: {
      invoiceNumberFormat: "SERIAL" | "DATE_BASED";
      customerUniquenessRule: "PHONE_OR_CNIC" | "CNIC_REQUIRED" | "PHONE_REQUIRED";
      defaultCountryCode?: string;
    }
  ) {
    return await this.setupService.updateBillingRules(input);
  }
}
