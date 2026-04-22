import { Injectable } from '@nestjs/common';
import { DataSource, Repository, ILike, IsNull } from 'typeorm';
import { Asset, AssetStatus } from '../entities/asset.entity';
import { QueryAssetDTO } from '../dto/query-asset.dto';

@Injectable()
export class AssetRepository extends Repository<Asset> {
  constructor(private dataSource: DataSource) {
    super(Asset, dataSource.createEntityManager());
  }

  async findAssetsByCompany(
    tenant_id: string,
    company_id: string,
    query: QueryAssetDTO,
  ) {
    const { page = 1, limit = 20, category_id, status, search } = query;
    const skip = (page - 1) * limit;

    const queryBuilder = this.createQueryBuilder('asset')
      .where('asset.tenant_id = :tenant_id', { tenant_id })
      .where('asset.company_id = :company_id', { company_id })
      .andWhere('asset.deleted_at IS NULL');

    if (category_id) {
      queryBuilder.andWhere('asset.category_id = :category_id', { category_id });
    }

    if (status) {
      queryBuilder.andWhere('asset.status = :status', { status });
    }

    if (search) {
      queryBuilder.andWhere(
        '(asset.asset_code ILIKE :search OR asset.asset_name ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder
      .leftJoinAndSelect('asset.category', 'category')
      .leftJoinAndSelect('asset.tags', 'tags')
      .leftJoinAndSelect('asset.media', 'media')
      .orderBy('asset.created_at', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByAssetCode(
    tenant_id: string,
    asset_code: string,
  ): Promise<Asset | null> {
    return this.findOne({
      where: {
        tenant_id,
        asset_code,
        deleted_at: IsNull(),
      },
    });
  }

  async findById(
    tenant_id: string,
    company_id: string,
    id: string,
  ): Promise<Asset | null> {
    return this.findOne({
      where: {
        id,
        tenant_id,
        company_id,
        deleted_at: IsNull(),
      },
      relations: ['category', 'tags', 'media'],
    });
  }

  async softDeleteAsset(id: string): Promise<void> {
    await this.update({ id }, { deleted_at: new Date() });
  }

  async generateAssetCode(category: string, sequence: number): Promise<string> {
    const timestamp = Date.now();
    return `${category}-${timestamp}-${sequence}`;
  }
}
