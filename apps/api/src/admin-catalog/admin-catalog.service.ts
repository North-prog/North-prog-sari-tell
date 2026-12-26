import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";
import {
  CreateBrandDto, UpdateBrandDto, CreateCategoryDto, UpdateCategoryDto,
  CreateProductDto, UpdateProductDto, CreateVariantDto, UpdateVariantDto, CreateMediaDto
} from "./catalog.dto.js";

@Injectable()
export class AdminCatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async listProducts(page = 1, limit = 25) {
    const safePage = Number.isSafeInteger(page) && page > 0 ? Math.min(page, 1_000_000) : 1;
    const safeLimit = Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, 100) : 25;
    const where: Prisma.ProductWhereInput = {};
    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where, skip: (safePage - 1) * safeLimit, take: safeLimit,
        orderBy: { updatedAt: "desc" },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          brand: { select: { id: true, name: true, slug: true } },
          media: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
          variants: {
            orderBy: { createdAt: "asc" },
            select: { id: true, sku: true, barcode: true, title: true, purchasePrice: true, sellingPrice: true, compareAtPrice: true, currency: true, isActive: true, optionValues: true }
          }
        }
      }),
      this.prisma.product.count({ where })
    ]);
    return {
      data: items.map((item) => ({
        ...item,
        variants: item.variants.map((variant) => ({
          ...variant,
          purchasePrice: variant.purchasePrice.toString(),
          sellingPrice: variant.sellingPrice.toString(),
          compareAtPrice: variant.compareAtPrice?.toString() ?? null
        }))
      })),
      meta: { page: safePage, limit: safeLimit, total, pageCount: Math.ceil(total / safeLimit) }
    };
  }

  createBrand(dto: CreateBrandDto) {
    return this.prisma.brand.create({ data: dto });
  }

  async updateBrand(id: string, dto: UpdateBrandDto) {
    await this.ensureBrand(id);
    return this.prisma.brand.update({ where: { id }, data: dto });
  }

  listBrands() {
    return this.prisma.brand.findMany({ orderBy: { name: "asc" } });
  }

  createCategory(dto: CreateCategoryDto) {
    return this.prisma.category.create({ data: dto });
  }

  async updateCategory(id: string, dto: UpdateCategoryDto) {
    await this.ensureCategory(id);
    if (dto.parentId !== undefined) {
      if (dto.parentId === id) throw new BadRequestException("A category cannot be its own parent");
      if (dto.parentId !== null) await this.ensureCategory(dto.parentId);
    }
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  listCategories() {
    return this.prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { parent: { select: { id: true, name: true } } }
    });
  }

  async createProduct(dto: CreateProductDto) {
    await this.ensureCategory(dto.categoryId);
    if (dto.brandId) await this.ensureBrand(dto.brandId);
    return this.prisma.product.create({
      data: {
        categoryId: dto.categoryId,
        brandId: dto.brandId,
        name: dto.name,
        slug: dto.slug,
        shortDescription: dto.shortDescription,
        description: dto.description,
        isFeatured: dto.isFeatured ?? false,
        status: "DRAFT"
      }
    });
  }

  async updateProduct(id: string, dto: UpdateProductDto) {
    const current = await this.prisma.product.findUnique({ where: { id } });
    if (!current) throw new NotFoundException("Product not found");
    if (dto.categoryId) await this.ensureCategory(dto.categoryId);
    if (dto.brandId) await this.ensureBrand(dto.brandId);
    if (dto.status === "ACTIVE") {
      const activeVariants = await this.prisma.productVariant.count({
        where: { productId: id, isActive: true }
      });
      if (activeVariants === 0) {
        throw new BadRequestException("Add at least one active variant before publishing a product");
      }
    }
    const data: Prisma.ProductUpdateInput = {
      ...(dto.categoryId !== undefined ? { category: { connect: { id: dto.categoryId } } } : {}),
      ...(dto.brandId !== undefined ? (dto.brandId === null ? { brand: { disconnect: true } } : { brand: { connect: { id: dto.brandId } } }) : {}),
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
      ...(dto.shortDescription !== undefined ? { shortDescription: dto.shortDescription } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
      ...(dto.status !== undefined ? {
        status: dto.status,
        publishedAt: dto.status === "ACTIVE" ? (current.publishedAt ?? new Date()) : null
      } : {})
    };
    return this.prisma.product.update({ where: { id }, data });
  }

  async createVariant(productId: string, dto: CreateVariantDto) {
    await this.ensureProduct(productId);
    return this.prisma.productVariant.create({
      data: {
        productId,
        sku: dto.sku,
        title: dto.title,
        sellingPrice: BigInt(dto.sellingPrice),
        purchasePrice: dto.purchasePrice === undefined ? 0n : BigInt(dto.purchasePrice),
        compareAtPrice: dto.compareAtPrice === undefined ? null : BigInt(dto.compareAtPrice),
        barcode: dto.barcode,
        ...(dto.optionValues !== undefined ? { optionValues: dto.optionValues as Prisma.InputJsonValue } : {}),
        weightGrams: dto.weightGrams,
        isActive: dto.isActive ?? true
      }
    });
  }

  async updateVariant(id: string, dto: UpdateVariantDto) {
    const current = await this.prisma.productVariant.findUnique({
      where: { id }, include: { product: { select: { status: true } } }
    });
    if (!current) throw new NotFoundException("Variant not found");
    if (dto.isActive === false && current.isActive && current.product.status === "ACTIVE") {
      const otherActiveVariants = await this.prisma.productVariant.count({
        where: { productId: current.productId, isActive: true, id: { not: id } }
      });
      if (otherActiveVariants === 0) {
        throw new BadRequestException("An active product must retain at least one active variant");
      }
    }
    return this.prisma.productVariant.update({
      where: { id },
      data: {
        ...(dto.sku !== undefined ? { sku: dto.sku } : {}),
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.sellingPrice !== undefined ? { sellingPrice: BigInt(dto.sellingPrice) } : {}),
        ...(dto.purchasePrice !== undefined ? { purchasePrice: BigInt(dto.purchasePrice) } : {}),
        ...(dto.compareAtPrice !== undefined ? { compareAtPrice: dto.compareAtPrice === null ? null : BigInt(dto.compareAtPrice) } : {}),
        ...(dto.barcode !== undefined ? { barcode: dto.barcode } : {}),
        ...(dto.optionValues !== undefined ? { optionValues: dto.optionValues === null ? Prisma.DbNull : dto.optionValues as Prisma.InputJsonValue } : {}),
        ...(dto.weightGrams !== undefined ? { weightGrams: dto.weightGrams } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {})
      }
    });
  }

  async createMedia(productId: string, dto: CreateMediaDto) {
    await this.ensureProduct(productId);
    if (dto.variantId) {
      const variant = await this.prisma.productVariant.findFirst({ where: { id: dto.variantId, productId } });
      if (!variant) throw new BadRequestException("Variant does not belong to this product");
    }
    return this.prisma.$transaction(async (tx) => {
      if (dto.isPrimary) {
        await tx.productMedia.updateMany({
          where: { productId, variantId: dto.variantId ?? null },
          data: { isPrimary: false }
        });
      }
      return tx.productMedia.create({
        data: {
          productId,
          variantId: dto.variantId,
          type: dto.type,
          url: dto.url,
          altText: dto.altText,
          sortOrder: dto.sortOrder ?? 0,
          isPrimary: dto.isPrimary ?? false
        }
      });
    });
  }

  private async ensureBrand(id: string) {
    const found = await this.prisma.brand.findUnique({ where: { id } });
    if (!found) throw new NotFoundException("Brand not found");
    return found;
  }

  private async ensureCategory(id: string) {
    const found = await this.prisma.category.findUnique({ where: { id } });
    if (!found) throw new NotFoundException("Category not found");
    return found;
  }

  private async ensureProduct(id: string) {
    const found = await this.prisma.product.findUnique({ where: { id } });
    if (!found) throw new NotFoundException("Product not found");
    return found;
  }
}
