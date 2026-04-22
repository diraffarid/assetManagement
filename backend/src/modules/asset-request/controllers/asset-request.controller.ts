import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { AssetRequestService, AssetRequestDetailService } from '../services';
import {
  CreateAssetRequestDTO,
  UpdateAssetRequestDTO,
  QueryAssetRequestDTO,
  CreateAssetRequestDetailDTO,
  UpdateAssetRequestDetailDTO,
} from '../dto';
import {
  SubmitAssetRequestDTO,
  ApproveAssetRequestDTO,
  RejectAssetRequestDTO,
  ReturnAssetRequestDTO,
} from '../dto/request-action.dto';
import { GetTenantId, GetCompanyId } from '@common/decorators';
import { ProcurementStatus } from '../entities/procurement-link.entity';

@Controller('asset-requests')
export class AssetRequestController {
  constructor(
    private readonly requestService: AssetRequestService,
    private readonly detailService: AssetRequestDetailService,
  ) {}

  // ============= REQUEST CRUD =============

  /**
   * Create new asset request
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Body() dto: CreateAssetRequestDTO,
  ) {
    // Get requester ID from request context (TODO: integrate with auth)
    const requester_id = '550e8400-e29b-41d4-a716-446655440010'; // Placeholder
    return this.requestService.createRequest(
      tenant_id,
      company_id,
      requester_id,
      dto,
    );
  }

  /**
   * List asset requests with filtering
   */
  @Get()
  async listRequests(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Query() query: QueryAssetRequestDTO,
  ) {
    return this.requestService.listRequests(tenant_id, company_id, query);
  }

  /**
   * Get request by ID
   */
  @Get(':id')
  async getRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    return this.requestService.getRequest(id, tenant_id, company_id);
  }

  /**
   * Update request (DRAFT only)
   */
  @Put(':id')
  async updateRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Body() dto: UpdateAssetRequestDTO,
  ) {
    return this.requestService.updateRequest(id, tenant_id, company_id, dto);
  }

  /**
   * Delete request (DRAFT only)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    await this.requestService.deleteRequest(id, tenant_id, company_id);
  }

  // ============= REQUEST ACTIONS =============

  /**
   * Submit request for approval
   */
  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  async submitRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Body() dto: SubmitAssetRequestDTO,
  ) {
    const requester_id = '550e8400-e29b-41d4-a716-446655440010'; // Placeholder
    return this.requestService.submitRequest(
      id,
      tenant_id,
      company_id,
      requester_id,
      dto,
    );
  }

  /**
   * Approve request
   */
  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  async approveRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Body() dto: ApproveAssetRequestDTO,
  ) {
    const approver_id = '550e8400-e29b-41d4-a716-446655440011'; // Placeholder
    const approver_role = 'APPROVER'; // Placeholder
    return this.requestService.approveRequest(
      id,
      tenant_id,
      company_id,
      approver_id,
      approver_role,
      dto,
    );
  }

  /**
   * Reject request
   */
  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  async rejectRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Body() dto: RejectAssetRequestDTO,
  ) {
    const approver_id = '550e8400-e29b-41d4-a716-446655440011'; // Placeholder
    const approver_role = 'APPROVER'; // Placeholder
    return this.requestService.rejectRequest(
      id,
      tenant_id,
      company_id,
      approver_id,
      approver_role,
      dto,
    );
  }

  /**
   * Return request for revision
   */
  @Post(':id/return')
  @HttpCode(HttpStatus.OK)
  async returnRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Body() dto: ReturnAssetRequestDTO,
  ) {
    const approver_id = '550e8400-e29b-41d4-a716-446655440011'; // Placeholder
    const approver_role = 'APPROVER'; // Placeholder
    return this.requestService.returnRequest(
      id,
      tenant_id,
      company_id,
      approver_id,
      approver_role,
      dto,
    );
  }

  // ============= APPROVAL & HISTORY =============

  /**
   * Get approval history
   */
  @Get(':id/approval-history')
  async getApprovalHistory(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    return this.requestService.getApprovalHistory(id, tenant_id, company_id);
  }

  // ============= PROCUREMENT =============

  /**
   * Get procurement links for request
   */
  @Get(':id/procurement-links')
  async getProcurementLinks(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    return this.requestService.getProcurementLinks(id, tenant_id, company_id);
  }

  /**
   * Link procurement (create PR reference)
   */
  @Post(':id/procurement-link')
  @HttpCode(HttpStatus.CREATED)
  async linkProcurement(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Body() body: { detail_id: string; external_pr_id: string },
  ) {
    if (!body.detail_id || !body.external_pr_id) {
      throw new BadRequestException(
        'detail_id and external_pr_id are required',
      );
    }
    return this.requestService.linkProcurement(
      id,
      tenant_id,
      company_id,
      body.detail_id,
      body.external_pr_id,
    );
  }

  /**
   * Update procurement status
   */
  @Patch(':id/procurement/:linkId/status')
  async updateProcurementStatus(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Param('linkId') link_id: string,
    @Body()
    body: {
      status: ProcurementStatus;
      qty?: number;
      external_id?: string;
    },
  ) {
    if (!body.status) {
      throw new BadRequestException('status is required');
    }
    return this.requestService.updateProcurementStatus(
      id,
      tenant_id,
      company_id,
      link_id,
      body.status,
      body.qty,
      body.external_id,
    );
  }

  // ============= STATISTICS =============

  /**
   * Get request statistics
   */
  @Get('stats/dashboard')
  async getRequestStats(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
  ) {
    return this.requestService.getRequestStats(tenant_id, company_id);
  }

  // ============= DETAIL ITEMS =============

  /**
   * Get all details for a request
   */
  @Get(':requestId/details')
  async getDetailsByRequest(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('requestId') request_id: string,
  ) {
    return this.detailService.getDetailsByRequest(
      request_id,
      tenant_id,
      company_id,
    );
  }

  /**
   * Create detail item
   */
  @Post(':requestId/details')
  @HttpCode(HttpStatus.CREATED)
  async createDetail(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('requestId') request_id: string,
    @Body() dto: CreateAssetRequestDetailDTO,
  ) {
    return this.detailService.createDetail(
      request_id,
      tenant_id,
      company_id,
      dto,
    );
  }

  /**
   * Get detail by ID
   */
  @Get(':requestId/details/:detailId')
  async getDetail(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('detailId') detail_id: string,
  ) {
    return this.detailService.getDetail(detail_id, tenant_id, company_id);
  }

  /**
   * Update detail
   */
  @Put(':requestId/details/:detailId')
  async updateDetail(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('detailId') detail_id: string,
    @Body() dto: UpdateAssetRequestDetailDTO,
  ) {
    return this.detailService.updateDetail(
      detail_id,
      tenant_id,
      company_id,
      dto,
    );
  }

  /**
   * Update fulfillment quantity
   */
  @Patch(':requestId/details/:detailId/fulfillment')
  async updateFulfillment(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('detailId') detail_id: string,
    @Body() body: { fulfilled_qty: number },
  ) {
    if (body.fulfilled_qty === undefined) {
      throw new BadRequestException('fulfilled_qty is required');
    }
    return this.detailService.updateFulfillment(
      detail_id,
      tenant_id,
      company_id,
      body.fulfilled_qty,
    );
  }

  /**
   * Get fulfillment status
   */
  @Get(':requestId/details/:detailId/fulfillment')
  async getFulfillmentStatus(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('detailId') detail_id: string,
  ) {
    return this.detailService.getFulfillmentStatus(
      detail_id,
      tenant_id,
      company_id,
    );
  }

  /**
   * Delete detail
   */
  @Delete(':requestId/details/:detailId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteDetail(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('detailId') detail_id: string,
  ) {
    await this.detailService.deleteDetail(detail_id, tenant_id, company_id);
  }

  /**
   * Get totals for request
   */
  @Get(':requestId/totals')
  async getRequestTotals(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('requestId') request_id: string,
  ) {
    return this.detailService.getRequestTotals(
      request_id,
      tenant_id,
      company_id,
    );
  }

  /**
   * Check if request is partially fulfilled
   */
  @Get(':requestId/partial-fulfillment')
  async isPartiallyFulfilled(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('requestId') request_id: string,
  ) {
    const result = await this.detailService.isPartiallyFulfilled(
      request_id,
      tenant_id,
      company_id,
    );
    return { is_partially_fulfilled: result };
  }
}
