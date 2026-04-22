import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AssetMedia } from '../entities/asset-media.entity';

@Injectable()
export class AssetMediaRepository extends Repository<AssetMedia> {
  constructor(private dataSource: DataSource) {
    super(AssetMedia, dataSource.createEntityManager());
  }

  async findByAssetId(asset_id: string): Promise<AssetMedia[]> {
    return this.find({
      where: { asset_id },
      order: { created_at: 'DESC' },
    });
  }

  async deleteMedia(id: string): Promise<void> {
    await this.delete(id);
  }
}
