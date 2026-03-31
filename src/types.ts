export interface IndustrialZone {
  id: string;
  ten_kcn: string;
  ma_kcn: string;
  toa_do?: {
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
  is_example?: boolean;
  projects?: InvestmentProject[];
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

export interface EmailConfig {
  smtpServer: string;
  port: number;
  username: string;
  password?: string;
  encryption: 'None' | 'SSL' | 'TLS';
}

export interface SMSConfig {
  apiUrl: string;
  apiKey?: string;
  brandname: string;
}

export interface SystemParameters {
  maxUploadSizeMB: number;
  allowedFileFormats: string[];
  sessionTimeoutMinutes: number;
  maxLoginFailures: number;
  passwordPolicy: {
    minLength: number;
    requireUppercase: boolean;
    requireNumber: boolean;
    requireSpecialChar: boolean;
  };
}

export interface SLARule {
  id: string;
  ticketType: string;
  commitmentTime: number; // in hours
  reminderTime: number; // in hours before deadline
  escalationAction: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  eventGroup: string;
  channel: 'Email' | 'SMS' | 'Push';
  subject?: string;
  content: string;
  status: 'active' | 'inactive';
  variables: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SystemConfig {
  appName: string;
  logoUrl: string;
  faviconUrl: string;
  supportEmail: string;
  supportPhone: string;
  emailConfig?: EmailConfig;
  smsConfig?: SMSConfig;
  parameters?: SystemParameters;
}

export interface TicketG2B {
  id: string;
  title: string;
  description: string;
  companyId: string;
  companyName: string;
  status: 'Mới' | 'Đang xử lý' | 'Chờ bổ sung' | 'Hoàn thành';
  category: 'Hạ tầng' | 'Môi trường' | 'Hành chính' | 'Khác';
  priority: 'Thấp' | 'Trung bình' | 'Cao' | 'Khẩn cấp';
  date: string;
  updatedAt: string;
  attachments?: { name: string; url: string; size: number; type: string }[];
  timeline: { status: string; date: string; note?: string; user?: string }[];
  messages: { id: string; senderId: string; senderName: string; content: string; timestamp: string; isPublic: boolean; attachments?: { name: string; url: string }[] }[];
  linkedWorkOrderId?: string;
  workOrderStatus?: 'pending' | 'in_progress' | 'completed';
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: { title: string; url: string }[];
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
  enterpriseId?: string;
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
  boundary?: [number, number][];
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

export interface EnterpriseLicense {
  id: string;
  type: string;
  number: string;
  issueDate: string;
  expiryDate: string;
  issuer: string;
  status: 'valid' | 'expiring' | 'expired';
  fileUrl?: string;
}

export interface EnterpriseViolation {
  id: string;
  title: string;
  severity: 'low' | 'medium' | 'high';
  date: string;
  status: 'open' | 'closed';
  content?: string;
  remediationDate?: string;
}

export interface Enterprise {
  id: string;
  externalId?: string; // For National Business Registration Portal sync
  name: string;
  legalRepresentative: string;
  taxCode: string;
  industrialZoneId: string;
  industrialZoneName: string;
  industry: string;
  status: 'active' | 'implementing' | 'suspended' | 'locked';
  capitalType: 'FDI' | 'DDI';
  nationality: string;
  landArea: number;
  activeProjectsCount: number;
  activeLeaseContractsCount: number;
  
  // ERC Details
  ercNumber: string;
  ercIssueDate: string;
  ercIssuer: string;
  
  // Capital
  registeredCapitalVND: number;
  registeredCapitalUSD: number;
  
  // Personnel
  laborVN: number;
  laborForeign: number;
  
  // Additional Info
  type: string; // Loại hình doanh nghiệp
  position: string; // Chức vụ người đại diện
  
  // Contact
  headquarters: string;
  email: string;
  website?: string;
  hotline: string;
  
  // Compliance & Stats
  lateReportsCount: number;
  openTicketsCount: number;
  licenses: EnterpriseLicense[];
  violations: EnterpriseViolation[];
  
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 
  | 'contact'      // Bước 1 - Tiếp xúc (Màu Xám)
  | 'survey'       // Bước 2 - Khảo sát (Màu Xanh lơ)
  | 'proposal'     // Bước 3 - Đề xuất thuê đất (Màu Vàng)
  | 'irc_granted'  // Bước 4 - Cấp IRC (Màu Xanh dương)
  | 'construction' // Bước 5 - Cấp phép xây dựng (Màu Cam)
  | 'operation'    // Bước 6 - Đưa vào hoạt động thương mại (Màu Xanh lá cây)
  | 'suspended'    // Tạm ngưng
  | 'terminated';  // Chấm dứt

export interface ProjectDisbursement {
  id: string;
  date: string;
  period: string; // e.g., "Q1/2024", "6 tháng đầu năm 2024"
  amountVND: number;
  amountUSD: number;
  note: string;
  reportFileUrl?: string;
  status: 'submitted' | 'locked' | 'violation';
  isSigned: boolean;
  signedAt?: string;
  signedBy?: string;
}

export interface ProjectLaborReport {
  id: string;
  date: string;
  period: string;
  totalLabor: number;
  laborVN: number;
  laborForeign: number;
  laborFemale: number;
  note: string;
  reportFileUrl?: string;
  status: 'submitted' | 'locked' | 'violation';
  isSigned: boolean;
  signedAt?: string;
  signedBy?: string;
}

export interface ProjectFieldPhoto {
  id: string;
  url: string;
  caption: string;
  date: string;
  source: 'mobile' | 'uav';
  coordinates?: { lat: number; lng: number };
}

export interface ProjectMilestone {
  id: string;
  title: string;
  date: string;
  status: 'completed' | 'pending';
  desc: string;
}

export interface InvestmentProject {
  id: string;
  name: string;
  code: string; // Mã số Dự án / Mã IRC
  investorId: string;
  investorName: string;
  enterpriseId?: string; // ID của doanh nghiệp chủ quản
  enterpriseName?: string;
  
  // Legal Info
  ircNumber?: string;
  ircIssueDate?: string;
  ircRevision?: number;
  issuingAuthority?: string;
  objective?: string;
  capacity?: string;
  landAreaHa: number;
  industrialZoneId: string;
  industrialZoneName: string;
  landPlotCode: string;
  
  // Capital & Disbursement
  totalInvestmentVND: number; // Tỷ VNĐ
  totalInvestmentUSD: number; // Triệu USD
  implementedCapitalVND?: number;
  implementedCapitalUSD?: number;
  disbursementHistory?: ProjectDisbursement[];
  
  // Labor
  laborVN_Registered?: number;
  laborForeign_Registered?: number;
  laborVN_Actual?: number;
  laborForeign_Actual?: number;
  laborReports?: ProjectLaborReport[];
  
  // Field & Legal
  fieldPhotos?: ProjectFieldPhoto[];
  legalDocuments?: {
    id: string;
    title: string;
    type: string;
    issueDate: string;
    fileUrl: string;
    status: 'valid' | 'expired';
  }[];

  milestones?: ProjectMilestone[];

  status: ProjectStatus;
  isArchived?: boolean;
  revisionReason?: string;
  adjustmentDate?: string;
  initialIrcIssueDate?: string;
  landPlotIds?: string[]; // Multiple plots
  
  createdAt: string;
  updatedAt: string;
  description?: string;
}

export interface LegalRecord {
  id: string;
  enterpriseId: string;
  enterpriseName: string;
  industrialZoneId: string;
  industrialZoneName: string;
  type: string; // e.g., "PCCC", "GPXD", "IRC", "ĐTM"
  typeName: string; // e.g., "Phòng cháy chữa cháy"
  number: string;
  issueDate?: string;
  expiryDate?: string;
  status: 'valid' | 'expiring' | 'expired' | 'missing';
  fileUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceRecord {
  id: string;
  recordCode: string; // Mã hồ sơ
  enterpriseId: string;
  enterpriseName: string;
  industrialZoneId: string;
  industrialZoneName: string;
  reportType: 'environment' | 'labor' | 'fire_safety' | 'investment' | 'violation';
  reportName: string;
  period?: string; // e.g., "Q1/2024", "6 tháng đầu năm 2024"
  submissionDate?: string;
  deadline?: string;
  remediationDeadline?: string;
  status: 'submitted' | 'pending' | 'overdue' | 'rejected' | 'remedied' | 'closed';
  severity?: 'low' | 'medium' | 'high';
  content?: string;
  fileUrl?: string; // Original report file
  reportScanUrl?: string; // Scan of the signed report
  evidencePhotos?: string[]; // Site photos
  history?: ComplianceHistoryItem[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceHistoryItem {
  id: string;
  timestamp: string;
  action: string;
  userName: string;
  userRole: string;
  content: string;
  attachments?: { id: string; name: string; url: string; type: 'image' | 'pdf' | 'other' }[];
  type: 'update' | 'status_change' | 'alert' | 'remediation';
}

export interface FileVersion {
  id: string;
  version: string;
  fileName: string;
  fileUrl: string;
  fileSize: string;
  uploader: string;
  createdAt: string;
  comment?: string;
}

export interface OCRRecord {
  id: string;
  recordCode: string;
  recordName: string;
  fileName: string;
  fileFormat: string;
  fileSize: string;
  uploader: string;
  version: string;
  versionHistory?: FileVersion[];
  isLocked?: boolean;
  lockedBy?: string;
  lockedAt?: string;
  isDeleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
  originalPath?: string;
  retentionDays?: number;
  type: string;
  folderId: string;
  linkedObject: {
    id: string;
    name: string;
    type: 'ENTERPRISE' | 'INFRASTRUCTURE';
  };
  documentNumber: string;
  expiryDate: string;
  status: 'Hợp lệ' | 'Sắp hết hạn' | 'Hết hạn';
  ocrResult: 'Thành công' | 'Cần kiểm tra' | 'Chờ xử lý';
  fileUrl?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface FolderPermission {
  id: string;
  targetId: string; // User ID, Role ID, or Department ID
  targetName: string;
  targetType: 'USER' | 'ROLE' | 'DEPARTMENT';
  level: 'VIEWER' | 'EDITOR' | 'MANAGER';
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null;
  path: string; // e.g., "/root/kcn-vsip"
  isInheriting: boolean;
  isWatermarkEnabled: boolean;
  isDeleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
  originalPath?: string;
  retentionDays?: number;
  permissions: FolderPermission[];
  createdAt: string;
  updatedAt: string;
  childFolderIds: string[];
  fileIds: string[];
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  timestamp: string;
  module: string;
  recordId: string;
  ipAddress?: string;
  fileIds?: string[];
  priority?: 'LOW' | 'MEDIUM' | 'HIGH';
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
