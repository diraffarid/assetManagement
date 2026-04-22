import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Asset,
  AssetCategory,
  AssetTag,
  AssetMedia,
} from './entities';
import {
  AssetRepository,
  AssetCategoryRepository,
  AssetTagRepository,
  AssetMediaRepository,
} from './repositories';
import {
  AssetService,
  AssetCategoryService,
  QRCodeService,
} from './services';
import { AssetController, AssetCategoryController } from './controllers';
import { TenantMiddleware, CompanyAccessMiddleware } from '@common/middleware/tenant.middleware';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Asset,
      AssetCategory,
      AssetTag,
      AssetMedia,
    ]),
  ],
  controllers: [AssetController, AssetCategoryController],
  providers: [
    AssetService,
    AssetCategoryService,
    QRCodeService,
    AssetRepository,
    AssetCategoryRepository,
    AssetTagRepository,
    AssetMediaRepository,
  ],
  exports: [
    AssetService,
    AssetCategoryService,
    AssetRepository,
    AssetCategoryRepository,
  ],
})
export class AssetModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware, CompanyAccessMiddleware)
      .forRoutes(AssetController, AssetCategoryController);
  }
}
