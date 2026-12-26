import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import { CreateWarehouseDto, StockAdjustmentDto } from "./inventory.dto.js";

@Injectable()
export class AdminInventoryService {
  constructor(private readonly prisma: PrismaService) {}

  listWarehouses() {
    return this.prisma.warehouse.findMany({
      orderBy: { name: "asc" },
      select: { id: true, code: true, name: true, address: true, isActive: true, createdAt: true }
    });
  }

  createWarehouse(dto: CreateWarehouseDto) {
    return this.prisma.warehouse.create({
      data: { code: dto.code.trim().toUpperCase(), name: dto.name.trim(), address: dto.address?.trim() }
    });
  }

  async listLevels(query: { page?: string; limit?: string; warehouseId?: string; variantId?: string }) {
    const pageValue = Number(query.page ?? 1);
    const limitValue = Number(query.limit ?? 25);
    const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 1_000_000) : 1;
    const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 100) : 25;
    const where: Prisma.InventoryLevelWhereInput = {
      ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
      ...(query.variantId ? { variantId: query.variantId } : {})
    };
    const [levels, total] = await this.prisma.$transaction([
      this.prisma.inventoryLevel.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy: { updatedAt: "desc" },
        select: {
          id: true, onHand: true, reservedQuantity: true, updatedAt: true,
          warehouse: { select: { id: true, code: true, name: true } },
          variant: { select: { id: true, sku: true, title: true, product: { select: { id: true, name: true, slug: true } } } }
        }
      }),
      this.prisma.inventoryLevel.count({ where })
    ]);
    return {
      data: levels.map((level) => ({ ...level, availableQuantity: level.onHand - level.reservedQuantity })),
      meta: { page, limit, total, pageCount: Math.ceil(total / limit) }
    };
  }

  async listMovements(query: { page?: string; limit?: string; warehouseId?: string; variantId?: string }) {
    const pageValue = Number(query.page ?? 1);
    const limitValue = Number(query.limit ?? 25);
    const page = Number.isSafeInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 1_000_000) : 1;
    const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? Math.min(limitValue, 100) : 25;
    const where: Prisma.StockMovementWhereInput = {
      ...(query.warehouseId ? { warehouseId: query.warehouseId } : {}),
      ...(query.variantId ? { variantId: query.variantId } : {})
    };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.stockMovement.findMany({
        where, skip: (page - 1) * limit, take: limit, orderBy: { createdAt: "desc" },
        include: {
          warehouse: { select: { id: true, code: true, name: true } },
          variant: { select: { id: true, sku: true, title: true, product: { select: { id: true, name: true, slug: true } } } }
        }
      }),
      this.prisma.stockMovement.count({ where })
    ]);
    return { data, meta: { page, limit, total, pageCount: Math.ceil(total / limit) } };
  }

  async adjustStock(dto: StockAdjustmentDto, actorId: string) {
    if (!Number.isSafeInteger(dto.quantityDelta) || dto.quantityDelta === 0) {
      throw new BadRequestException("quantityDelta must be a non-zero integer");
    }

    return this.prisma.$transaction(async (tx) => {
      const [warehouse, variant] = await Promise.all([
        tx.warehouse.findFirst({ where: { id: dto.warehouseId, isActive: true }, select: { id: true } }),
        tx.productVariant.findUnique({ where: { id: dto.variantId }, select: { id: true } })
      ]);
      if (!warehouse) throw new NotFoundException("Active warehouse not found");
      if (!variant) throw new NotFoundException("Product variant not found");

      const unique = { warehouseId_variantId: { warehouseId: dto.warehouseId, variantId: dto.variantId } };
      await tx.inventoryLevel.upsert({
        where: unique,
        create: { warehouseId: dto.warehouseId, variantId: dto.variantId, onHand: 0, reservedQuantity: 0 },
        update: {}
      });

      const lockedRows = await tx.$queryRaw<Array<{ onHand: number; reservedQuantity: number }>>\`
        SELECT "onHand", "reservedQuantity"
        FROM "InventoryLevel"
        WHERE "warehouseId" = \$\{dto.warehouseId} AND "variantId" = \$\{dto.variantId}
        FOR UPDATE
      \`;
      const current = lockedRows[0];
      if (!current) throw new NotFoundException("Inventory level could not be initialized");

      const nextOnHand = current.onHand + dto.quantityDelta;
      if (nextOnHand < current.reservedQuantity) {
        throw new BadRequestException("Adjustment would reduce physical stock below reserved stock");
      }
      if (nextOnHand > 2147483647 || nextOnHand < 0) {
        throw new BadRequestException("Resulting stock quantity is outside the supported range");
      }

      const level = await tx.inventoryLevel.update({ where: unique, data: { onHand: nextOnHand } });
      const movement = await tx.stockMovement.create({
        data: {
          warehouseId: dto.warehouseId,
          variantId: dto.variantId,
          type: "ADJUSTMENT",
          quantityDelta: dto.quantityDelta,
          referenceType: "MANUAL_ADJUSTMENT",
          note: dto.note?.trim(),
          createdById: actorId
        }
      });
      return {
        level: {
          id: level.id, warehouseId: level.warehouseId, variantId: level.variantId,
          onHand: level.onHand, reservedQuantity: level.reservedQuantity,
          availableQuantity: level.onHand - level.reservedQuantity
        },
        movement
      };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted });
  }
}
