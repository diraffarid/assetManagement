import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { AssetRequestDetail } from './asset-request-detail.entity';
import { ApprovalLog } from './approval-log.entity';
import { ProcurementLink } from './procurement-link.entity';

export enum RequestStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Entity('asset_requests')
@Index(['tenant_id'])
@Index(['company_id'])
@Index(['requester_id'])
@Index(['status'])
@Index(['approval_status'])
@Index(['created_at'])
export class AssetRequest {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  tenant_id: string;

  @Column('uuid')
  company_id: string;

  @Column({
    type: 'varchar',
    length: 50,
    unique: true,
  })
  request_no: string; // e.g., REQ-20260421-001

  @Column('uuid')
  requester_id: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: RequestStatus.DRAFT,
  })
  status: RequestStatus;

  @Column({
    type: 'varchar',
    length: 20,
    default: ApprovalStatus.PENDING,
  })
  approval_status: ApprovalStatus;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    default: 0,
  })
  total_estimated_cost: number;

  @Column({
    type: 'text',
    nullable: true,
  })
  remarks: string;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  business_unit: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  submitted_at: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  approved_at: Date;

  @Column({
    type: 'uuid',
    nullable: true,
  })
  approved_by: string;

  // Relations
  @OneToMany(
    () => AssetRequestDetail,
    (detail) => detail.request,
    { cascade: true },
  )
  details: AssetRequestDetail[];

  @OneToMany(
    () => ApprovalLog,
    (approvalLog) => approvalLog.request,
    { cascade: true },
  )
  approval_logs: ApprovalLog[];

  @OneToMany(
    () => ProcurementLink,
    (procurementLink) => procurementLink.request,
    { cascade: true },
  )
  procurement_links: ProcurementLink[];
}
