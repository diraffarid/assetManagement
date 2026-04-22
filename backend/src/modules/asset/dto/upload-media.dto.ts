import { IsEnum, IsOptional, IsString } from 'class-validator';
import { MediaType } from '../entities/asset-media.entity';

export class UploadMediaDTO {
  @IsEnum(MediaType)
  @IsOptional()
  type?: MediaType;

  @IsString()
  @IsOptional()
  uploaded_by?: string;
}
