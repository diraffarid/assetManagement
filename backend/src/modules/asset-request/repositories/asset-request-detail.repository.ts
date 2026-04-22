import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AssetRequestDetail } from '../entities/asset-request-detail.entity';

@Injectable()
export class AssetRequestDetailRepository extends Repository<AssetRequestDetail> {
  constructor(private dataSource: DataSource) {
    super(AssetRequestDetail, dataSource.createEntityManager());
  }

  async findByRequestId(request_id: string): Promise<AssetRequestDetail[]> {
    return this.find({
      where: { request_id },
      order: { created_at: 'ASC' },
    });
  }

  async findByRequestIdWithProcurement(
    request_id: string,
  ): Promise<AssetRequestDetail[]> {
    return this.find({
      where: { request_id },
      relations: ['procurement_links'],
      order: { created_at: 'ASC' },
    });
  }

  async findByCategory(category_id: string): Promise<AssetRequestDetail[]> {
    return this.find({
      where: { category_id },
      order: { created_at: 'DESC' },
    });
  }

  async findByIdWithProcurement(
    id: string,
  ): Promise<AssetRequestDetail | null> {
    return this.findOne({
      where: { id },
      relations: ['procurement_links'],
    });
  }

  async getTotalQtyByRequest(request_id: string): Promise<number> {
    const result = await this.createQueryBuilder('detail')
      .select('SUM(detail.qty)', 'total')
      .where('detail.request_id = :request_id', { request_id })
      .getRawOne();

    return parseInt(result.total) || 0;
  }

  async getTotalEstimatedCost(request_id: string): Promise<number> {
    const result = await this.createQueryBuilder('detail')
      .select('SUM(detail.estimated_price * detail.qty)', 'total')
      .where('detail.request_id = :request_id', { request_id })
      .getRawOne();

    return parseFloat(result.total) || 0;
  }

  async getTotalFulfilledQty(request_id: string): Promise<number> {
    const result = await this.createQueryBuilder('detail')
      .select('SUM(detail.fulfilled_qty)', 'total')
      .where('detail.request_id = :request_id', { request_id })
      .getRawOne();

    return parseInt(result.total) || 0;
  }

  async checkPartialFulfillment(request_id: string): Promise<boolean> {
    const total = await this.getTotalQtyByRequest(request_id);
    const fulfilled = await this.getTotalFulfilledQty(request_id);

    return fulfilled > 0 && fulfilled < total;
  }

  async updateFulfilledQty(
    id: string,
    fulfilled_qty: number,
  ): Promise<AssetRequestDetail | null> {
    await this.update(id, { fulfilled_qty });
    return this.findOneBy({ id });
  }

  async deleteByRequestId(request_id: string): Promise<void> {
    await this.delete({ request_id });
  }
}
