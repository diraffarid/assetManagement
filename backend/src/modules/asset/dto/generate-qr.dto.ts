import { IsUUID, IsNotEmpty } from 'class-validator';

export class GenerateQRCodeDTO {
  @IsUUID()
  @IsNotEmpty()
  asset_id: string;
}
