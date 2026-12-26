import { Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module.js";
import { AdminCatalogModule } from "./admin-catalog/admin-catalog.module.js";
import { CatalogModule } from "./catalog/catalog.module.js";
import { DatabaseModule } from "./database/database.module.js";
import { HealthController } from "./health.controller.js";

@Module({
  imports: [DatabaseModule, AuthModule, CatalogModule, AdminCatalogModule],
  controllers: [HealthController]
})
export class AppModule {}
