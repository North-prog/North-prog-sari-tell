import { IsInt, IsOptional, IsString, Length, Max, Min, NotEquals } from "class-validator";

export class CreateWarehouseDto {
  @IsString() @Length(2, 30) code!: string;
  @IsString() @Length(2, 100) name!: string;
  @IsOptional() @IsString() address?: string;
}

export class StockAdjustmentDto {
  @IsString() warehouseId!: string;
  @IsString() variantId!: string;
  @IsInt() @NotEquals(0) @Min(-2147483647) @Max(2147483647) quantityDelta!: number;
  @IsOptional() @IsString() @Length(1, 500) note?: string;
}
