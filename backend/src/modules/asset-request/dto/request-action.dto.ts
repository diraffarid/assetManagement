import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class SubmitAssetRequestDTO {
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class ApproveAssetRequestDTO {
  @IsOptional()
  @IsString()
  remarks?: string;
}

export class RejectAssetRequestDTO {
  @IsNotEmpty()
  @IsString()
  remarks: string; // Rejection reason is mandatory
}

export class ReturnAssetRequestDTO {
  @IsNotEmpty()
  @IsString()
  remarks: string; // Return reason is mandatory
}
