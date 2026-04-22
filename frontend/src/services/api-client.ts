import axios, { AxiosInstance, AxiosError, AxiosResponse } from "axios";
import { Asset, AssetCategory, PaginatedResponse } from "@types/index";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      timeout: 10000,
      headers: {
        "Content-Type": "application/json",
      },
    });

    // Add request interceptor to inject tenant and company headers
    this.client.interceptors.request.use((config) => {
      const tenantId = process.env.NEXT_PUBLIC_TENANT_ID;
      const companyId = process.env.NEXT_PUBLIC_COMPANY_ID;

      if (tenantId) {
        config.headers["x-tenant-id"] = tenantId;
      }
      if (companyId) {
        config.headers["x-company-id"] = companyId;
      }

      return config;
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        console.error("API Error:", error.response?.data || error.message);
        throw error;
      }
    );
  }

  // ============= ASSET ENDPOINTS =============

  async getAssets(
    params?: Record<string, any>
  ): Promise<PaginatedResponse<Asset>> {
    const response = await this.client.get<PaginatedResponse<Asset>>(
      "/assets",
      { params }
    );
    return response.data;
  }

  async getAsset(id: string): Promise<Asset> {
    const response = await this.client.get<Asset>(`/assets/${id}`);
    return response.data;
  }

  async createAsset(data: any): Promise<Asset> {
    const response = await this.client.post<Asset>("/assets", data);
    return response.data;
  }

  async updateAsset(id: string, data: any): Promise<Asset> {
    const response = await this.client.put<Asset>(`/assets/${id}`, data);
    return response.data;
  }

  async deleteAsset(id: string): Promise<void> {
    await this.client.delete(`/assets/${id}`);
  }

  // ============= QR CODE ENDPOINTS =============

  async generateQRCode(assetId: string): Promise<any> {
    const response = await this.client.post(`/assets/${assetId}/qr`);
    return response.data;
  }

  async getQRCode(assetId: string): Promise<{ qr_code: string }> {
    const response = await this.client.get<{ qr_code: string }>(
      `/assets/${assetId}/qr`
    );
    return response.data;
  }

  // ============= MEDIA ENDPOINTS =============

  async uploadMedia(
    assetId: string,
    file: File,
    type?: string
  ): Promise<any> {
    const formData = new FormData();
    formData.append("file", file);
    if (type) {
      formData.append("type", type);
    }

    const response = await this.client.post(
      `/assets/${assetId}/media`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  }

  async getAssetMedia(assetId: string): Promise<any[]> {
    const response = await this.client.get(`/assets/${assetId}/media`);
    return response.data;
  }

  async deleteMedia(assetId: string, mediaId: string): Promise<void> {
    await this.client.delete(`/assets/${assetId}/media/${mediaId}`);
  }

  // ============= CATEGORY ENDPOINTS =============

  async getCategories(): Promise<AssetCategory[]> {
    const response = await this.client.get<AssetCategory[]>("/categories");
    return response.data;
  }

  async getCategory(id: string): Promise<AssetCategory> {
    const response = await this.client.get<AssetCategory>(
      `/categories/${id}`
    );
    return response.data;
  }

  async createCategory(data: any): Promise<AssetCategory> {
    const response = await this.client.post<AssetCategory>(
      "/categories",
      data
    );
    return response.data;
  }

  async updateCategory(id: string, data: any): Promise<AssetCategory> {
    const response = await this.client.put<AssetCategory>(
      `/categories/${id}`,
      data
    );
    return response.data;
  }

  async deleteCategory(id: string): Promise<void> {
    await this.client.delete(`/categories/${id}`);
  }
}

export const apiClient = new ApiClient();
