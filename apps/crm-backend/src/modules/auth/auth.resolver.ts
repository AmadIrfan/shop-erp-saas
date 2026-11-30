import { Resolver, Mutation, Args } from "@nestjs/graphql";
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
}
