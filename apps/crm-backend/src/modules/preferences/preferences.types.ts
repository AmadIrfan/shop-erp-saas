import { ObjectType, InputType, Field } from "@nestjs/graphql";

@ObjectType()
export class KeyboardShortcutResult {
  @Field()
  id!: string;

  @Field({ nullable: true })
  actionCode?: string;

  @Field()
  actionName!: string;

  @Field({ nullable: true })
  label?: string;

  @Field({ nullable: true })
  category?: string;

  @Field()
  keyCombination!: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  isEnabled!: boolean;

  @Field({ nullable: true })
  displayOrder?: number;
}

@InputType()
export class UpdateShortcutInput {
  @Field({ nullable: true })
  keyCombination?: string;

  @Field({ nullable: true })
  isEnabled?: boolean;
}

@ObjectType()
export class SavePreferencesResult {
  @Field()
  success!: boolean;
}
