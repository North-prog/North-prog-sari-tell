import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { PrismaService } from "../prisma.service.js";
import { REQUIRED_PERMISSIONS } from "./permissions.decorator.js";

type AuthenticatedRequest = Request & { user?: { id: string } };

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string[]>(
      REQUIRED_PERMISSIONS,
      [context.getHandler(), context.getClass()]
    ) ?? [];
    if (required.length === 0) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = request.user?.id;
    if (!userId) throw new ForbiddenException("Authenticated user is required");

    const assignments = await this.prisma.userRole.findMany({
      where: { userId, user: { isActive: true } },
      select: {
        role: {
          select: {
            permissions: {
              select: { permission: { select: { key: true } } }
            }
          }
        }
      }
    });
    const granted = new Set(assignments.flatMap((assignment) =>
      assignment.role.permissions.map((entry) => entry.permission.key)
    ));
    const allowed = required.every((permission) => granted.has(permission));
    if (!allowed) throw new ForbiddenException("Insufficient permissions");
    return true;
  }
}
