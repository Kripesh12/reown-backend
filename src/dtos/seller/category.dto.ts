import { IsBoolean, IsOptional, IsString, Length } from "class-validator";

export class CategoryCreateDto {
  @IsString()
  @Length(1, 255)
  name!: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
