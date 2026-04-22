import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { Asset } from '../entities/asset.entity';
import {
  AssetRepository,
  AssetCategoryRepository,
  AssetTagRepository,
  AssetMediaRepository,
} from '../repositories';
import {
  CreateAssetDTO,
  UpdateAssetDTO,
  QueryAssetDTO,
} from '../dto';
import { AssetTag } from '../entities/asset-tag.entity';
import { AssetMedia, MediaType } from '../entities/asset-media.entity';
import { QRCodeService } from './qrcode.service';

@Injectable()
export class AssetService {
  constructor(
    private readonly assetRepository: AssetRepository,
    private readonly categoryRepository: AssetCategoryRepository,
    private readonly tagRepository: AssetTagRepository,
    private readonly mediaRepository: AssetMediaRepository,
    private readonly qrcodeService: QRCodeService,
  ) {}

  async createAsset(
    tenant_id: string,
    company_id: string,
    createAssetDTO: CreateAssetDTO,
  ): Promise<Asset> {
    // Validate category exists and belongs to tenant
    const category = await this.categoryRepository.findCategoryById(
      tenant_id,
      createAssetDTO.category_id,
    );

    if (!category) {
      throw new BadRequestException(
        'Category not found or does not belong to your tenant',
      );
    }

    // Generate asset code
    const asset_code = await this.generateAssetCode();

    // Check if asset code is unique
    const existingAsset = await this.assetRepository.findByAssetCode(
      tenant_id,
      asset_code,
    );

    if (existingAsset) {
      throw new BadRequestException('Asset code already exists');
    }

    // Create asset
    const asset = this.assetRepository.create({
      id: uuidv4(),
      tenant_id,
      company_id,
      asset_code,
      asset_name: createAssetDTO.asset_name,
      category_id: createAssetDTO.category_id,
      location_id: createAssetDTO.location_id || null,
      status: createAssetDTO.status || 'ACTIVE',
      parent_asset_id: createAssetDTO.parent_asset_id || null,
      metadata: createAssetDTO.metadata || {},
    } as Partial<Asset>);

    return (await this.assetRepository.save(asset)) as Asset;
  }

  async getAssetList(
    tenant_id: string,
    company_id: string,
    query: QueryAssetDTO,
  ) {
    return this.assetRepository.findAssetsByCompany(
      tenant_id,
      company_id,
      query,
    );
  }

  async getAssetDetail(
    tenant_id: string,
    company_id: string,
    id: string,
  ): Promise<Asset> {
    const asset = await this.assetRepository.findById(
      tenant_id,
      company_id,
      id,
    );

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    return asset;
  }

  async updateAsset(
    tenant_id: string,
    company_id: string,
    id: string,
    updateAssetDTO: UpdateAssetDTO,
  ): Promise<Asset> {
    // Check if asset exists
    const asset = await this.assetRepository.findById(
      tenant_id,
      company_id,
      id,
    );

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    // If category is being changed, validate it
    if (updateAssetDTO.category_id) {
      const category = await this.categoryRepository.findCategoryById(
        tenant_id,
        updateAssetDTO.category_id,
      );

      if (!category) {
        throw new BadRequestException(
          'Category not found or does not belong to your tenant',
        );
      }
    }

    // Update asset
    await this.assetRepository.update(id, updateAssetDTO);

    const result = await this.assetRepository.findById(tenant_id, company_id, id);
    return result as Asset;
  }

  async deleteAsset(
    tenant_id: string,
    company_id: string,
    id: string,
  ): Promise<void> {
    // Check if asset exists
    const asset = await this.assetRepository.findById(
      tenant_id,
      company_id,
      id,
    );

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    // Soft delete
    await this.assetRepository.softDeleteAsset(id);
  }

  async generateQRCodeForAsset(
    tenant_id: string,
    company_id: string,
    asset_id: string,
  ): Promise<AssetTag> {
    // Check if asset exists
    const asset = await this.assetRepository.findById(
      tenant_id,
      company_id,
      asset_id,
    );

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    // Check if QR code already exists
    const existingTags = await this.tagRepository.findByAssetId(asset_id);
    if (existingTags.length > 0) {
      throw new BadRequestException(
        'QR code already exists for this asset',
      );
    }

    // Generate unique QR code
    const qr_code_data = `${asset.asset_code}-${uuidv4()}`;
    const qr_code_image = await this.qrcodeService.generateQRCode(
      qr_code_data,
    );

    // Save tag
    const tag = this.tagRepository.create({
      id: uuidv4(),
      asset_id,
      qr_code: qr_code_data,
      tag_number: asset.asset_code,
      assigned_at: new Date(),
    });

    const savedTag = await this.tagRepository.save(tag);

    return savedTag;
  }

  async uploadMedia(
    tenant_id: string,
    company_id: string,
    asset_id: string,
    file: Express.Multer.File,
    type?: MediaType,
  ): Promise<AssetMedia> {
    // Check if asset exists
    const asset = await this.assetRepository.findById(
      tenant_id,
      company_id,
      asset_id,
    );

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    // Determine media type
    const mediaType = type || this.determinMediaType(file.mimetype);

    // Create media record
    const media = this.mediaRepository.create({
      id: uuidv4(),
      asset_id,
      file_name: file.originalname,
      file_url: `/uploads/${file.filename}`,
      type: mediaType,
      file_size: file.size,
      mime_type: file.mimetype,
    });

    return this.mediaRepository.save(media);
  }

  async deleteMedia(
    tenant_id: string,
    company_id: string,
    asset_id: string,
    media_id: string,
  ): Promise<void> {
    // Verify asset exists and belongs to company
    const asset = await this.assetRepository.findById(
      tenant_id,
      company_id,
      asset_id,
    );

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    // Delete media
    await this.mediaRepository.deleteMedia(media_id);
  }

  private async generateAssetCode(): Promise<string> {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `AST-${timestamp}-${random}`;
  }

  private determinMediaType(mimeType: string): MediaType {
    if (mimeType.startsWith('image/')) {
      return MediaType.IMAGE;
    }
    return MediaType.DOCUMENT;
  }
}
