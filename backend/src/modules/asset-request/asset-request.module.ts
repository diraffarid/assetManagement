import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AssetRequest } from './entities/asset-request.entity';
import { AssetRequestDetail } from './entities/asset-request-detail.entity';
import { ApprovalLog } from './entities/approval-log.entity';
import { ProcurementLink } from './entities/procurement-link.entity';
import { AssetRequestRepository } from './repositories/asset-request.repository';
import { AssetRequestDetailRepository } from './repositories/asset-request-detail.repository';
import { ApprovalLogRepository } from './repositories/approval-log.repository';
import { ProcurementLinkRepository } from './repositories/procurement-link.repository';
import { AssetRequestService } from './services/asset-request.service';
import { AssetRequestDetailService } from './services/asset-request-detail.service';
import { AssetRequestController } from './controllers/asset-request.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AssetRequest,
      AssetRequestDetail,
      ApprovalLog,
      ProcurementLink,
      AssetRequestRepository,
      AssetRequestDetailRepository,
      ApprovalLogRepository,
      ProcurementLinkRepository,
    ]),
  ],
  providers: [
    AssetRequestService,
    AssetRequestDetailService,
    AssetRequestRepository,
    AssetRequestDetailRepository,
    ApprovalLogRepository,
    ProcurementLinkRepository,
  ],
  controllers: [AssetRequestController],
  exports: [AssetRequestService, AssetRequestDetailService],
})
export class AssetRequestModule {}
