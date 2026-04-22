export class AssetRequestDetailResponseDTO {
  id: string;
  request_id: string;
  category_id: string;
  asset_name: string;
  description?: string;
  qty: number;
  fulfilled_qty: number;
  estimated_price: number;
  actual_price?: number;
  specifications?: string;
  reference_no?: string;
  created_at: Date;
  updated_at: Date;
}

export class ApprovalLogResponseDTO {
  id: string;
  request_id: string;
  approved_by: string;
  action: string;
  remarks?: string;
  approver_role?: string;
  created_at: Date;
}

export class ProcurementLinkResponseDTO {
  id: string;
  request_id: string;
  request_detail_id?: string;
  external_pr_id?: string;
  external_po_id?: string;
  external_gr_id?: string;
  status: string;
  qty_pr: number;
  qty_po: number;
  qty_received: number;
  remarks?: string;
  pr_created_at?: Date;
  po_created_at?: Date;
  received_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export class AssetRequestResponseDTO {
  id: string;
  tenant_id: string;
  company_id: string;
  request_no: string;
  requester_id: string;
  status: string;
  approval_status: string;
  total_estimated_cost: number;
  remarks?: string;
  business_unit?: string;
  submitted_at?: Date;
  approved_at?: Date;
  approved_by?: string;
  created_at: Date;
  updated_at: Date;
  details: AssetRequestDetailResponseDTO[];
  approval_logs?: ApprovalLogResponseDTO[];
  procurement_links?: ProcurementLinkResponseDTO[];
}

export class AssetRequestListResponseDTO {
  id: string;
  request_no: string;
  requester_id: string;
  status: string;
  approval_status: string;
  total_estimated_cost: number;
  business_unit?: string;
  submitted_at?: Date;
  created_at: Date;
  detail_count: number;
}
