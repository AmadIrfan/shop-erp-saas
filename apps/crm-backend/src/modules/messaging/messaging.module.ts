import { Module } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import { WhatsAppService } from "./whatsapp.service";
import { MessagingService } from "./messaging.service";
import { MessagingResolver } from "./messaging.resolver";
import { MessagingController } from "./messaging.controller";
import { InvoicePdfService } from "./invoice-pdf.service";

@Module({
  controllers: [MessagingController],
  providers: [RedisCacheService, WhatsAppService, MessagingService, InvoicePdfService, MessagingResolver],
  exports: [WhatsAppService, MessagingService, InvoicePdfService],
})
export class MessagingModule {}
