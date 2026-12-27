import { Injectable } from "@nestjs/common";
import jwt, { type JwtPayload } from "jsonwebtoken";

const { sign, verify } = jwt;

@Injectable()
export class TokenService {
  private readonly secret: string;

  constructor() {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error("JWT_ACCESS_SECRET must be configured with at least 32 characters");
    }
    this.secret = secret;
  }

  signAccessToken(userId: string): string {
    return sign({ sub: userId }, this.secret, {
      algorithm: "HS256",
      expiresIn: 900
    });
  }

  verifyAccessToken(token: string): JwtPayload {
    const payload = verify(token, this.secret, { algorithms: ["HS256"] });
    if (typeof payload === "string" || typeof payload.sub !== "string") {
      throw new Error("Invalid token payload");
    }
    return payload;
  }
}
