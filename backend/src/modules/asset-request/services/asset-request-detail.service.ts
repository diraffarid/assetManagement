import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AssetRequestDetail } from '../entities/asset-request-detail.entity';
import { AssetRequestRepository } from '../repositories/asset-request.repository';
import { AssetRequestDetailRepository } from '../repositories/asset-request-detail.repository';
import { CreateAssetRequestDetailDTO } from '../dto/create-asset-request.dto';
import { UpdateAssetRequestDetailDTO } from '../dto/update-asset-request.dto';

@Injectable()
export class AssetRequestDetailService {
  constructor(
    @InjectRepository(AssetRequestRepository)
    private requestRepository: AssetRequestRepository,
    @InjectRepository(AssetRequestDetailRepository)
    private detailRepository: AssetRequestDetailRepository,
  ) {}

  /**
   * Get detail by ID
   */
  async getDetail(
    id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<AssetRequestDetail> {
    const detail = await this.detailRepository.findOneBy({ id });

    if (!detail) {
      throw new NotFoundException('Detail not found');
    }

    // Verify request belongs to tenant/company
    const request = await this.requestRepository.findOneBy({
      id: detail.request_id,
    });

    if (!request || request.tenant_id !== tenant_id || request.company_id !== company_id) {
      throw new ForbiddenException('Access denied');
    }

    return detail;
  }

  /**
   * Get all details for a request
   */
  async getDetailsByRequest(
    request_id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<AssetRequestDetail[]> {
    // Verify request exists and belongs to tenant/company
    const request = await this.requestRepository.findOneBy({
      id: request_id,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.tenant_id !== tenant_id || request.company_id !== company_id) {
      throw new ForbiddenException('Access denied');
    }

    return this.detailRepository.findByRequestId(request_id);
  }

  /**
   * Get details with procurement links
   */
  async getDetailsWithProcurement(
    request_id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<AssetRequestDetail[]> {
    // Verify request exists and belongs to tenant/company
    const request = await this.requestRepository.findOneBy({
      id: request_id,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.tenant_id !== tenant_id || request.company_id !== company_id) {
      throw new ForbiddenException('Access denied');
    }

    return this.detailRepository.findByRequestIdWithProcurement(request_id);
  }

  /**
   * Create detail item (admin/approver only)
   */
  async createDetail(
    request_id: string,
    tenant_id: string,
    company_id: string,
    dto: CreateAssetRequestDetailDTO,
  ): Promise<AssetRequestDetail> {
    // Verify request exists
    const request = await this.requestRepository.findOneBy({
      id: request_id,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.tenant_id !== tenant_id || request.company_id !== company_id) {
      throw new ForbiddenException('Access denied');
    }

    // Create detail
    const detail = this.detailRepository.create({
      request_id,
      category_id: dto.category_id,
      asset_name: dto.asset_name,
      qty: dto.qty,
      estimated_price: dto.estimated_price,
      specifications: dto.specifications,
    });

    return this.detailRepository.save(detail);
  }

  /**
   * Update detail (DRAFT request only)
   */
  async updateDetail(
    id: string,
    tenant_id: string,
    company_id: string,
    dto: UpdateAssetRequestDetailDTO,
  ): Promise<AssetRequestDetail> {
    const detail = await this.getDetail(id, tenant_id, company_id);

    // Verify request is in DRAFT
    const request = await this.requestRepository.findOneBy({
      id: detail.request_id,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.status !== 'DRAFT') {
      throw new BadRequestException(
        'Can only update details in DRAFT requests',
      );
    }

    // Update fields
    const updates: any = {};
    if (dto.asset_name !== undefined) updates.asset_name = dto.asset_name;
    if (dto.qty !== undefined) {
      if (dto.qty < 1) {
        throw new BadRequestException('Quantity must be at least 1');
      }
      updates.qty = dto.qty;
    }
    if (dto.estimated_price !== undefined) {
      if (dto.estimated_price < 0) {
        throw new BadRequestException('Price cannot be negative');
      }
      updates.estimated_price = dto.estimated_price;
    }
    if (dto.specifications !== undefined) {
      updates.specifications = dto.specifications;
    }
    if (dto.category_id !== undefined) {
      updates.category_id = dto.category_id;
    }

    await this.detailRepository.update(id, updates);
    const result = await this.detailRepository.findOneBy({ id });
    if (!result) {
      throw new NotFoundException('Detail not found after update');
    }
    return result;
  }

  /**
   * Update fulfillment quantity
   */
  async updateFulfillment(
    id: string,
    tenant_id: string,
    company_id: string,
    fulfilled_qty: number,
  ): Promise<AssetRequestDetail> {
    const detail = await this.getDetail(id, tenant_id, company_id);

    // Validate fulfillment quantity
    if (fulfilled_qty < 0) {
      throw new BadRequestException('Fulfilled quantity cannot be negative');
    }

    if (fulfilled_qty > detail.qty) {
      throw new BadRequestException(
        'Fulfilled quantity cannot exceed requested quantity',
      );
    }

    const result = await this.detailRepository.updateFulfilledQty(
      id,
      fulfilled_qty,
    );
    if (!result) {
      throw new BadRequestException('Failed to update fulfillment');
    }
    return result;
  }

  /**
   * Get fulfillment status for detail
   */
  async getFulfillmentStatus(
    id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<{
    requested_qty: number;
    fulfilled_qty: number;
    pending_qty: number;
    fulfillment_percentage: number;
  }> {
    const detail = await this.getDetail(id, tenant_id, company_id);

    const pending_qty = detail.qty - (detail.fulfilled_qty || 0);
    const fulfillment_percentage =
      (detail.fulfilled_qty || 0) / detail.qty * 100;

    return {
      requested_qty: detail.qty,
      fulfilled_qty: detail.fulfilled_qty || 0,
      pending_qty,
      fulfillment_percentage: Math.round(fulfillment_percentage),
    };
  }

  /**
   * Get totals for request
   */
  async getRequestTotals(
    request_id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<{
    total_qty: number;
    total_fulfilled: number;
    total_estimated_cost: number;
    total_actual_cost: number;
  }> {
    // Verify request exists
    const request = await this.requestRepository.findOneBy({
      id: request_id,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.tenant_id !== tenant_id || request.company_id !== company_id) {
      throw new ForbiddenException('Access denied');
    }

    const total_qty = await this.detailRepository.getTotalQtyByRequest(
      request_id,
    );
    const total_fulfilled = await this.detailRepository.getTotalFulfilledQty(
      request_id,
    );
    const total_estimated_cost = await this.detailRepository.getTotalEstimatedCost(
      request_id,
    );

    // Calculate total actual cost
    const details = await this.detailRepository.findByRequestId(request_id);
    let total_actual_cost = 0;
    for (const detail of details) {
      if (detail.actual_price) {
        total_actual_cost += detail.actual_price * (detail.fulfilled_qty || 0);
      }
    }

    return {
      total_qty,
      total_fulfilled,
      total_estimated_cost,
      total_actual_cost,
    };
  }

  /**
   * Check if request is partially fulfilled
   */
  async isPartiallyFulfilled(
    request_id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<boolean> {
    // Verify request exists
    const request = await this.requestRepository.findOneBy({
      id: request_id,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.tenant_id !== tenant_id || request.company_id !== company_id) {
      throw new ForbiddenException('Access denied');
    }

    return this.detailRepository.checkPartialFulfillment(request_id);
  }

  /**
   * Delete detail (DRAFT request only)
   */
  async deleteDetail(
    id: string,
    tenant_id: string,
    company_id: string,
  ): Promise<void> {
    const detail = await this.getDetail(id, tenant_id, company_id);

    // Verify request is in DRAFT
    const request = await this.requestRepository.findOneBy({
      id: detail.request_id,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.status !== 'DRAFT') {
      throw new BadRequestException(
        'Can only delete details in DRAFT requests',
      );
    }

    await this.detailRepository.delete(id);
  }
}
