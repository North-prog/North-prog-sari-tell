import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";

type LoginBody = { identifier?: string; password?: string };

@Controller("admin/auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  login(@Body() body: LoginBody) {
    return this.auth.login(body.identifier ?? "", body.password ?? "");
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Req() request: Request & { user: { id: string } }) {
    return this.auth.getCurrentUser(request.user.id);
  }
}
