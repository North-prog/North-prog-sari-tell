import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma.service.js";

type ProductQuery = {
  page?: string;
  limit?: string;
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
};

function positiveInteger(value: string | undefined, fallback: number, max: number): number {
  if (value === undefined || value === "") return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new BadRequestException("Pagination values must be positive integers");
  }
  return Math.min(parsed, max);
}

function priceValue(value: string | undefined): bigint | undefined {
  if (value === undefined || value === "") return undefined;
  if (!/^\d+$/.test(value)) throw new BadRequestException("Prices must be non-negative integer amounts in IRR");
  return BigInt(value);
}

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async getCategories() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        parentId: true,
        sortOrder: true
      }
    });
  }

  async getBrands() {
    return this.prisma.brand.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, logoUrl: true }
    });
  }

  async getProducts(query: ProductQuery) {
    const page = positiveInteger(query.page, 1, 1_000_000);
    const limit = positiveInteger(query.limit, 20, 100);
    const minPrice = priceValue(query.minPrice);
    const maxPrice = priceValue(query.maxPrice);
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new BadRequestException("minPrice cannot be greater than maxPrice");
    }

    const where: Prisma.ProductWhereInput = {
      status: "ACTIVE",
      ...(query.q?.trim()
        ? {
            OR: [
              { name: { contains: query.q.trim(), mode: "insensitive" } },
              { shortDescription: { contains: query.q.trim(), mode: "insensitive" } },
              { brand: { name: { contains: query.q.trim(), mode: "insensitive" } } }
            ]
          }
        : {}),
      ...(query.category ? { category: { slug: query.category, isActive: true } } : {}),
      ...(query.brand ? { brand: { slug: query.brand, isActive: true } } : {}),
      ...(minPrice !== undefined || maxPrice !== undefined
        ? {
            variants: {
              some: {
                isActive: true,
                sellingPrice: {
                  ...(minPrice !== undefined ? { gte: minPrice } : {}),
                  ...(maxPrice !== undefined ? { lte: maxPrice } : {})
                }
              }
            }
          }
        : {})
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      query.sort === "price_asc"
        ? { variants: { _count: "asc" } }
        : query.sort === "price_desc"
          ? { createdAt: "desc" }
          : query.sort === "name"
            ? { name: "asc" }
            : { publishedAt: "desc" };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
        select: {
          id: true,
          name: true,
          slug: true,
          shortDescription: true,
          isFeatured: true,
          publishedAt: true,
          category: { select: { name: true, slug: true } },
          brand: { select: { name: true, slug: true, logoUrl: true } },
          media: {
            orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
            take: 4,
            select: { type: true, url: true, altText: true, isPrimary: true }
          },
          variants: {
            where: { isActive: true },
            orderBy: { sellingPrice: "asc" },
            take: 1,
            select: { title: true, sellingPrice: true, compareAtPrice: true, currency: true }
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
          sellingPrice: variant.sellingPrice.toString(),
          compareAtPrice: variant.compareAtPrice?.toString() ?? null
        }))
      })),
      meta: { page, limit, total, pageCount: Math.ceil(total / limit) }
    };
  }

  async getProductBySlug(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        description: true,
        publishedAt: true,
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true, slug: true, logoUrl: true } },
        media: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
          select: { type: true, url: true, altText: true, isPrimary: true }
        },
        variants: {
          where: { isActive: true },
          orderBy: { sellingPrice: "asc" },
          select: {
            id: true,
            title: true,
            optionValues: true,
            sellingPrice: true,
            compareAtPrice: true,
            currency: true,
            media: {
              orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }],
              select: { url: true, altText: true, isPrimary: true }
            }
          }
        },
        attributeValues: {
          select: {
            value: true,
            definition: { select: { key: true, label: true, unit: true, sortOrder: true } }
          }
        }
      }
    });

    if (!product) throw new NotFoundException("Product not found");

    return {
      ...product,
      variants: product.variants.map((variant) => ({
        ...variant,
        sellingPrice: variant.sellingPrice.toString(),
        compareAtPrice: variant.compareAtPrice?.toString() ?? null
      }))
    };
  }
}
