import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { Asset } from './asset.entity';

@Entity('asset_tags')
@Index(['asset_id'])
@Index(['qr_code'], { unique: true })
@Unique(['qr_code'])
export class AssetTag {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  asset_id: string;

  @Column({
    type: 'varchar',
    length: 255,
    unique: true,
  })
  qr_code: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  tag_number: string;

  @Column({
    type: 'timestamp',
    nullable: true,
  })
  assigned_at: Date;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  assigned_by: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Asset, (asset) => asset.tags, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;
}
