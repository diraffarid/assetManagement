import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import * as dotenv from 'dotenv';
import { AssetModule } from './modules/asset/asset.module';
import { AssetRequestModule } from './modules/asset-request/asset-request.module';
import {
  Asset,
  AssetCategory,
  AssetTag,
  AssetMedia,
} from './modules/asset/entities';
import {
  AssetRequest,
  AssetRequestDetail,
  ProcurementLink,
  ApprovalLog,
} from './modules/asset-request/entities';

dotenv.config();

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      database: process.env.DB_DATABASE || 'asset_management',
      entities: [
        Asset,
        AssetCategory,
        AssetTag,
        AssetMedia,
        AssetRequest,
        AssetRequestDetail,
        ProcurementLink,
        ApprovalLog,
      ],
      synchronize: process.env.NODE_ENV === 'development',
      logging: process.env.NODE_ENV === 'development',
      dropSchema: false,
    }),
    AssetModule,
    AssetRequestModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
