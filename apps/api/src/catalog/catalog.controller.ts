import { Controller, Get, Param, Query } from "@nestjs/common";
import { CatalogService } from "./catalog.service.js";

@Controller("catalog")
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get("categories")
  getCategories() {
    return this.catalog.getCategories();
  }

  @Get("brands")
  getBrands() {
    return this.catalog.getBrands();
  }

  @Get("products")
  getProducts(
    @Query("page") page?: string,
    @Query("limit") limit?: string,
    @Query("q") q?: string,
    @Query("category") category?: string,
    @Query("brand") brand?: string,
    @Query("minPrice") minPrice?: string,
    @Query("maxPrice") maxPrice?: string,
    @Query("sort") sort?: string
  ) {
    return this.catalog.getProducts({ page, limit, q, category, brand, minPrice, maxPrice, sort });
  }

  @Get("products/:slug")
  getProduct(@Param("slug") slug: string) {
    return this.catalog.getProductBySlug(slug);
  }
}
