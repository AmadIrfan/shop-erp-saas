import { ObjectType, InputType, Field, Int } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";

@ObjectType()
export class StockLocationResult {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field(() => String, { nullable: true })
  code?: string | null;

  @Field(() => String, { nullable: true })
  locationType?: string | null;

  @Field(() => String, { nullable: true })
  type?: string | null;

  @Field(() => String, { nullable: true })
  description?: string | null;

  @Field({ nullable: true })
  isDefault?: boolean;

  @Field()
  isActive!: boolean;
}

@InputType()
export class SaveStockLocationInput {
  @Field({ nullable: true })
  id?: string;

  @Field()
  name!: string;

  @Field()
  code!: string;

  @Field({ nullable: true })
  type?: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  isDefault?: boolean;
}

@InputType()
export class PerformedByInput {
  @Field({ nullable: true })
  id?: string;

  @Field()
  name!: string;

  @Field({ nullable: true })
  email?: string;

  @Field({ nullable: true })
  role?: string;
}

@InputType()
export class TransferStockInput {
  @Field()
  productId!: string;

  @Field()
  fromLocationId!: string;

  @Field()
  toLocationId!: string;

  @Field(() => Int)
  quantity!: number;

  @Field()
  reason!: string;

  @Field(() => PerformedByInput)
  performedBy!: PerformedByInput;
}

@ObjectType()
export class TransferStockResult {
  @Field()
  success!: boolean;

  @Field({ nullable: true })
  error?: string;

  @Field(() => GraphQLJSON, { nullable: true })
  data?: unknown;
}

@InputType()
export class RestockProductInput {
  @Field()
  productId!: string;

  @Field()
  locationId!: string;

  @Field(() => Int)
  quantity!: number;

  @Field()
  reason!: string;

  @Field({ nullable: true })
  notes?: string;

  @Field(() => PerformedByInput)
  performedBy!: PerformedByInput;
}

@ObjectType()
export class RestockProductResult {
  @Field()
  success!: boolean;

  @Field(() => Int, { nullable: true })
  newTotalStock?: number;
}

@ObjectType()
export class LowStockReportResult {
  @Field(() => GraphQLJSON)
  locations!: unknown;

  @Field(() => GraphQLJSON)
  products!: unknown;

  @Field(() => GraphQLJSON)
  summary!: unknown;
}
