import { IsBoolean, IsIn, IsInt, IsObject, IsOptional, IsString, IsUrl, Length, Matches, Min } from "class-validator";

export class CreateBrandDto {
  @IsString() @Length(1, 100) name!: string;
  @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug!: string;
  @IsOptional() @IsUrl({ require_protocol: true }) logoUrl?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class UpdateBrandDto {
  @IsOptional() @IsString() @Length(1, 100) name?: string;
  @IsOptional() @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug?: string;
  @IsOptional() @IsUrl({ require_protocol: true }) logoUrl?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CreateCategoryDto {
  @IsString() @Length(1, 100) name!: string;
  @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsUrl({ require_protocol: true }) imageUrl?: string;
  @IsOptional() @IsString() parentId?: string;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class UpdateCategoryDto {
  @IsOptional() @IsString() @Length(1, 100) name?: string;
  @IsOptional() @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsUrl({ require_protocol: true }) imageUrl?: string;
  @IsOptional() @IsString() parentId?: string | null;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CreateProductDto {
  @IsString() categoryId!: string;
  @IsOptional() @IsString() brandId?: string;
  @IsString() @Length(1, 180) name!: string;
  @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug!: string;
  @IsOptional() @IsString() shortDescription?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
}

export class UpdateProductDto {
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @IsString() brandId?: string | null;
  @IsOptional() @IsString() @Length(1, 180) name?: string;
  @IsOptional() @IsString() @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) slug?: string;
  @IsOptional() @IsString() shortDescription?: string | null;
  @IsOptional() @IsString() description?: string | null;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsIn(["DRAFT", "ACTIVE", "ARCHIVED"]) status?: "DRAFT" | "ACTIVE" | "ARCHIVED";
}

export class CreateVariantDto {
  @IsString() @Length(1, 80) sku!: string;
  @IsString() @Length(1, 120) title!: string;
  @IsString() @Matches(/^\d+$/) sellingPrice!: string;
  @IsOptional() @IsString() @Matches(/^\d+$/) purchasePrice?: string;
  @IsOptional() @IsString() @Matches(/^\d+$/) compareAtPrice?: string;
  @IsOptional() @IsString() barcode?: string;
  @IsOptional() @IsObject() optionValues?: Record<string, unknown>;
  @IsOptional() @IsInt() @Min(0) weightGrams?: number;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class UpdateVariantDto {
  @IsOptional() @IsString() @Length(1, 80) sku?: string;
  @IsOptional() @IsString() @Length(1, 120) title?: string;
  @IsOptional() @IsString() @Matches(/^\d+$/) sellingPrice?: string;
  @IsOptional() @IsString() @Matches(/^\d+$/) purchasePrice?: string;
  @IsOptional() @IsString() @Matches(/^\d+$/) compareAtPrice?: string | null;
  @IsOptional() @IsString() barcode?: string | null;
  @IsOptional() @IsObject() optionValues?: Record<string, unknown> | null;
  @IsOptional() @IsInt() @Min(0) weightGrams?: number | null;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CreateMediaDto {
  @IsIn(["IMAGE", "VIDEO"]) type!: "IMAGE" | "VIDEO";
  @IsUrl({ require_protocol: true }) url!: string;
  @IsOptional() @IsString() altText?: string;
  @IsOptional() @IsString() variantId?: string;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @IsOptional() @IsBoolean() isPrimary?: boolean;
}
