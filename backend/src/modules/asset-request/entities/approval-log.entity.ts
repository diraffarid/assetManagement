import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AssetRequest } from './asset-request.entity';

export enum ApprovalAction {
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  RETURNED = 'RETURNED',
}

@Entity('approval_logs')
@Index(['request_id'])
@Index(['approved_by'])
@Index(['created_at'])
export class ApprovalLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  request_id: string;

  @Column('uuid')
  approved_by: string;

  @Column({
    type: 'varchar',
    length: 50,
  })
  action: ApprovalAction;

  @Column({
    type: 'text',
    nullable: true,
  })
  remarks: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  approver_role: string; // e.g., MANAGER, FINANCE, ASSET_MANAGER

  @CreateDateColumn()
  created_at: Date;

  // Relations
  @ManyToOne(() => AssetRequest, (request) => request.approval_logs, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'request_id' })
  request: AssetRequest;
}
