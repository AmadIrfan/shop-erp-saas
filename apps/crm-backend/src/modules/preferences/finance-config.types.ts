import { ObjectType, InputType, Field, Int } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";

@InputType()
export class FinanceActorInput {
  @Field({ nullable: true })
  id?: string;

  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  role?: string;
}

@ObjectType()
export class TaxRuleResult {
  @Field() id!: string;
  @Field() name!: string;
  @Field() rate!: string;
  @Field() isInclusive!: boolean;
  @Field() isDefault!: boolean;
  @Field() isActive!: boolean;
}

@InputType()
export class SaveTaxRuleInput {
  @Field({ nullable: true }) id?: string;
  @Field() name!: string;
  @Field() rate!: string;
  @Field() isInclusive!: boolean;
  @Field() isDefault!: boolean;
  @Field(() => FinanceActorInput, { nullable: true }) performedBy?: FinanceActorInput;
}

@ObjectType()
export class CurrencyConfigResult {
  @Field() id!: string;
  @Field() code!: string;
  @Field() name!: string;
  @Field() symbol!: string;
  @Field() symbolPlacement!: string;
  @Field(() => Int) decimalPlaces!: number;
  @Field() isDefault!: boolean;
  @Field() isEnabled!: boolean;
}

@InputType()
export class UpdateCurrencyConfigInput {
  @Field() id!: string;
  @Field({ nullable: true }) isEnabled?: boolean;
  @Field({ nullable: true }) isDefault?: boolean;
  @Field({ nullable: true }) symbolPlacement?: string;
  @Field(() => Int, { nullable: true }) decimalPlaces?: number;
  @Field(() => FinanceActorInput, { nullable: true }) performedBy?: FinanceActorInput;
}

@ObjectType()
export class PaymentMethodConfigResult {
  @Field() id!: string;
  @Field() code!: string;
  @Field() displayName!: string;
  @Field() icon!: string;
  @Field() isEnabled!: boolean;
  @Field() allowsChange!: boolean;
  @Field() requiresReference!: boolean;
  @Field() requiresCustomerReference!: boolean;
  @Field(() => String, { nullable: true }) surchargePercentage?: string | null;
  @Field(() => String, { nullable: true }) minTransactionAmount?: string | null;
  @Field(() => Int) displayOrder!: number;
}

@InputType()
export class SavePaymentMethodInput {
  @Field({ nullable: true }) id?: string;
  @Field() code!: string;
  @Field() displayName!: string;
  @Field() icon!: string;
  @Field() isEnabled!: boolean;
  @Field() allowsChange!: boolean;
  @Field() requiresReference!: boolean;
  @Field() requiresCustomerReference!: boolean;
  @Field() surchargePercentage!: string;
  @Field() minTransactionAmount!: string;
  @Field(() => Int) displayOrder!: number;
  @Field(() => FinanceActorInput, { nullable: true }) performedBy?: FinanceActorInput;
}

export { GraphQLJSON };
