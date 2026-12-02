import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { WhatsAppService } from "./whatsapp.service";
import {
  MessagingService,
  type SaveEmailAccountInput,
  type UpdateMessagingSettingsInput,
  type UpdatePrintDeviceInput,
} from "./messaging.service";

@Resolver()
export class MessagingResolver {
  constructor(
    private readonly whatsapp: WhatsAppService,
    private readonly messaging: MessagingService
  ) {}

  @Query(() => GraphQLJSON)
  whatsappStatus() {
    return this.whatsapp.getStatus();
  }

  @Mutation(() => GraphQLJSON)
  async connectWhatsapp() {
    return await this.whatsapp.connect();
  }

  @Mutation(() => GraphQLJSON)
  async disconnectWhatsapp() {
    return await this.whatsapp.disconnect();
  }

  @Mutation(() => GraphQLJSON)
  async sendWhatsappMessage(
    @Args("phone") phone: string,
    @Args("message") message: string,
    @Args("customerId", { nullable: true }) customerId?: string,
    @Args("orderId", { nullable: true }) orderId?: string
  ) {
    return await this.whatsapp.sendMessage(phone, message, { customerId, orderId });
  }

  @Mutation(() => GraphQLJSON)
  async sendEmailMessage(
    @Args("to") to: string,
    @Args("subject") subject: string,
    @Args("message") message: string,
    @Args("customerId", { nullable: true }) customerId?: string,
    @Args("orderId", { nullable: true }) orderId?: string
  ) {
    return await this.messaging.sendEmail(to, subject, message, undefined, { customerId, orderId });
  }

  @Mutation(() => GraphQLJSON)
  async sendSmsMessage(
    @Args("phone") phone: string,
    @Args("message") message: string,
    @Args("customerId", { nullable: true }) customerId?: string,
    @Args("orderId", { nullable: true }) orderId?: string
  ) {
    return await this.messaging.sendSms(phone, message, { customerId, orderId });
  }

  @Mutation(() => GraphQLJSON)
  async updateMessagingSettings(
    @Args("input", { type: () => GraphQLJSON }) input: UpdateMessagingSettingsInput
  ) {
    return await this.messaging.updateSettings(input);
  }

  @Mutation(() => GraphQLJSON)
  async updatePrintAndDeviceSettings(
    @Args("input", { type: () => GraphQLJSON }) input: UpdatePrintDeviceInput
  ) {
    return await this.messaging.updatePrintAndDevices(input);
  }

  @Query(() => [GraphQLJSON])
  async emailAccounts() {
    return await this.messaging.getEmailAccounts();
  }

  @Mutation(() => GraphQLJSON)
  async saveEmailAccount(@Args("input", { type: () => GraphQLJSON }) input: SaveEmailAccountInput) {
    return await this.messaging.saveEmailAccount(input);
  }

  @Mutation(() => GraphQLJSON)
  async deleteEmailAccount(@Args("id") id: string) {
    return await this.messaging.deleteEmailAccount(id);
  }
}
