import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { AdminInventoryController } from "./admin-inventory.controller.js";
import { AdminInventoryService } from "./admin-inventory.service.js";

@Module({
  imports: [AuthModule],
  controllers: [AdminInventoryController],
  providers: [AdminInventoryService]
})
export class AdminInventoryModule {}
