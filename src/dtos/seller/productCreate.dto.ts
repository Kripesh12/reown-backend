import {
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsArray,
  ArrayNotEmpty,
  Min,
} from "class-validator";
import { Transform } from "class-transformer";
import { ProductCondition, ProductStatus } from "../../models/Products";

export class ProductCreateDto {
  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  title!: string;

  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  description!: string;

  @IsNumber()
  @Transform(({ value }) => {
    if (typeof value === "string") {
      const num = parseFloat(value);
      return isNaN(num) ? value : num;
    }
    return value;
  })
  price!: number;

  @IsString()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  location!: string;

  @IsEnum(ProductCondition)
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value
  )
  condition!: ProductCondition;

  @IsEnum(ProductStatus)
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value
  )
  status!: ProductStatus;

  @IsNumber()
  @Transform(({ value }) => {
    if (typeof value === "string") {
      const num = parseFloat(value);
      return isNaN(num) ? value : num;
    }
    return value;
  })
  latitude!: number;

  @IsNumber()
  @Transform(({ value }) => {
    if (typeof value === "string") {
      const num = parseFloat(value);
      return isNaN(num) ? value : num;
    }
    return value;
  })
  longitude!: number;

  @IsArray()
  @ArrayNotEmpty()
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
      if (value.startsWith("[") && value.endsWith("]")) {
        try {
          return JSON.parse(value);
        } catch {
          return [value];
        }
      }
      return value.includes(",")
        ? value.split(",").map((s) => s.trim())
        : [value];
    }

    return value;
  })
  category!: string[];

  images?: Express.Multer.File[];
}

export class ProductUpdateDto {
  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  title?: string;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  description?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  @Transform(({ value }) => {
    if (typeof value === "string") {
      const num = parseFloat(value);
      return isNaN(num) ? value : num;
    }
    return value;
  })
  price?: number;

  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  location?: string;

  @IsEnum(ProductCondition)
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value
  )
  condition?: ProductCondition;

  @IsEnum(ProductStatus)
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === "string" ? value.trim().toLowerCase() : value
  )
  status?: ProductStatus;

  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === "string") {
      const num = parseFloat(value);
      return isNaN(num) ? value : num;
    }
    return value;
  })
  latitude?: number;

  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === "string") {
      const num = parseFloat(value);
      return isNaN(num) ? value : num;
    }
    return value;
  })
  longitude?: number;

  @IsArray()
  @IsOptional()
  @ArrayNotEmpty()
  @Transform(({ value }) => {
    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
      if (value.startsWith("[") && value.endsWith("]")) {
        try {
          return JSON.parse(value);
        } catch {
          return [value];
        }
      }
      return value.includes(",")
        ? value.split(",").map((s) => s.trim())
        : [value];
    }

    return value;
  })
  category?: string[];

  images?: Express.Multer.File[];
}
