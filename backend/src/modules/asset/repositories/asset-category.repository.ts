import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AssetCategory } from '../entities/asset-category.entity';

@Injectable()
export class AssetCategoryRepository extends Repository<AssetCategory> {
  constructor(private dataSource: DataSource) {
    super(AssetCategory, dataSource.createEntityManager());
  }

  async findByTenant(tenant_id: string): Promise<AssetCategory[]> {
    return this.find({
      where: { tenant_id },
      order: { name: 'ASC' },
    });
  }

  async findCategoryById(
    tenant_id: string,
    id: string,
  ): Promise<AssetCategory | null> {
    return this.findOne({
      where: { id, tenant_id },
    });
  }
}
