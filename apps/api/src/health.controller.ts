import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { PrismaService } from "./prisma.service.js";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  getHealth(): { status: string; service: string; timestamp: string } {
    return {
      status: "ok",
      service: "sari-tell-api",
      timestamp: new Date().toISOString()
    };
  }

  @Get("database")
  async getDatabaseHealth(): Promise<{ status: string; database: string }> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: "ok", database: "connected" };
    } catch {
      throw new ServiceUnavailableException({
        status: "error",
        database: "unavailable"
      });
    }
  }
}
