import {
  Injectable,
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  AssetRequest,
  RequestStatus,
  ApprovalStatus,
} from '../entities/asset-request.entity';
import { ApprovalLog, ApprovalAction } from '../entities/approval-log.entity';
import { ProcurementLink, ProcurementStatus } from '../entities/procurement-link.entity';
import { AssetRequestRepository } from '../repositories/asset-request.repository';
import { AssetRequestDetailRepository } from '../repositories/asset-request-detail.repository';
import { ApprovalLogRepository } from '../repositories/approval-log.repository';
import { ProcurementLinkRepository } from '../repositories/procurement-link.repository';
import { CreateAssetRequestDTO } from '../dto/create-asset-request.dto';
import { UpdateAssetRequestDTO } from '../dto/update-asset-request.dto';
import { QueryAssetRequestDTO } from '../dto/query-asset-request.dto';
import {
  SubmitAssetRequestDTO,
  ApproveAssetRequestDTO,
  RejectAssetRequestDTO,
  ReturnAssetRequestDTO,
} from '../dto/request-action.dto';

@Injectable()
export class AssetRequestService {
  constructor(
    @InjectRepository(AssetRequestRepository)
    private requestRepository: AssetRequestRepository,
    @InjectRepository(AssetRequestDetailRepository)
    private detailRepository: AssetRequestDetailRepository,
    @InjectRepository(ApprovalLogRepository)
    private approvalLogRepository: ApprovalLogRepository,
    @InjectRepository(ProcurementLinkRepository)
    private procurementLinkRepository: ProcurementLinkRepository,
  ) {}

  /**
   * Create new asset request with line items
   */
  async createRequest(
    tenant_id: string,
    company_id: string,
    requester_id: string,
    dto: CreateAssetRequestDTO,
  ): Promise<AssetRequest> {
    // Validate at least one detail item
    if (!dto.details || dto.details.length === 0) {
      throw new BadRequestException('Request must contain at least one item');
    }

    // Generate unique request number
    const request_no = await this.requestRepository.generateRequestNo(tenant_id);

    // Calculate total estimated cost
    let total_estimated_cost = 0;
    for (const detail of dto.details) {
      total_estimated_cost += detail.estimated_price * detail.qty;
    }

    // Create request header
    const request = this.requestRepository.create({
      tenant_id,
      company_id,
      request_no,
      requester_id,
      status: RequestStatus.DRAFT,
      approval_status: ApprovalStatus.PENDING,
      total_estimated_cost,
      remarks: dto.remarks,
      business_unit: dto.business_unit,
    });

    const savedRequest = await this.requestRepository.save(request);

    // Save all details
    const details = this.detailRepository.create(
      dto.details.map((d) => ({
        request_id: savedRequest.id,
        category_id: d.category_id,
        asset_name: d.asset_name,
        qty: d.qty,
        estimated_price: d.estimated_price,
        specifications: d.specifications,
      })),
    );
    await this.detailRepository.save(details);

    const result = await this.requestRepository.findByIdWithRelations(savedRequest.id);
    if (!result) {
      throw new BadRequestException('Failed to create request');
    }
    return result;
  }

  /**
   * Get request by ID with all relations
   */
  async getRequest(
    id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<AssetRequest> {
    const request = await this.requestRepository.findByIdWithRelations(id);

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.tenant_id !== tenant_id || request.company_id !== company_id) {
      throw new ForbiddenException('Access denied');
    }

    return request;
  }

  /**
   * List requests with filtering and pagination
   */
  async listRequests(
    tenant_id: string,
    company_id: string,
    query: QueryAssetRequestDTO,
  ): Promise<{ data: AssetRequest[]; total: number }> {
    const result = await this.requestRepository.findByTenant(
      tenant_id,
      company_id,
      query,
    );

    return result;
  }

  /**
   * Update request (DRAFT only)
   */
  async updateRequest(
    id: string,
    tenant_id: string,
    company_id: string,
    dto: UpdateAssetRequestDTO,
  ): Promise<AssetRequest> {
    const request = await this.getRequest(id, tenant_id, company_id);

    // Only allow updates in DRAFT status
    if (request.status !== RequestStatus.DRAFT) {
      throw new BadRequestException(
        'Can only update requests in DRAFT status',
      );
    }

    // Update header fields
    const updates: any = {};
    if (dto.remarks !== undefined) updates.remarks = dto.remarks;
    if (dto.business_unit !== undefined) updates.business_unit = dto.business_unit;

    // Recalculate total cost if details changed
    if (dto.details && dto.details.length > 0) {
      // Delete existing details
      await this.detailRepository.deleteByRequestId(id);

      // Create new details
      let total_estimated_cost = 0;
      const newDetails = dto.details.map((d) => {
        const price = d.estimated_price || 0;
        const qty = d.qty || 0;
        total_estimated_cost += price * qty;
        return {
          request_id: id,
          category_id: d.category_id,
          asset_name: d.asset_name,
          qty: qty,
          estimated_price: price,
          specifications: d.specifications,
        };
      });

      await this.detailRepository.save(newDetails);
      updates.total_estimated_cost = total_estimated_cost;
    }

    await this.requestRepository.update(id, updates);
    const result = await this.requestRepository.findByIdWithRelations(id);
    if (!result) {
      throw new BadRequestException('Failed to update request');
    }
    return result;
  }

  /**
   * Submit request for approval
   */
  async submitRequest(
    id: string,
    tenant_id: string,
    company_id: string,
    requester_id: string,
    dto: SubmitAssetRequestDTO,
  ): Promise<AssetRequest> {
    const request = await this.getRequest(id, tenant_id, company_id);

    // Only DRAFT requests can be submitted
    if (request.status !== RequestStatus.DRAFT) {
      throw new BadRequestException('Only DRAFT requests can be submitted');
    }

    // Validate request has details
    const details = await this.detailRepository.findByRequestId(id);
    if (!details || details.length === 0) {
      throw new BadRequestException('Request must have at least one item');
    }

    // Update status
    await this.requestRepository.update(id, {
      status: RequestStatus.SUBMITTED,
      submitted_at: new Date(),
    });

    // Create approval log
    await this.approvalLogRepository.createApprovalLog(
      id,
      requester_id,
      ApprovalAction.SUBMITTED,
      'REQUESTER',
      dto.remarks,
    );

    const result = await this.requestRepository.findByIdWithRelations(id);
    if (!result) {
      throw new BadRequestException('Failed to submit request');
    }
    return result;
  }

  /**
   * Approve request
   */
  async approveRequest(
    id: string,
    tenant_id: string,
    company_id: string,
    approver_id: string,
    approver_role: string,
    dto: ApproveAssetRequestDTO,
  ): Promise<AssetRequest> {
    const request = await this.getRequest(id, tenant_id, company_id);

    // Only SUBMITTED requests can be approved
    if (request.status !== RequestStatus.SUBMITTED) {
      throw new BadRequestException(
        'Only SUBMITTED requests can be approved',
      );
    }

    // Update status
    await this.requestRepository.update(id, {
      status: RequestStatus.APPROVED,
      approval_status: ApprovalStatus.APPROVED,
      approved_at: new Date(),
      approved_by: approver_id,
    });

    // Create approval log
    await this.approvalLogRepository.createApprovalLog(
      id,
      approver_id,
      ApprovalAction.APPROVED,
      approver_role,
      dto.remarks,
    );

    const result = await this.requestRepository.findByIdWithRelations(id);
    if (!result) {
      throw new BadRequestException('Failed to approve request');
    }
    return result;
  }

  /**
   * Reject request
   */
  async rejectRequest(
    id: string,
    tenant_id: string,
    company_id: string,
    approver_id: string,
    approver_role: string,
    dto: RejectAssetRequestDTO,
  ): Promise<AssetRequest> {
    const request = await this.getRequest(id, tenant_id, company_id);

    // Only SUBMITTED requests can be rejected
    if (request.status !== RequestStatus.SUBMITTED) {
      throw new BadRequestException('Only SUBMITTED requests can be rejected');
    }

    if (!dto.remarks) {
      throw new BadRequestException('Rejection reason is required');
    }

    // Update status
    await this.requestRepository.update(id, {
      status: RequestStatus.REJECTED,
      approval_status: ApprovalStatus.REJECTED,
    });

    // Create approval log
    await this.approvalLogRepository.createApprovalLog(
      id,
      approver_id,
      ApprovalAction.REJECTED,
      approver_role,
      dto.remarks,
    );

    const result = await this.requestRepository.findByIdWithRelations(id);
    if (!result) {
      throw new BadRequestException('Failed to reject request');
    }
    return result;
  }

  /**
   * Return request for revision
   */
  async returnRequest(
    id: string,
    tenant_id: string,
    company_id: string,
    approver_id: string,
    approver_role: string,
    dto: ReturnAssetRequestDTO,
  ): Promise<AssetRequest> {
    const request = await this.getRequest(id, tenant_id, company_id);

    // Only SUBMITTED requests can be returned
    if (request.status !== RequestStatus.SUBMITTED) {
      throw new BadRequestException(
        'Only SUBMITTED requests can be returned',
      );
    }

    if (!dto.remarks) {
      throw new BadRequestException('Return reason is required');
    }

    // Update status back to DRAFT
    await this.requestRepository.update(id, {
      status: RequestStatus.DRAFT,
      approval_status: ApprovalStatus.PENDING,
    });

    // Create approval log
    await this.approvalLogRepository.createApprovalLog(
      id,
      approver_id,
      ApprovalAction.RETURNED,
      approver_role,
      dto.remarks,
    );

    const result = await this.requestRepository.findByIdWithRelations(id);
    if (!result) {
      throw new BadRequestException('Failed to return request');
    }
    return result;
  }

  /**
   * Link procurement (external system integration)
   */
  async linkProcurement(
    id: string,
    tenant_id: string,
    company_id: string,
    detail_id: string,
    external_pr_id: string,
  ): Promise<ProcurementLink> {
    const request = await this.getRequest(id, tenant_id, company_id);

    // Only APPROVED requests can link procurement
    if (request.status !== RequestStatus.APPROVED) {
      throw new BadRequestException(
        'Only APPROVED requests can link procurement',
      );
    }

    // Verify detail belongs to this request
    const detail = await this.detailRepository.findOne({
      where: { id: detail_id, request_id: id },
    });

    if (!detail) {
      throw new NotFoundException('Request detail not found');
    }

    // Check if link already exists
    const existingLink = await this.procurementLinkRepository.findOne({
      where: { request_detail_id: detail_id },
    });

    if (existingLink) {
      throw new BadRequestException(
        'Procurement link already exists for this detail',
      );
    }

    // Create procurement link
    const link = await this.procurementLinkRepository.createLink(
      id,
      detail_id,
      external_pr_id,
    );
    return link;
  }

  /**
   * Update procurement status
   */
  async updateProcurementStatus(
    id: string,
    tenant_id: string,
    company_id: string,
    link_id: string,
    status: ProcurementStatus,
    qty?: number,
    external_id?: string,
  ): Promise<ProcurementLink> {
    // Verify request ownership
    await this.getRequest(id, tenant_id, company_id);

    // Verify link belongs to this request
    const link = await this.procurementLinkRepository.findOne({
      where: { id: link_id, request_id: id },
    });

    if (!link) {
      throw new NotFoundException('Procurement link not found');
    }

    const result = await this.procurementLinkRepository.updateStatus(
      link_id,
      status,
      qty,
      external_id,
    );
    if (!result) {
      throw new BadRequestException('Failed to update procurement status');
    }
    return result;
  }

  /**
   * Get request statistics
   */
  async getRequestStats(
    tenant_id: string,
    company_id: string,
  ): Promise<{
    draft: number;
    submitted: number;
    approved: number;
    rejected: number;
    total_cost: number;
  }> {
    const draft = await this.requestRepository.countByStatus(
      tenant_id,
      RequestStatus.DRAFT,
    );
    const submitted = await this.requestRepository.countByStatus(
      tenant_id,
      RequestStatus.SUBMITTED,
    );
    const approved = await this.requestRepository.countByStatus(
      tenant_id,
      RequestStatus.APPROVED,
    );
    const rejected = await this.requestRepository.countByStatus(
      tenant_id,
      RequestStatus.REJECTED,
    );
    const total_cost = await this.requestRepository.getTotalEstimatedCost(
      tenant_id,
      company_id,
    );

    return {
      draft,
      submitted,
      approved,
      rejected,
      total_cost,
    };
  }

  /**
   * Get approval history for request
   */
  async getApprovalHistory(
    id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<ApprovalLog[]> {
    await this.getRequest(id, tenant_id, company_id);
    return this.approvalLogRepository.findByRequestId(id);
  }

  /**
   * Get procurement links for request
   */
  async getProcurementLinks(
    id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<ProcurementLink[]> {
    await this.getRequest(id, tenant_id, company_id);
    return this.procurementLinkRepository.findByRequestId(id);
  }

  /**
   * Delete request (DRAFT only)
   */
  async deleteRequest(
    id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<void> {
    const request = await this.getRequest(id, tenant_id, company_id);

    // Only DRAFT requests can be deleted
    if (request.status !== RequestStatus.DRAFT) {
      throw new BadRequestException(
        'Can only delete requests in DRAFT status',
      );
    }

    // Delete related records
    await this.detailRepository.deleteByRequestId(id);
    await this.approvalLogRepository.delete({ request_id: id });
    await this.procurementLinkRepository.delete({ request_id: id });
    await this.requestRepository.delete(id);
  }
}
