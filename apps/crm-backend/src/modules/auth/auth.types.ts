import { ObjectType, Field } from "@nestjs/graphql";

@ObjectType()
export class CheckIdentifierResult {
  @Field()
  exists!: boolean;

  @Field({ nullable: true })
  name?: string;
}

@ObjectType()
export class AuthUserResult {
  @Field()
  id!: string;

  @Field()
  name!: string;

  @Field()
  email!: string;

  @Field()
  role!: string;
}

@ObjectType()
export class ResetPinResult {
  @Field()
  reset!: boolean;
}
