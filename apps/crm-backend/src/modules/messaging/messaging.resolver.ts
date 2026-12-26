import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { WhatsAppService } from "./whatsapp.service";
import { InvoicePdfService } from "./invoice-pdf.service";
import type { StatementFilterOptions } from "./statement-pdf.helper";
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
    private readonly messaging: MessagingService,
    private readonly invoicePdf: InvoicePdfService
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
    @Args("orderId", { nullable: true }) orderId?: string,
    @Args("attachInvoicePdf", { nullable: true }) attachInvoicePdf?: boolean,
    @Args("attachStatementPdf", { nullable: true }) attachStatementPdf?: boolean,
    @Args("statementFilters", { type: () => GraphQLJSON, nullable: true }) statementFilters?: StatementFilterOptions
  ) {
    let attachment: { buffer: Buffer; fileName: string; mimetype: string } | undefined;
    if (attachInvoicePdf && orderId) {
      attachment = { ...(await this.invoicePdf.generateInvoicePdf(orderId)), mimetype: "application/pdf" };
    } else if (attachStatementPdf && customerId) {
      attachment = { ...(await this.invoicePdf.generateCustomerStatementPdf(customerId, statementFilters)), mimetype: "application/pdf" };
    }
    return await this.whatsapp.sendMessage(phone, message, { customerId, orderId, attachment });
  }

  @Mutation(() => GraphQLJSON)
  async sendEmailMessage(
    @Args("to") to: string,
    @Args("subject") subject: string,
    @Args("message") message: string,
    @Args("customerId", { nullable: true }) customerId?: string,
    @Args("orderId", { nullable: true }) orderId?: string,
    @Args("attachInvoicePdf", { nullable: true }) attachInvoicePdf?: boolean
  ) {
    const attachment = attachInvoicePdf && orderId ? await this.invoicePdf.generateInvoicePdf(orderId) : undefined;
    return await this.messaging.sendEmail(to, subject, message, undefined, { customerId, orderId, attachment });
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

  @Query(() => [GraphQLJSON])
  async messageTemplates(@Args("channel", { nullable: true }) channel?: string) {
    return await this.messaging.getTemplates(channel);
  }

  @Mutation(() => GraphQLJSON)
  async saveMessageTemplate(@Args("input", { type: () => GraphQLJSON }) input: Parameters<MessagingService["saveTemplate"]>[0]) {
    return await this.messaging.saveTemplate(input);
  }

  @Mutation(() => GraphQLJSON)
  async deleteMessageTemplate(
    @Args("id") id: string,
    @Args("performedBy", { type: () => GraphQLJSON, nullable: true }) performedBy?: { id?: string; name?: string; role?: string }
  ) {
    return await this.messaging.removeTemplate(id, performedBy);
  }
}
