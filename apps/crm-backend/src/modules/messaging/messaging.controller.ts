import { Controller, Get, Param, Query, Res } from "@nestjs/common";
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
  async downloadStatementPdf(
    @Param("customerId") customerId: string,
    @Query("startDate") startDate: string | undefined,
    @Query("endDate") endDate: string | undefined,
    @Query("orderIds") orderIds: string | undefined,
    @Query("paymentStatus") paymentStatus: "ALL" | "PAID" | "UNPAID" | undefined,
    @Query("includeItems") includeItems: string | undefined,
    @Query("includePayments") includePayments: string | undefined,
    @Query("includeLedger") includeLedger: string | undefined,
    @Res() reply: FastifyReply
  ) {
    const { buffer, fileName } = await this.pdfService.generateCustomerStatementPdf(customerId, {
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      orderIds: orderIds ? orderIds.split(",").filter(Boolean) : undefined,
      paymentStatus: paymentStatus || "ALL",
      includeItems: includeItems !== "false",
      includePayments: includePayments !== "false",
      includeLedger: includeLedger !== "false",
    });
    reply
      .header("Content-Type", "application/pdf")
      .header("Content-Disposition", `attachment; filename="${fileName}"`)
      .send(buffer);
  }
}
