import { Body, Controller, Get, HttpException, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";

type LoginBody = { identifier?: string; password?: string };

@Controller("admin/auth")
export class AuthController {
  // In-memory: per API process, reset on restart.
  private readonly attempts = new Map<string, { count: number; resetAt: number }>();

  constructor(private readonly auth: AuthService) {}

  @Post("login")
  async login(@Body() body: LoginBody, @Req() request: Request) {
    const identifier = body.identifier ?? "";
    const key = `${request.ip}|${String(identifier).trim().toLowerCase().slice(0, 254)}`;
    const now = Date.now();
    for (const [k, v] of this.attempts) if (v.resetAt <= now) this.attempts.delete(k);
    const entry = this.attempts.get(key) ?? { count: 0, resetAt: now + 15 * 60_000 };
    if (entry.count >= 10) throw new HttpException("Too many login attempts. Try again later.", 429);
    entry.count += 1;
    this.attempts.set(key, entry);
    const result = await this.auth.login(identifier, body.password ?? "");
    this.attempts.delete(key);
    return result;
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Req() request: Request & { user: { id: string } }) {
    return this.auth.getCurrentUser(request.user.id);
  }
}
