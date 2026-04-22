import {
  IsOptional,
  IsString,
  IsUUID,
  IsNumber,
  Min,
  Max,
  IsEnum,
} from 'class-validator';
import { RequestStatus, ApprovalStatus } from '../entities/asset-request.entity';
import { Transform } from 'class-transformer';

export class QueryAssetRequestDTO {
  @IsOptional()
  @IsEnum(RequestStatus)
  status?: RequestStatus;

  @IsOptional()
  @IsEnum(ApprovalStatus)
  approval_status?: ApprovalStatus;

  @IsOptional()
  @IsUUID()
  requester_id?: string;

  @IsOptional()
  @IsString()
  business_unit?: string;

  @IsOptional()
  @IsString()
  search?: string; // Search by request_no

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => (typeof value === 'string' ? parseInt(value) : value))
  page: number = 1;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => (typeof value === 'string' ? parseInt(value) : value))
  limit: number = 10;

  @IsOptional()
  @IsString()
  sort?: string; // e.g., 'created_at:DESC'
}
