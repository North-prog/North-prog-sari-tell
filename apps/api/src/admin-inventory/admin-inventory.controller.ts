import { Body, Controller, Get, Post, Query, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { PermissionsGuard } from "../auth/permissions.guard.js";
import { RequirePermissions } from "../auth/permissions.decorator.js";
import { AdminInventoryService } from "./admin-inventory.service.js";
import { CreateWarehouseDto, StockAdjustmentDto } from "./inventory.dto.js";

@Controller("admin/inventory")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminInventoryController {
  constructor(private readonly inventory: AdminInventoryService) {}

  @Get("warehouses")
  @RequirePermissions("inventory:read")
  listWarehouses() {
    return this.inventory.listWarehouses();
  }

  @Post("warehouses")
  @RequirePermissions("inventory:write")
  createWarehouse(@Body() body: CreateWarehouseDto) {
    return this.inventory.createWarehouse(body);
  }

  @Get("levels")
  @RequirePermissions("inventory:read")
  listLevels(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("warehouseId") warehouseId?: string,
    @Query("variantId") variantId?: string
  ) {
    return this.inventory.listLevels({ page, limit, warehouseId, variantId });
  }

  @Get("movements")
  @RequirePermissions("inventory:read")
  listMovements(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("warehouseId") warehouseId?: string,
    @Query("variantId") variantId?: string
  ) {
    return this.inventory.listMovements({ page, limit, warehouseId, variantId });
  }

  @Post("adjustments")
  @RequirePermissions("inventory:write")
  adjustStock(
    @Body() body: StockAdjustmentDto,
    @Req() request: Request & { user: { id: string } }
  ) {
    return this.inventory.adjustStock(body, request.user.id);
  }
}
