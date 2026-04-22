import {
  IsOptional,
  IsString,
  IsUUID,
  IsNumber,
  Min,
} from 'class-validator';

export class LinkProcurementDTO {
  @IsOptional()
  @IsUUID()
  request_detail_id?: string;

  @IsOptional()
  @IsString()
  external_pr_id?: string;

  @IsOptional()
  @IsString()
  external_po_id?: string;

  @IsOptional()
  @IsString()
  external_gr_id?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty_pr?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty_po?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty_received?: number;

  @IsOptional()
  @IsString()
  remarks?: string;
}

export class UpdateProcurementStatusDTO {
  @IsOptional()
  @IsString()
  external_pr_id?: string;

  @IsOptional()
  @IsString()
  external_po_id?: string;

  @IsOptional()
  @IsString()
  external_gr_id?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty_pr?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty_po?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  qty_received?: number;

  @IsOptional()
  @IsString()
  remarks?: string;
}
