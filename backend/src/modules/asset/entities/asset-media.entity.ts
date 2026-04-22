import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Asset } from './asset.entity';

export enum MediaType {
  IMAGE = 'IMAGE',
  DOCUMENT = 'DOCUMENT',
}

@Entity('asset_media')
@Index(['asset_id'])
export class AssetMedia {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  asset_id: string;

  @Column({
    type: 'varchar',
    length: 500,
  })
  file_url: string;

  @Column({
    type: 'varchar',
    length: 255,
  })
  file_name: string;

  @Column({
    type: 'enum',
    enum: MediaType,
  })
  type: MediaType;

  @Column({
    type: 'int',
    nullable: true,
  })
  file_size: number;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  mime_type: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: true,
  })
  uploaded_by: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Asset, (asset) => asset.media, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'asset_id' })
  asset: Asset;
}
