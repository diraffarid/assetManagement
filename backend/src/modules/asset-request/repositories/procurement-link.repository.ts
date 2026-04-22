import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import {
  ProcurementLink,
  ProcurementStatus,
} from '../entities/procurement-link.entity';

@Injectable()
export class ProcurementLinkRepository extends Repository<ProcurementLink> {
  constructor(private dataSource: DataSource) {
    super(ProcurementLink, dataSource.createEntityManager());
  }

  async findByRequestId(request_id: string): Promise<ProcurementLink[]> {
    return this.find({
      where: { request_id },
      relations: ['detail'],
      order: { created_at: 'ASC' },
    });
  }

  async findByRequestDetailId(
    request_detail_id: string,
  ): Promise<ProcurementLink[]> {
    return this.find({
      where: { request_detail_id },
      order: { created_at: 'ASC' },
    });
  }

  async findByExternalPrId(external_pr_id: string): Promise<ProcurementLink | null> {
    return this.findOne({
      where: { external_pr_id },
    });
  }

  async findByExternalPoId(external_po_id: string): Promise<ProcurementLink | null> {
    return this.findOne({
      where: { external_po_id },
    });
  }

  async findByStatus(status: ProcurementStatus): Promise<ProcurementLink[]> {
    return this.find({
      where: { status },
      relations: ['request'],
      order: { created_at: 'DESC' },
    });
  }

  async findByRequestAndStatus(
    request_id: string,
    status: ProcurementStatus,
  ): Promise<ProcurementLink[]> {
    return this.find({
      where: { request_id, status },
      order: { created_at: 'ASC' },
    });
  }

  async findNotStartedByRequest(request_id: string): Promise<ProcurementLink[]> {
    return this.find({
      where: {
        request_id,
        status: ProcurementStatus.NOT_STARTED,
      },
    });
  }

  async findWithPrCreated(request_id: string): Promise<ProcurementLink[]> {
    return this.find({
      where: {
        request_id,
        status: ProcurementStatus.PR_CREATED,
      },
    });
  }

  async findWithPoCreated(request_id: string): Promise<ProcurementLink[]> {
    return this.find({
      where: {
        request_id,
        status: ProcurementStatus.PO_CREATED,
      },
    });
  }

  async findReceived(request_id: string): Promise<ProcurementLink[]> {
    return this.find({
      where: {
        request_id,
        status: ProcurementStatus.RECEIVED,
      },
    });
  }

  async updateStatus(
    id: string,
    status: ProcurementStatus,
    qty?: number,
    external_id?: string,
  ): Promise<ProcurementLink | null> {
    const updates: any = { status };

    if (status === ProcurementStatus.PR_CREATED && external_id) {
      updates.external_pr_id = external_id;
      updates.qty_pr = qty;
      updates.pr_created_at = new Date();
    } else if (status === ProcurementStatus.PO_CREATED && external_id) {
      updates.external_po_id = external_id;
      updates.qty_po = qty;
      updates.po_created_at = new Date();
    } else if (status === ProcurementStatus.RECEIVED) {
      updates.qty_received = qty;
      updates.received_at = new Date();
    }

    await this.update(id, updates);
    return this.findOneBy({ id });
  }

  async countByStatus(
    request_id: string,
    status: ProcurementStatus,
  ): Promise<number> {
    return this.count({
      where: { request_id, status },
    });
  }

  async getTotalQtyPr(request_id: string): Promise<number> {
    const result = await this.createQueryBuilder('link')
      .select('SUM(link.qty_pr)', 'total')
      .where('link.request_id = :request_id', { request_id })
      .getRawOne();

    return parseInt(result.total) || 0;
  }

  async getTotalQtyPo(request_id: string): Promise<number> {
    const result = await this.createQueryBuilder('link')
      .select('SUM(link.qty_po)', 'total')
      .where('link.request_id = :request_id', { request_id })
      .getRawOne();

    return parseInt(result.total) || 0;
  }

  async getTotalQtyReceived(request_id: string): Promise<number> {
    const result = await this.createQueryBuilder('link')
      .select('SUM(link.qty_received)', 'total')
      .where('link.request_id = :request_id', { request_id })
      .getRawOne();

    return parseInt(result.total) || 0;
  }

  async createLink(
    request_id: string,
    request_detail_id?: string,
    external_pr_id?: string,
  ): Promise<ProcurementLink> {
    const link = this.create({
      request_id,
      request_detail_id,
      external_pr_id,
      status: ProcurementStatus.NOT_STARTED,
    });
    return this.save(link);
  }
}
