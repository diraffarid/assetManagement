import {
  IsString,
  IsUUID,
  IsOptional,
  IsEnum,
  MinLength,
  MaxLength,
} from 'class-validator';
import { AssetStatus } from '../entities/asset.entity';

export class UpdateAssetDTO {
  @IsString()
  @IsOptional()
  @MinLength(3)
  @MaxLength(255)
  asset_name?: string;

  @IsUUID()
  @IsOptional()
  category_id?: string;

  @IsUUID()
  @IsOptional()
  location_id?: string;

  @IsEnum(AssetStatus)
  @IsOptional()
  status?: AssetStatus;

  @IsUUID()
  @IsOptional()
  parent_asset_id?: string;

  @IsOptional()
  metadata?: Record<string, any>;
}
