import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

@Entity('asset_categories')
@Index(['tenant_id'])
@Index(['name', 'tenant_id'], { unique: true })
export class AssetCategory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  tenant_id: string;

  @Column({
    type: 'varchar',
    length: 100,
  })
  name: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description: string;

  @Column({
    type: 'int',
    nullable: true,
  })
  useful_life: number; // in months

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  code: string;

  @Column({
    type: 'json',
    nullable: true,
  })
  attributes: Record<string, any>;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
