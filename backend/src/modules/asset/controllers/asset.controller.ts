import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { AssetService, AssetCategoryService, QRCodeService } from '../services';
import {
  CreateAssetDTO,
  UpdateAssetDTO,
  QueryAssetDTO,
  UploadMediaDTO,
  CreateAssetCategoryDTO,
  UpdateAssetCategoryDTO,
} from '../dto';
import { GetTenantId, GetCompanyId } from '@common/decorators';
import { MediaType } from '../entities/asset-media.entity';

const storage = diskStorage({
  destination: './uploads',
  filename: (req: any, file: any, cb: any) => {
    const randomName = uuidv4();
    cb(null, `${randomName}${extname(file.originalname)}`);
  },
});

const fileFilter = (req: any, file: any, cb: any) => {
  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    cb(new BadRequestException('File size exceeds 5MB limit'));
  } else {
    cb(null, true);
  }
};

@Controller('assets')
export class AssetController {
  constructor(
    private readonly assetService: AssetService,
    private readonly categoryService: AssetCategoryService,
    private readonly qrcodeService: QRCodeService,
  ) {}

  // ============= ASSET CRUD =============
  @Post()
  async createAsset(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Body() createAssetDTO: CreateAssetDTO,
  ) {
    return this.assetService.createAsset(tenant_id, company_id, createAssetDTO);
  }

  @Get()
  async getAssetList(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Query() query: QueryAssetDTO,
  ) {
    return this.assetService.getAssetList(tenant_id, company_id, query);
  }

  @Get(':id')
  async getAssetDetail(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    return this.assetService.getAssetDetail(tenant_id, company_id, id);
  }

  @Put(':id')
  async updateAsset(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @Body() updateAssetDTO: UpdateAssetDTO,
  ) {
    return this.assetService.updateAsset(
      tenant_id,
      company_id,
      id,
      updateAssetDTO,
    );
  }

  @Delete(':id')
  async deleteAsset(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    await this.assetService.deleteAsset(tenant_id, company_id, id);
    return { message: 'Asset deleted successfully' };
  }

  // ============= QR CODE =============
  @Post(':id/qr')
  async generateQRCode(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    return this.assetService.generateQRCodeForAsset(
      tenant_id,
      company_id,
      id,
    );
  }

  @Get(':id/qr')
  async getQRCode(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    const asset = await this.assetService.getAssetDetail(
      tenant_id,
      company_id,
      id,
    );

    if (!asset.tags || asset.tags.length === 0) {
      throw new BadRequestException('No QR code found for this asset');
    }

    return { qr_code: asset.tags[0].qr_code };
  }

  // ============= MEDIA =============
  @Post(':id/media')
  @UseInterceptors(FileInterceptor('file', { storage, fileFilter }))
  async uploadMedia(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadMediaDTO: UploadMediaDTO,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const type = uploadMediaDTO.type
      ? uploadMediaDTO.type
      : file.mimetype.startsWith('image/')
        ? MediaType.IMAGE
        : MediaType.DOCUMENT;

    return this.assetService.uploadMedia(
      tenant_id,
      company_id,
      id,
      file,
      type,
    );
  }

  @Get(':id/media')
  async getAssetMedia(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('id') id: string,
  ) {
    const asset = await this.assetService.getAssetDetail(
      tenant_id,
      company_id,
      id,
    );
    return asset.media;
  }

  @Delete(':assetId/media/:mediaId')
  async deleteMedia(
    @GetTenantId() tenant_id: string,
    @GetCompanyId() company_id: string,
    @Param('assetId') assetId: string,
    @Param('mediaId') mediaId: string,
  ) {
    await this.assetService.deleteMedia(tenant_id, company_id, assetId, mediaId);
    return { message: 'Media deleted successfully' };
  }
}

@Controller('categories')
export class AssetCategoryController {
  constructor(private readonly categoryService: AssetCategoryService) {}

  // ============= CATEGORIES =============
  @Get()
  async getCategoryList(@GetTenantId() tenant_id: string) {
    return this.categoryService.getCategoryList(tenant_id);
  }

  @Post()
  async createCategory(
    @GetTenantId() tenant_id: string,
    @Body() createCategoryDTO: CreateAssetCategoryDTO,
  ) {
    return this.categoryService.createCategory(tenant_id, createCategoryDTO);
  }

  @Get(':id')
  async getCategoryDetail(
    @GetTenantId() tenant_id: string,
    @Param('id') id: string,
  ) {
    return this.categoryService.getCategoryDetail(tenant_id, id);
  }

  @Put(':id')
  async updateCategory(
    @GetTenantId() tenant_id: string,
    @Param('id') id: string,
    @Body() updateCategoryDTO: UpdateAssetCategoryDTO,
  ) {
    return this.categoryService.updateCategory(tenant_id, id, updateCategoryDTO);
  }

  @Delete(':id')
  async deleteCategory(
    @GetTenantId() tenant_id: string,
    @Param('id') id: string,
  ) {
    await this.categoryService.deleteCategory(tenant_id, id);
    return { message: 'Category deleted successfully' };
  }
}
