import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  Index,
  Unique,
  JoinColumn,
} from 'typeorm';
import { AssetCategory } from './asset-category.entity';
import { AssetTag } from './asset-tag.entity';
import { AssetMedia } from './asset-media.entity';

export enum AssetStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  RETIRED = 'RETIRED',
}

@Entity('assets')
@Index(['tenant_id', 'company_id'])
@Index(['asset_code', 'tenant_id'], { unique: true })
@Unique(['asset_code', 'tenant_id'])
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  tenant_id: string;

  @Column('uuid')
  company_id: string;

  @Column({
    type: 'varchar',
    length: 50,
    unique: false,
  })
  asset_code: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  asset_name: string;

  @Column('uuid')
  category_id: string;

  @Column('uuid', { nullable: true })
  location_id: string;

  @Column({
    type: 'enum',
    enum: AssetStatus,
    default: AssetStatus.ACTIVE,
  })
  status: AssetStatus;

  @Column('uuid', { nullable: true })
  parent_asset_id: string;

  @Column('json', { nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @DeleteDateColumn({ nullable: true })
  deleted_at: Date;

  // Relations
  @ManyToOne(() => AssetCategory)
  @JoinColumn({ name: 'category_id' })
  category: AssetCategory;

  @OneToMany(() => AssetTag, (tag) => tag.asset, { cascade: true })
  tags: AssetTag[];

  @OneToMany(() => AssetMedia, (media) => media.asset, { cascade: true })
  media: AssetMedia[];
}
