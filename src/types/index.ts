export type BranchStatus = 'pending' | 'opened' | 'closed';

export interface Brand {
  id: string;
  name: string;
  code_range_start: number;
  code_range_end: number;
  requires_extended_info: boolean;
  created_at: string;
}

export interface Region {
  id: string;
  name: string;
  area_code: string;
  created_at: string;
}

export interface Branch {
  id: string;
  brand_id: string;
  region_id: string;
  arabic_name: string;
  english_name: string;
  branch_number: number;
  tax_number: string | null;
  street: string | null;
  city: string | null;
  status: BranchStatus;
  created_at: string;
  updated_at: string;
  closed_at?: string | null;
  
  // Relations populated by joins
  brands?: Brand;
  regions?: Region;
  assets?: Asset;
}

export interface Asset {
  id: string;
  branch_id: string;
  big_printer_name: string;
  small_printer_name: string;
  serial_number: string;
  created_at: string;
  updated_at: string;
}

export interface BranchInput {
  brand_id: string;
  region_id: string;
  arabic_name: string;
  english_name: string;
  tax_number?: string | null;
  street?: string | null;
  city?: string | null;
  status: BranchStatus;
  
  // Tech Assets fields
  big_printer_name: string;
  small_printer_name: string;
  serial_number: string;
}

export interface DashboardStats {
  totalBranches: number;
  activeBranches: number;
  closedBranches: number;
  totalBrands: number;
  totalRegions: number;
  branchesByBrand: { name: string; count: number }[];
  branchesByRegion: { name: string; count: number }[];
}
