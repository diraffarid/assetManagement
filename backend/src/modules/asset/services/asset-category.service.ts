import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { AssetCategory } from '../entities/asset-category.entity';
import { AssetCategoryRepository } from '../repositories/asset-category.repository';
import {
  CreateAssetCategoryDTO,
  UpdateAssetCategoryDTO,
} from '../dto/create-category.dto';

@Injectable()
export class AssetCategoryService {
  constructor(private readonly categoryRepository: AssetCategoryRepository) {}

  async createCategory(
    tenant_id: string,
    createCategoryDTO: CreateAssetCategoryDTO,
  ): Promise<AssetCategory> {
    const category = this.categoryRepository.create({
      id: uuidv4(),
      tenant_id,
      name: createCategoryDTO.name,
      description: createCategoryDTO.description,
      useful_life: createCategoryDTO.useful_life,
      code: createCategoryDTO.code,
      attributes: createCategoryDTO.attributes || {},
    });

    return this.categoryRepository.save(category);
  }

  async getCategoryList(tenant_id: string): Promise<AssetCategory[]> {
    return this.categoryRepository.findByTenant(tenant_id);
  }

  async getCategoryDetail(
    tenant_id: string,
    id: string,
  ): Promise<AssetCategory> {
    const category = await this.categoryRepository.findCategoryById(
      tenant_id,
      id,
    );

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async updateCategory(
    tenant_id: string,
    id: string,
    updateCategoryDTO: UpdateAssetCategoryDTO,
  ): Promise<AssetCategory> {
    const category = await this.categoryRepository.findCategoryById(
      tenant_id,
      id,
    );

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.categoryRepository.update(id, updateCategoryDTO);

    const result = await this.categoryRepository.findCategoryById(tenant_id, id);
    return result as AssetCategory;
  }

  async deleteCategory(tenant_id: string, id: string): Promise<void> {
    const category = await this.categoryRepository.findCategoryById(
      tenant_id,
      id,
    );

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    await this.categoryRepository.delete(id);
  }
}
