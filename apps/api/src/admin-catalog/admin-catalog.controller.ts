import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { PermissionsGuard } from "../auth/permissions.guard.js";
import { RequirePermissions } from "../auth/permissions.decorator.js";
import {
  CreateBrandDto, UpdateBrandDto, CreateCategoryDto, UpdateCategoryDto,
  CreateProductDto, UpdateProductDto, CreateVariantDto, UpdateVariantDto, CreateMediaDto
} from "./catalog.dto.js";
import { AdminCatalogService } from "./admin-catalog.service.js";

@Controller("admin/catalog")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class AdminCatalogController {
  constructor(private readonly catalog: AdminCatalogService) {}

  @Get("products")
  @RequirePermissions("catalog:read")
  listProducts(@Query("page") page?: string, @Query("limit") limit?: string) {
    return this.catalog.listProducts(Number(page ?? 1), Number(limit ?? 25));
  }

  @Post("brands")
  @RequirePermissions("catalog:write")
  createBrand(@Body() body: CreateBrandDto) {
    return this.catalog.createBrand(body);
  }

  @Get("brands")
  @RequirePermissions("catalog:read")
  listBrands() {
    return this.catalog.listBrands();
  }

  @Patch("brands/:id")
  @RequirePermissions("catalog:write")
  updateBrand(@Param("id") id: string, @Body() body: UpdateBrandDto) {
    return this.catalog.updateBrand(id, body);
  }

  @Post("categories")
  @RequirePermissions("catalog:write")
  createCategory(@Body() body: CreateCategoryDto) {
    return this.catalog.createCategory(body);
  }

  @Get("categories")
  @RequirePermissions("catalog:read")
  listCategories() {
    return this.catalog.listCategories();
  }

  @Patch("categories/:id")
  @RequirePermissions("catalog:write")
  updateCategory(@Param("id") id: string, @Body() body: UpdateCategoryDto) {
    return this.catalog.updateCategory(id, body);
  }

  @Post("products")
  @RequirePermissions("catalog:write")
  createProduct(@Body() body: CreateProductDto) {
    return this.catalog.createProduct(body);
  }

  @Patch("products/:id")
  @RequirePermissions("catalog:write")
  updateProduct(@Param("id") id: string, @Body() body: UpdateProductDto) {
    return this.catalog.updateProduct(id, body);
  }

  @Post("products/:id/variants")
  @RequirePermissions("catalog:write")
  createVariant(@Param("id") id: string, @Body() body: CreateVariantDto) {
    return this.catalog.createVariant(id, body);
  }

  @Patch("variants/:id")
  @RequirePermissions("catalog:write")
  updateVariant(@Param("id") id: string, @Body() body: UpdateVariantDto) {
    return this.catalog.updateVariant(id, body);
  }

  @Post("products/:id/media")
  @RequirePermissions("catalog:write")
  createMedia(@Param("id") id: string, @Body() body: CreateMediaDto) {
    return this.catalog.createMedia(id, body);
  }
}
