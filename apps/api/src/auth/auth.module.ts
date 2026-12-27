import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";
import { PermissionsGuard } from "./permissions.guard.js";
import { TokenService } from "./token.service.js";

@Module({
  controllers: [AuthController],
  providers: [AuthService, TokenService, JwtAuthGuard, PermissionsGuard],
  exports: [AuthService, TokenService, JwtAuthGuard, PermissionsGuard]
})
export class AuthModule {}
