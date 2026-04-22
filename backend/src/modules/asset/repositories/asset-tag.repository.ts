import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AssetTag } from '../entities/asset-tag.entity';

@Injectable()
export class AssetTagRepository extends Repository<AssetTag> {
  constructor(private dataSource: DataSource) {
    super(AssetTag, dataSource.createEntityManager());
  }

  async findByQRCode(qr_code: string): Promise<AssetTag | null> {
    return this.findOne({
      where: { qr_code },
      relations: ['asset'],
    });
  }

  async findByAssetId(asset_id: string): Promise<AssetTag[]> {
    return this.find({
      where: { asset_id },
    });
  }
}
