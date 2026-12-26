import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import type { Request } from "express";
import { TokenService } from "./token.service.js";

type AuthenticatedRequest = Request & { user?: { id: string } };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly tokens: TokenService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const [scheme, token] = authorization?.split(" ") ?? [];
    if (scheme !== "Bearer" || !token) {
      throw new UnauthorizedException("Bearer access token is required");
    }

    try {
      const payload = this.tokens.verifyAccessToken(token);
      request.user = { id: payload.sub as string };
      return true;
    } catch {
      throw new UnauthorizedException("Access token is invalid or expired");
    }
  }
}
