import { Args, Mutation, Query, Resolver } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { LogsService, type CreateSystemLogInput, type ListSystemLogsFilter } from "./logs.service";

@Resolver()
export class LogsResolver {
  constructor(private readonly logsService: LogsService) {}

  @Query(() => GraphQLJSON)
  async systemLogs(
    @Args("filter", { type: () => GraphQLJSON, nullable: true }) filter?: ListSystemLogsFilter
  ) {
    return await this.logsService.list(filter || {});
  }

  @Query(() => GraphQLJSON, { nullable: true })
  async systemLogById(@Args("id") id: string) {
    return await this.logsService.getById(id);
  }

  @Mutation(() => GraphQLJSON)
  async createSystemLog(@Args("input", { type: () => GraphQLJSON }) input: CreateSystemLogInput) {
    return await this.logsService.record(input);
  }

  @Mutation(() => GraphQLJSON)
  async clearSystemLogs(@Args("olderThanDays", { nullable: true }) olderThanDays?: number) {
    return await this.logsService.clearLogs(olderThanDays);
  }
}
