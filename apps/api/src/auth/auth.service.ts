import { Injectable, UnauthorizedException } from "@nestjs/common";
import { TokenService } from "./token.service.js";
import { compare } from "bcryptjs";
import { PrismaService } from "../prisma.service.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokenService
  ) {}

  async login(identifier: string, password: string) {
    if (typeof identifier !== "string" || typeof password !== "string") {
      throw new UnauthorizedException("Invalid credentials");
    }
    const normalizedIdentifier = identifier.trim();
    if (!normalizedIdentifier || normalizedIdentifier.length > 254 || !password || password.length > 200) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const user = await this.prisma.user.findFirst({
      where: {
        isActive: true,
        OR: [
          { email: normalizedIdentifier.toLowerCase() },
          { phone: normalizedIdentifier }
        ]
      },
      select: {
        id: true,
        email: true,
        phone: true,
        passwordHash: true,
        firstName: true,
        lastName: true,
        userRoles: {
          select: {
            role: {
              select: {
                key: true,
                permissions: { select: { permission: { select: { key: true } } } }
              }
            }
          }
        }
      }
    });

    const valid = user?.passwordHash
      ? await compare(password, user.passwordHash)
      : false;
    if (!user || !valid) throw new UnauthorizedException("Invalid credentials");

    const roles = user.userRoles.map((entry) => entry.role.key);
    const permissions = [...new Set(
      user.userRoles.flatMap((entry) =>
        entry.role.permissions.map((item) => item.permission.key)
      )
    )];

    if (roles.length === 0 || permissions.length === 0) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const accessToken = this.tokens.signAccessToken(user.id);
    return {
      accessToken,
      tokenType: "Bearer",
      expiresIn: 900,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        roles,
        permissions
      }
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, isActive: true },
      select: {
        id: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        userRoles: {
          select: {
            role: {
              select: {
                key: true,
                permissions: { select: { permission: { select: { key: true } } } }
              }
            }
          }
        }
      }
    });
    if (!user) throw new UnauthorizedException("Account is unavailable");

    return {
      ...user,
      roles: user.userRoles.map((entry) => entry.role.key),
      permissions: [...new Set(
        user.userRoles.flatMap((entry) =>
          entry.role.permissions.map((item) => item.permission.key)
        )
      )],
      userRoles: undefined
    };
  }
}
