import { Module } from "@nestjs/common";
import { MessagingModule } from "../messaging/messaging.module";
import { ReportsResolver } from "./reports.resolver";
import { ReportsService } from "./reports.service";
import { ReportsSchedulerService } from "./reports-scheduler.service";

@Module({
  imports: [MessagingModule],
  providers: [ReportsResolver, ReportsService, ReportsSchedulerService],
})
export class ReportsModule {}
