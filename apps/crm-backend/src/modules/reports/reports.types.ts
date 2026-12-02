import { ObjectType, Field } from "@nestjs/graphql";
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
