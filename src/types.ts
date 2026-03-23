export interface IndustrialZone {
  id: string;
  ten_kcn: string;
  ma_kcn: string;
  toa_do: {
    lat: number;
    lng: number;
  };
  tong_dien_tich_ha: number;
  dien_tich_trong_ha: number;
  ds_nha_dau_tu: string[];
  last_updated: string;
  huyen_thi_xa: string;
  tinh_thanh: string;
  trang_thai: 'draft' | 'active' | 'implementing' | 'suspended' | 'locked';
  chu_dau_tu?: string;
  mst?: string;
  management_unit?: string;
  email?: string;
  phone?: string;
  logo_url?: string;
  nam_thanh_lap?: number;
  so_quyet_dinh?: string;
  ngay_ban_hanh?: string;
  thoi_han_du_an?: string;
  tong_von_dau_tu?: number;
  tien_do_gpmb?: number; // percentage
  co_cau_su_dung_dat?: {
    type: string;
    area: number;
    color: string;
  }[];
  ha_tang_ky_thuat?: string[];
  nganh_nghe_thu_hut?: string[];
  vi_tri_dia_ly?: string;
  boundary?: [number, number][];
  units?: ManagementUnit[];
  compliance_score?: number;
  violations?: { id: string; title: string; status: 'open' | 'closed'; date: string }[];
  licenses?: { id: string; enterprise: string; type: string; expiry: string; status: 'valid' | 'expiring' | 'expired' }[];
  field_photos?: { url: string; caption: string; date: string }[];
  land_plots?: LandPlot[];
  enterprises?: {
    id: string;
    name: string;
    type: string;
    investment_capital: number;
    status: 'active' | 'implementing' | 'suspended';
    land_area: number;
    contact_person: string;
  }[];
  legal_documents?: {
    id: string;
    title: string;
    type: string;
    issue_date: string;
    file_url: string;
    status: 'valid' | 'expired';
  }[];
}

export interface ManagementUnit {
  id: string;
  name: string;
  code: string;
  parentId: string; // KCN ID
  departments: Department[];
}

export interface Department {
  id: string;
  name: string;
  code: string;
  parentId: string; // Unit ID
  personnelIds: string[]; // User IDs
}

export interface SystemConfig {
  appName: string;
  logoUrl: string;
  faviconUrl: string;
  supportEmail: string;
  supportPhone: string;
}

export interface TicketG2B {
  id: string;
  title: string;
  company: string;
  status: 'Đang xử lý' | 'Mới' | 'Hoàn thành' | 'Khác';
  date: string;
}

export interface EnvAlert {
  id: string;
  type: string;
  value: number;
  threshold: number;
  time: string;
}

export type UserRole = 'can_bo' | 'lanh_dao' | 'admin';

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  fullName: string;
  status: 'active' | 'locked';
  mfaEnabled: boolean;
  mfaSetupRequired?: boolean;
  avatar?: string;
  gender?: 'Nam' | 'Nữ';
  dob?: string;
  address?: string;
  position?: string;
  departmentId?: string;
  dataScope?: string | string[];
  settings?: {
    mfaEnabled?: boolean;
    digitalSignature?: {
      name: string;
      provider: string;
      expiry: string;
      status: 'active' | 'expired';
    };
    delegation?: {
      enabled: boolean;
      delegateId: string;
      delegateName: string;
      startDate: string;
      endDate: string;
      scope: 'full' | 'view';
    };
    notifications?: {
      [key: string]: {
        app: boolean;
        email: boolean;
        zalo: boolean;
        sms: boolean;
      };
    };
    appearance?: {
      textSize: 'small' | 'medium' | 'large';
      theme: 'light' | 'dark';
    };
  };
}

export type LandPlotStatus = 
  | 'planning'      // Giai đoạn 1 - Lập quy hoạch (Màu Xám)
  | 'clearance'     // Giai đoạn 2 - Đang GPMB (Màu Cam)
  | 'ready'         // Giai đoạn 3 - Sẵn sàng cho thuê (Màu Xanh lá cây)
  | 'negotiating'   // Giai đoạn 4 - Đang đàm phán (Màu Vàng)
  | 'leased'        // Giai đoạn 5 - Đã cho thuê / Bàn giao (Màu Xanh dương)
  | 'archived_split' // Đã tách thửa
  | 'archived_merged'; // Đã gộp thửa

export interface LeaseContract {
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  contractNumber: string;
  startDate: string;
  endDate: string;
  actualArea: number;
  status: 'active' | 'expired' | 'terminated';
  createdAt: string;
}

export interface LandPlot {
  id: string;
  zoneId: string;
  code: string;
  name?: string;
  area_ha: number;
  unit_price?: number; // Đơn giá tham khảo (tỷ VNĐ/ha hoặc tương đương)
  status: LandPlotStatus;
  boundary: [number, number][];
  owner?: string;
  usage_type: string;
  compliance_score?: number;
  field_photos?: { url: string; caption: string; date: string }[];
  last_updated?: string;
  leaseHistory?: LeaseContract[];
  currentContractId?: string; // ID of the active contract
}

export interface GISLayerPoint {
  id: string;
  type: 'investor' | 'monitoring' | 'alert';
  name: string;
  toa_do: { lat: number; lng: number };
  details?: string;
  status?: string;
  severity?: 'low' | 'medium' | 'high';
}

export interface Role {
  id: string;
  name: string;
  code: string;
  userCount: number;
  type: 'system' | 'custom';
  description?: string;
  createdAt: string;
  permissions: RolePermission[];
}

export interface RolePermission {
  module: string;
  moduleName: string;
  actions: {
    view: boolean;
    create: boolean;
    edit: boolean;
    delete: boolean;
    export: boolean;
  };
}

export interface LoginLog {
  id: string;
  user: string;
  email: string;
  ip: string;
  device: string;
  browser: string;
  time: string;
  status: 'success' | 'failed';
}

export type AuthStatus = 'unauthenticated' | 'authenticated';

export type ActiveTab = 
  | 'dashboard' 
  | 'map' 
  | 'industrial_zones' 
  | 'enterprises' 
  | 'legal' 
  | 'infrastructure' 
  | 'environment' 
  | 'safety' 
  | 'g2b' 
  | 'chatbot' 
  | 'ocr' 
  | 'bi' 
  | 'system_admin'
  | 'drafts'
  | 'profile'
  | 'settings';

export interface MasterDataItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  status: 'active' | 'inactive';
  order?: number;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MasterDataCategory {
  id: string;
  code: string;
  name: string;
  module: string;
  moduleName: string;
  recordCount: number;
  status: 'active' | 'inactive';
  description?: string;
  items?: MasterDataItem[];
}
