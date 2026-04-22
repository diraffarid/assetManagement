import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AssetRequest } from './asset-request.entity';
import { AssetRequestDetail } from './asset-request-detail.entity';

export enum ProcurementStatus {
  NOT_STARTED = 'NOT_STARTED',
  PR_CREATED = 'PR_CREATED',
  PO_CREATED = 'PO_CREATED',
  RECEIVED = 'RECEIVED',
}

@Entity('procurement_links')
@Index(['request_id'])
@Index(['request_detail_id'])
@Index(['external_pr_id'])
@Index(['external_po_id'])
export class ProcurementLink {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  request_id: string;

  @Column('uuid', { nullable: true })
  request_detail_id: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  external_pr_id: string; // Purchase Requisition ID (dari Procurement system)

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  external_po_id: string; // Purchase Order ID (dari Procurement system)

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  external_gr_id: string; // Goods Receipt ID (dari Procurement system)

  @Column({
    type: 'varchar',
    length: 50,
    default: ProcurementStatus.NOT_STARTED,
  })
  status: ProcurementStatus;

  @Column({
    type: 'int',
    default: 0,
  })
  qty_pr: number; // Qty in PR

  @Column({
    type: 'int',
    default: 0,
  })
  qty_po: number; // Qty in PO

  @Column({
    type: 'int',
    default: 0,
  })
  qty_received: number; // Qty Goods Receipt

  @Column({
    type: 'text',
    nullable: true,
  })
  remarks: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  pr_created_at: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  po_created_at: Date;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  received_at: Date;

  // Relations
  @ManyToOne(() => AssetRequest, (request) => request.procurement_links, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'request_id' })
  request: AssetRequest;

  @ManyToOne(
    () => AssetRequestDetail,
    (detail) => detail.procurement_links,
    { onDelete: 'SET NULL' },
  )
  @JoinColumn({ name: 'request_detail_id' })
  detail: AssetRequestDetail;
}
