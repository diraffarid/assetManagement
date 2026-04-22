import { Injectable } from '@nestjs/common';
import { DataSource, Repository, SelectQueryBuilder } from 'typeorm';
import { AssetRequest, RequestStatus, ApprovalStatus } from '../entities/asset-request.entity';
import { QueryAssetRequestDTO } from '../dto';

@Injectable()
export class AssetRequestRepository extends Repository<AssetRequest> {
  constructor(private dataSource: DataSource) {
    super(AssetRequest, dataSource.createEntityManager());
  }

  async findByTenant(
    tenant_id: string,
    company_id: string,
    query: QueryAssetRequestDTO,
  ): Promise<{ data: AssetRequest[]; total: number }> {
    const qb = this.createQueryBuilder('req')
      .where('req.tenant_id = :tenant_id', { tenant_id })
      .andWhere('req.company_id = :company_id', { company_id });

    // Apply filters
    if (query.status) {
      qb.andWhere('req.status = :status', { status: query.status });
    }

    if (query.approval_status) {
      qb.andWhere('req.approval_status = :approval_status', {
        approval_status: query.approval_status,
      });
    }

    if (query.requester_id) {
      qb.andWhere('req.requester_id = :requester_id', {
        requester_id: query.requester_id,
      });
    }

    if (query.business_unit) {
      qb.andWhere('req.business_unit = :business_unit', {
        business_unit: query.business_unit,
      });
    }

    if (query.search) {
      qb.andWhere('req.request_no ILIKE :search', {
        search: `%${query.search}%`,
      });
    }

    // Apply sorting
    const sortField = query.sort ? query.sort.split(':')[0] : 'created_at';
    const sortOrder = query.sort ? query.sort.split(':')[1] : 'DESC';
    qb.orderBy(`req.${sortField}`, sortOrder as 'ASC' | 'DESC');

    // Get total count before pagination
    const total = await qb.getCount();

    // Apply pagination
    const skip = (query.page - 1) * query.limit;
    qb.skip(skip).take(query.limit);

    const data = await qb.getMany();

    return { data, total };
  }

  async findByIdWithRelations(id: string) {
    return this.findOne({
      where: { id },
      relations: ['details', 'approval_logs', 'procurement_links'],
    });
  }

  async findByRequestNo(
    request_no: string,
    tenant_id: string,
  ): Promise<AssetRequest | null> {
    return this.findOne({
      where: {
        request_no,
        tenant_id,
      },
    });
  }

  async generateRequestNo(tenant_id: string): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');

    const lastRequest = await this.findOne({
      where: { tenant_id },
      order: { created_at: 'DESC' },
    });

    let sequence = 1;
    if (lastRequest) {
      const match = lastRequest.request_no.match(/(\d{8})-(\d+)$/);
      if (match && match[1] === dateStr) {
        sequence = parseInt(match[2]) + 1;
      }
    }

    return `REQ-${dateStr}-${String(sequence).padStart(4, '0')}`;
  }

  async findDraftByRequester(
    tenant_id: string,
    company_id: string,
    requester_id: string,
  ): Promise<AssetRequest[]> {
    return this.find({
      where: {
        tenant_id,
        company_id,
        requester_id,
        status: RequestStatus.DRAFT,
      },
      order: { created_at: 'DESC' },
    });
  }

  async findPendingApproval(tenant_id: string): Promise<AssetRequest[]> {
    return this.find({
      where: {
        tenant_id,
        approval_status: ApprovalStatus.PENDING,
        status: RequestStatus.SUBMITTED,
      },
      relations: ['details'],
      order: { created_at: 'ASC' },
    });
  }

  async findApproved(
    tenant_id: string,
    company_id: string,
  ): Promise<AssetRequest[]> {
    return this.find({
      where: {
        tenant_id,
        company_id,
        status: RequestStatus.APPROVED,
        approval_status: ApprovalStatus.APPROVED,
      },
      relations: ['details', 'procurement_links'],
      order: { approved_at: 'DESC' },
    });
  }

  async countByStatus(
    tenant_id: string,
    status: RequestStatus,
  ): Promise<number> {
    return this.count({
      where: {
        tenant_id,
        status,
      },
    });
  }

  async getTotalEstimatedCost(
    tenant_id: string,
    company_id: string,
    status?: RequestStatus,
  ): Promise<number> {
    const query = this.createQueryBuilder('req')
      .select('SUM(req.total_estimated_cost)', 'total')
      .where('req.tenant_id = :tenant_id', { tenant_id })
      .andWhere('req.company_id = :company_id', { company_id });

    if (status) {
      query.andWhere('req.status = :status', { status });
    }

    const result = await query.getRawOne();
    return parseFloat(result.total) || 0;
  }
}
