import { Body, Controller, Delete, Get, Param, Post, Query } from "@nestjs/common";
import { LogsService, type CreateSystemLogInput } from "./logs.service";

@Controller("api/logs")
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  @Get()
  async listLogs(
    @Query("level") level?: string,
    @Query("source") source?: string,
    @Query("search") search?: string,
    @Query("fromDate") fromDate?: string,
    @Query("toDate") toDate?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ) {
    const data = await this.logsService.list({
      level,
      source,
      search,
      fromDate,
      toDate,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
    });
    return { success: true, data };
  }

  @Get(":id")
  async getLog(@Param("id") id: string) {
    const data = await this.logsService.getById(id);
    if (!data) {
      return { success: false, error: "Log entry not found", code: "LOG_NOT_FOUND" };
    }
    return { success: true, data };
  }

  @Post()
  async createLog(@Body() body: CreateSystemLogInput) {
    if (!body?.action || !body?.message) {
      return { success: false, error: "action and message are required", code: "INVALID_LOG" };
    }
    const data = await this.logsService.record(body);
    return { success: true, data };
  }

  @Delete()
  async clearLogs(@Query("olderThanDays") olderThanDays?: string) {
    const days = olderThanDays !== undefined ? Number(olderThanDays) : undefined;
    const data = await this.logsService.clearLogs(days);
    return { success: true, data };
  }
}
