export interface Asset {
  id: string;
  tenant_id: string;
  company_id: string;
  asset_code: string;
  asset_name: string;
  category_id: string;
  location_id?: string;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE" | "RETIRED";
  parent_asset_id?: string;
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
  category?: AssetCategory;
  tags?: AssetTag[];
  media?: AssetMedia[];
}

export interface AssetCategory {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  useful_life?: number;
  code?: string;
  attributes?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

export interface AssetTag {
  id: string;
  asset_id: string;
  qr_code: string;
  tag_number?: string;
  assigned_at?: Date;
  assigned_by?: string;
  created_at: Date;
  updated_at: Date;
}

export interface AssetMedia {
  id: string;
  asset_id: string;
  file_url: string;
  file_name: string;
  type: "IMAGE" | "DOCUMENT";
  file_size?: number;
  mime_type?: string;
  uploaded_by?: string;
  created_at: Date;
  updated_at: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateAssetPayload {
  asset_name: string;
  category_id: string;
  location_id?: string;
  status?: string;
  parent_asset_id?: string;
  metadata?: Record<string, any>;
}

export interface UpdateAssetPayload {
  asset_name?: string;
  category_id?: string;
  location_id?: string;
  status?: string;
  parent_asset_id?: string;
  metadata?: Record<string, any>;
}
