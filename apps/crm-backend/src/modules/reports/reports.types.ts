import { ObjectType, Field, InputType } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";

@ObjectType()
export class DailySalesReportResult {
  @Field()
  startDate!: string;

  @Field()
  endDate!: string;

  @Field(() => GraphQLJSON)
  locations!: unknown;

  @Field(() => GraphQLJSON)
  summary!: unknown;

  @Field(() => GraphQLJSON)
  paymentBreakdown!: unknown;

  @Field(() => GraphQLJSON)
  cashierBreakdown!: unknown;

  @Field(() => GraphQLJSON)
  topProducts!: unknown;

  @Field(() => GraphQLJSON)
  trend!: unknown;

  @Field(() => GraphQLJSON)
  orders!: unknown;
}

@ObjectType()
export class ReportScheduleType {
  @Field()
  id!: string;

  @Field()
  isEnabled!: boolean;

  @Field()
  frequency!: string;

  @Field()
  sendTime!: string;

  @Field()
  channel!: string;

  @Field(() => String, { nullable: true })
  recipientPhone?: string | null;

  @Field(() => String, { nullable: true })
  recipientEmail?: string | null;

  @Field()
  includeTopProducts!: boolean;

  @Field()
  includePaymentBreakdown!: boolean;

  @Field(() => String, { nullable: true })
  lastSentAt?: string | null;

  @Field(() => String, { nullable: true })
  lastStatus?: string | null;

  @Field(() => String, { nullable: true })
  lastError?: string | null;
}

@InputType()
export class SaveReportScheduleInput {
  @Field()
  isEnabled!: boolean;

  @Field()
  frequency!: string;

  @Field()
  sendTime!: string;

  @Field()
  channel!: string;

  @Field(() => String, { nullable: true })
  recipientPhone?: string;

  @Field(() => String, { nullable: true })
  recipientEmail?: string;

  @Field()
  includeTopProducts!: boolean;

  @Field()
  includePaymentBreakdown!: boolean;
}
