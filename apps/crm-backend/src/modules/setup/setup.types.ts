import { ObjectType, Field } from "@nestjs/graphql";

@ObjectType()
export class SetupStatusResult {
  @Field()
  isInitialized!: boolean;
}

@ObjectType()
export class SetupMutationResult {
  @Field()
  success!: boolean;
}
