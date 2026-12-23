import { Resolver, Query, Mutation, Args } from "@nestjs/graphql";
import GraphQLJSON from "graphql-type-json";
import { AuthService } from "./auth.service";
import { AuthUserResult, CheckIdentifierResult, ResetPinResult } from "./auth.types";

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => CheckIdentifierResult)
  async checkIdentifier(@Args("identifier") identifier: string) {
    return await this.authService.checkIdentifier({ identifier });
  }

  @Mutation(() => AuthUserResult)
  async login(
    @Args("identifier") identifier: string,
    @Args("password") password: string
  ) {
    return await this.authService.login({ identifier, password });
  }

  @Mutation(() => ResetPinResult)
  async resetPasswordWithPin(
    @Args("identifier") identifier: string,
    @Args("pinCode") pinCode: string,
    @Args("newPassword") newPassword: string
  ) {
    return await this.authService.resetPasswordWithPin({
      identifier,
      pinCode,
      newPassword,
    });
  }

  @Mutation(() => GraphQLJSON)
  async updateUserProfile(
    @Args("userId") userId: string,
    @Args("name") name: string,
    @Args("pinCode", { nullable: true }) pinCode?: string
  ) {
    return await this.authService.updateUserProfile(userId, name, pinCode);
  }

  @Query(() => [GraphQLJSON])
  async storeUsers() {
    return await this.authService.getStoreUsers();
  }

  @Mutation(() => GraphQLJSON)
  async createStoreUser(
    @Args("input", { type: () => GraphQLJSON })
    input: { name: string; email: string; password: string; role: string; pinCode?: string }
  ) {
    return await this.authService.createStoreUser(input);
  }

  @Mutation(() => GraphQLJSON)
  async toggleStoreUserStatus(
    @Args("id") id: string,
    @Args("isActive") isActive: boolean
  ) {
    return await this.authService.toggleStoreUserStatus(id, isActive);
  }

  @Mutation(() => GraphQLJSON)
  async verifyUserPin(
    @Args("userId") userId: string,
    @Args("pinCode") pinCode: string
  ) {
    return await this.authService.verifyUserPin(userId, pinCode);
  }
}
