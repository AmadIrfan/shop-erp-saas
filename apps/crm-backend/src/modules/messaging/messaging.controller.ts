import { Controller, Get, Param, Res } from "@nestjs/common";
import type { FastifyReply } from "fastify";
import { InvoicePdfService } from "./invoice-pdf.service";

@Controller("api")
export class MessagingController {
  constructor(private readonly pdfService: InvoicePdfService) {}

  @Get("orders/:orderId/pdf")
  async downloadInvoicePdf(@Param("orderId") orderId: string, @Res() reply: FastifyReply) {
    const { buffer, fileName } = await this.pdfService.generateInvoicePdf(orderId);
    reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `attachment; filename="${fileName}"`)
      .send(buffer);
  }

  @Get("customers/:customerId/statement-pdf")
  async downloadStatementPdf(@Param("customerId") customerId: string, @Res() reply: FastifyReply) {
    const { buffer, fileName } = await this.pdfService.generateCustomerStatementPdf(customerId);
    reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `attachment; filename="${fileName}"`)
      .send(buffer);
  }
}
