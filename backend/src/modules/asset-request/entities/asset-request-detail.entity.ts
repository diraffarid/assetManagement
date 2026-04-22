import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { AssetRequest } from './asset-request.entity';
import { ProcurementLink } from './procurement-link.entity';

@Entity('asset_request_details')
@Index(['request_id'])
@Index(['category_id'])
export class AssetRequestDetail {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  request_id: string;

  @Column('uuid')
  category_id: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  asset_name: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  description: string;

  @Column({
    type: 'int',
    default: 1,
  })
  qty: number;

  @Column({
    type: 'int',
    default: 0,
  })
  fulfilled_qty: number;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
  })
  estimated_price: number;

  @Column({
    type: 'numeric',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  actual_price: number;

  @Column({
    type: 'text',
    nullable: true,
  })
  specifications: string;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  reference_no: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => AssetRequest, (request) => request.details, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'request_id' })
  request: AssetRequest;

  @OneToMany(
    () => ProcurementLink,
    (procurementLink) => procurementLink.detail,
  )
  procurement_links: ProcurementLink[];
}
