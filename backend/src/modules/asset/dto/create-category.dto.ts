import { IsNotEmpty, IsString, IsOptional, IsNumber, IsObject } from 'class-validator';

export class CreateAssetCategoryDTO {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  useful_life?: number;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;
}

export class UpdateAssetCategoryDTO {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  useful_life?: number;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsObject()
  attributes?: Record<string, any>;
}
