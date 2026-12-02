import { Module } from "@nestjs/common";
import { RedisCacheService } from "@/common/redis-cache.service";
import { WhatsAppService } from "./whatsapp.service";
import { MessagingService } from "./messaging.service";
import { MessagingResolver } from "./messaging.resolver";

@Module({
  providers: [RedisCacheService, WhatsAppService, MessagingService, MessagingResolver],
  exports: [WhatsAppService, MessagingService],
})
export class MessagingModule {}
