import { IndustrialZone, TicketG2B, EnvAlert, User, Role, MasterDataCategory, MasterDataItem, SystemConfig, GISLayerPoint, LandPlot } from '../types';

export const MOCK_MASTER_DATA: MasterDataCategory[] = [
  {
    id: '1',
    code: 'LOAI_LO_DAT',
    name: 'Danh mục Loại lô đất',
    module: 'industrial_zones',
    moduleName: 'Quản lý KCN',
    recordCount: 5,
    status: 'active',
    description: 'Đất công nghiệp, Đất thương mại, Đất cây xanh...',
    items: [
      { id: '1-1', code: 'DAT_CONG_NGHIEP', name: 'Đất công nghiệp', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '1-2', code: 'DAT_THUONG_MAI', name: 'Đất thương mại', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '1-3', code: 'DAT_CAY_XANH', name: 'Đất cây xanh', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '1-4', code: 'DAT_GIAO_THONG', name: 'Đất giao thông', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '1-5', code: 'DAT_HA_TANG', name: 'Đất hạ tầng kỹ thuật', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    ]
  },
  {
    id: '2',
    code: 'LOAI_TAI_SAN_HA_TANG',
    name: 'Danh mục Loại tài sản hạ tầng',
    module: 'infrastructure',
    moduleName: 'Hạ tầng kỹ thuật',
    recordCount: 4,
    status: 'active',
    description: 'Trạm biến áp, Trạm xử lý nước thải, Đường giao thông...',
    items: [
      { id: '2-1', code: 'TRAM_BIEN_AP', name: 'Trạm biến áp', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '2-2', code: 'TRAM_XLNT', name: 'Trạm xử lý nước thải', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '2-3', code: 'DUONG_GIAO_THONG', name: 'Đường giao thông', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '2-4', code: 'HE_THONG_CHIEU_SANG', name: 'Hệ thống chiếu sáng', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    ]
  },
  {
    id: '3',
    code: 'LOAI_GIAY_PHEP',
    name: 'Danh mục Loại giấy phép',
    module: 'enterprise_project',
    moduleName: 'Doanh nghiệp & Dự án',
    recordCount: 3,
    status: 'active',
    description: 'ĐTM, Giấy phép xây dựng, Giấy chứng nhận đầu tư...',
    items: [
      { id: '3-1', code: 'DTM', name: 'Đánh giá tác động môi trường (ĐTM)', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '3-2', code: 'GPXD', name: 'Giấy phép xây dựng', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '3-3', code: 'GCN_DAU_TU', name: 'Giấy chứng nhận đầu tư', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    ]
  },
  {
    id: '4',
    code: 'LOAI_TICKET',
    name: 'Danh mục Loại ticket',
    module: 'g2b',
    moduleName: 'Ticket G2B',
    recordCount: 4,
    status: 'active',
    description: 'Sự cố điện, Sự cố nước, Hỏi đáp thủ tục...',
    items: [
      { id: '4-1', code: 'SU_CO_DIEN', name: 'Sự cố điện', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '4-2', code: 'SU_CO_NUOC', name: 'Sự cố nước', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '4-3', code: 'HOI_DAP_THU_TUC', name: 'Hỏi đáp thủ tục', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '4-4', code: 'KHIEU_NAI', name: 'Khiếu nại/Phản ánh', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    ]
  },
  {
    id: '5',
    code: 'DIA_GIOI_HANH_CHINH',
    name: 'Danh mục Địa giới hành chính',
    module: 'general',
    moduleName: 'Hệ thống chung',
    recordCount: 3,
    status: 'active',
    description: 'Tỉnh, Huyện, Xã...',
    items: [
      { id: '5-1', code: 'TINH', name: 'Tỉnh/Thành phố trực thuộc TW', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '5-2', code: 'HUYEN', name: 'Quận/Huyện/Thị xã/Thành phố thuộc tỉnh', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '5-3', code: 'XA', name: 'Xã/Phường/Thị trấn', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    ]
  }
];

export const MOCK_ROLES: Role[] = [
  { 
    id: '1', 
    name: 'Quản trị hệ thống', 
    code: 'ADMIN', 
    userCount: 3, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'enterprises', moduleName: 'Quản lý Doanh nghiệp', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'system_admin', moduleName: 'Quản trị hệ thống', actions: { view: true, create: true, edit: true, delete: true, export: true } },
    ]
  },
  { 
    id: '2', 
    name: 'Lãnh đạo Ban Quản lý', 
    code: 'MANAGER', 
    userCount: 5, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'enterprises', moduleName: 'Quản lý Doanh nghiệp', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'bi', moduleName: 'Báo cáo BI', actions: { view: true, create: true, edit: true, delete: true, export: true } },
    ]
  },
  { 
    id: '3', 
    name: 'Cán bộ Hạ tầng', 
    code: 'INFRA_STAFF', 
    userCount: 12, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: false, edit: false, delete: false, export: false } },
      { module: 'infrastructure', moduleName: 'Quản lý Hạ tầng', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: false, edit: false, delete: false, export: false } },
    ]
  },
  { 
    id: '4', 
    name: 'Cán bộ Môi trường', 
    code: 'ENV_STAFF', 
    userCount: 8, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: false, edit: false, delete: false, export: false } },
      { module: 'environment', moduleName: 'Quản lý Môi trường', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: false, edit: false, delete: false, export: false } },
    ]
  },
  { 
    id: '5', 
    name: 'Đại diện Doanh nghiệp', 
    code: 'ENTERPRISE', 
    userCount: 150, 
    type: 'custom', 
    createdAt: '2024-02-15',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: false, edit: false, delete: false, export: false } },
      { module: 'g2b', moduleName: 'Dịch vụ công G2B', actions: { view: true, create: true, edit: true, delete: false, export: false } },
    ]
  },
  { 
    id: '6', 
    name: 'Chuyên viên Tiếp nhận', 
    code: 'RECEPTIONIST', 
    userCount: 4, 
    type: 'custom', 
    createdAt: '2024-03-10',
    permissions: [
      { module: 'g2b', moduleName: 'Dịch vụ công G2B', actions: { view: true, create: false, edit: true, delete: false, export: true } },
    ]
  },
];

export const MOCK_USERS: User[] = [
  { 
    id: '1', 
    username: 'admin', 
    fullName: 'Nguyễn Văn A', 
    email: 'vana@smartipm.vn', 
    phone: '0901234567', 
    role: 'Quản trị viên', 
    status: 'active', 
    mfaEnabled: true, 
    avatar: 'A',
    gender: 'Nam',
    dob: '1985-05-15',
    address: '123 Đường Hạ Long, TP. Hạ Long, Quảng Ninh',
    position: 'Trưởng phòng Công nghệ',
    dataScope: 'Toàn hệ thống'
  },
  { 
    id: '2', 
    username: 'thib', 
    fullName: 'Trần Thị B', 
    email: 'thib@smartipm.vn', 
    phone: '0902345678', 
    role: 'Cán bộ quản lý', 
    status: 'active', 
    mfaEnabled: false, 
    avatar: 'B',
    gender: 'Nữ',
    dob: '1990-08-20',
    address: '456 Đường Trần Hưng Đạo, TP. Hạ Long, Quảng Ninh',
    position: 'Chuyên viên Quản lý KCN',
    dataScope: ['1', '2']
  },
  { 
    id: '3', 
    username: 'vanc', 
    fullName: 'Lê Văn C', 
    email: 'vanc@smartipm.vn', 
    phone: '0903456789', 
    role: 'Lãnh đạo', 
    status: 'locked', 
    mfaEnabled: true, 
    avatar: 'C',
    gender: 'Nam',
    dob: '1978-12-10',
    address: '789 Đường Hùng Vương, TP. Móng Cái, Quảng Ninh',
    position: 'Phó Giám đốc Ban Quản lý',
    dataScope: 'Toàn hệ thống'
  },
  { 
    id: '4', 
    username: 'minhd', 
    fullName: 'Phạm Minh D', 
    email: 'minhd@smartipm.vn', 
    phone: '0904567890', 
    role: 'Cán bộ kỹ thuật', 
    status: 'active', 
    mfaEnabled: false, 
    avatar: 'D',
    gender: 'Nam',
    dob: '1992-03-25',
    address: '101 Đường 30/4, TX. Quảng Yên, Quảng Ninh',
    position: 'Kỹ sư Hạ tầng',
    dataScope: ['3', '4']
  },
  { 
    id: '5', 
    username: 'thanh.nguyen', 
    fullName: 'Nguyễn Văn Thành', 
    email: 'thanh.nguyen@smartipm.vn', 
    phone: '0905678901', 
    role: 'Cán bộ Môi trường', 
    status: 'active', 
    mfaEnabled: false, 
    mfaSetupRequired: true,
    avatar: 'T',
    gender: 'Nam',
    dob: '1988-11-30',
    address: '202 Đường Hạ Long, TP. Hạ Long, Quảng Ninh',
    position: 'Chuyên viên Môi trường',
    dataScope: ['5']
  },
  { id: '6', username: 'hoa.le', fullName: 'Lê Thị Hoa', email: 'hoa.le@smartipm.vn', phone: '0906789012', role: 'Cán bộ quản lý', status: 'active', mfaEnabled: false, avatar: 'H' },
  { id: '7', username: 'dung.pham', fullName: 'Phạm Văn Dũng', email: 'dung.pham@smartipm.vn', phone: '0907890123', role: 'Cán bộ kỹ thuật', status: 'locked', mfaEnabled: false, avatar: 'D' },
  { id: '8', username: 'lan.tran', fullName: 'Trần Thị Lan', email: 'lan.tran@smartipm.vn', phone: '0908901234', role: 'Lãnh đạo', status: 'active', mfaEnabled: true, avatar: 'L' },
  { id: '9', username: 'hung.nguyen', fullName: 'Nguyễn Văn Hùng', email: 'hung.nguyen@smartipm.vn', phone: '0909012345', role: 'Cán bộ Môi trường', status: 'active', mfaEnabled: false, avatar: 'H' },
  { id: '10', username: 'mai.le', fullName: 'Lê Thị Mai', email: 'mai.le@smartipm.vn', phone: '0910123456', role: 'Cán bộ quản lý', status: 'active', mfaEnabled: true, avatar: 'M' },
  { id: '11', username: 'tuan.anh', fullName: 'Nguyễn Tuấn Anh', email: 'tuan.anh@smartipm.vn', phone: '0911234567', role: 'Cán bộ kỹ thuật', status: 'active', mfaEnabled: false, avatar: 'T' },
  { id: '12', username: 'ngoc.anh', fullName: 'Trần Ngọc Anh', email: 'ngoc.anh@smartipm.vn', phone: '0912345678', role: 'Cán bộ Môi trường', status: 'active', mfaEnabled: false, avatar: 'N' },
  { id: '13', username: 'quang.huy', fullName: 'Lê Quang Huy', email: 'quang.huy@smartipm.vn', phone: '0913456789', role: 'Quản trị viên', status: 'active', mfaEnabled: true, avatar: 'Q' },
  { id: '14', username: 'minh.tuan', fullName: 'Phạm Minh Tuấn', email: 'minh.tuan@smartipm.vn', phone: '0914567890', role: 'Cán bộ quản lý', status: 'locked', mfaEnabled: false, avatar: 'M' },
  { id: '15', username: 'thu.ha', fullName: 'Nguyễn Thị Thu Hà', email: 'thu.ha@smartipm.vn', phone: '0915678901', role: 'Lãnh đạo', status: 'active', mfaEnabled: true, avatar: 'T' },
  { id: '16', username: 'viet.hoang', fullName: 'Lê Việt Hoàng', email: 'viet.hoang@smartipm.vn', phone: '0916789012', role: 'Cán bộ kỹ thuật', status: 'active', mfaEnabled: false, avatar: 'V' },
  { id: '17', username: 'thuy.linh', fullName: 'Phạm Thùy Linh', email: 'thuy.linh@smartipm.vn', phone: '0917890123', role: 'Cán bộ Môi trường', status: 'active', mfaEnabled: false, avatar: 'T' },
  { id: '18', username: 'duc.thanh', fullName: 'Nguyễn Đức Thành', email: 'duc.thanh@smartipm.vn', phone: '0918901234', role: 'Cán bộ quản lý', status: 'active', mfaEnabled: true, avatar: 'D' },
  { id: '19', username: 'kim.chi', fullName: 'Trần Kim Chi', email: 'kim.chi@smartipm.vn', phone: '0919012345', role: 'Cán bộ kỹ thuật', status: 'locked', mfaEnabled: false, avatar: 'K' },
  { id: '20', username: 'bao.ngoc', fullName: 'Lê Bảo Ngọc', email: 'bao.ngoc@smartipm.vn', phone: '0920123456', role: 'Lãnh đạo', status: 'active', mfaEnabled: true, avatar: 'B' },
  { id: '21', username: 'gia.huy', fullName: 'Nguyễn Gia Huy', email: 'gia.huy@smartipm.vn', phone: '0921234567', role: 'Cán bộ Môi trường', status: 'active', mfaEnabled: false, avatar: 'G' },
  { id: '22', username: 'thanh.thao', fullName: 'Trần Thanh Thảo', email: 'thanh.thao@smartipm.vn', phone: '0922345678', role: 'Cán bộ quản lý', status: 'active', mfaEnabled: false, avatar: 'T' },
  { id: '23', username: 'minh.tri', fullName: 'Lê Minh Trí', email: 'minh.tri@smartipm.vn', phone: '0923456789', role: 'Cán bộ kỹ thuật', status: 'active', mfaEnabled: true, avatar: 'M' },
  { id: '24', username: 'hong.nhung', fullName: 'Phạm Hồng Nhung', email: 'hong.nhung@smartipm.vn', phone: '0924567890', role: 'Quản trị viên', status: 'active', mfaEnabled: false, avatar: 'H' },
  { id: '25', username: 'quoc.bao', fullName: 'Nguyễn Quốc Bảo', email: 'quoc.bao@smartipm.vn', phone: '0925678901', role: 'Cán bộ quản lý', status: 'locked', mfaEnabled: false, avatar: 'Q' },
];

export const MOCK_SYSTEM_CONFIG: SystemConfig = {
  appName: 'SmartIPM - Nền tảng Quản trị KCN Thông minh',
  logoUrl: 'https://smartipm.vn/logo.png',
  faviconUrl: 'https://smartipm.vn/favicon.ico',
  supportEmail: 'support@smartipm.vn',
  supportPhone: '1900 1234'
};

export const MOCK_ZONES: IndustrialZone[] = [
  {
    id: '1',
    ten_kcn: 'KCN DEEP C Quảng Ninh',
    ma_kcn: 'KCN_DEEP_C_QN',
    toa_do: { lat: 20.9325, lng: 106.8125 },
    tong_dien_tich_ha: 1500,
    dien_tich_trong_ha: 450,
    ds_nha_dau_tu: ['Samsung', 'Foxconn', 'TCL'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Quảng Yên',
    tinh_thanh: 'Quảng Ninh',
    trang_thai: 'active',
    chu_dau_tu: 'Công ty CP Khu công nghiệp Bắc Tiền Phong',
    mst: '0101234567',
    management_unit: 'Ban Quản lý KCN DEEP C',
    email: 'info@deepc.vn',
    phone: '0225 3569 186',
    logo_url: 'https://picsum.photos/seed/deepclogo/100/100',
    nam_thanh_lap: 2016,
    so_quyet_dinh: '123/QĐ-UBND',
    ngay_ban_hanh: '2016-05-15',
    thoi_han_du_an: '50 năm',
    tong_von_dau_tu: 5000, // tỷ VNĐ
    tien_do_gpmb: 85,
    co_cau_su_dung_dat: [
      { type: 'Đất công nghiệp', area: 1000, color: '#3b82f6' },
      { type: 'Đất cây xanh', area: 200, color: '#10b981' },
      { type: 'Đất giao thông', area: 150, color: '#6366f1' },
      { type: 'Đất hạ tầng', area: 100, color: '#f59e0b' },
      { type: 'Đất khác', area: 50, color: '#94a3b8' },
    ],
    land_plots: [
      { id: 'p1', zoneId: 'zone1', code: 'LD-BT-001', name: 'Lô CN-01', area_ha: 10, unit_price: 2.5, status: 'leased', usage_type: 'Đất công nghiệp', owner: 'VinFast', boundary: [], last_updated: '2026-01-15' },
      { id: 'p2', zoneId: 'zone1', code: 'LD-BT-002', name: 'Lô CN-02', area_ha: 15, unit_price: 2.5, status: 'leased', usage_type: 'Đất công nghiệp', owner: 'Foxconn', boundary: [], last_updated: '2026-01-20' },
      { id: 'p3', zoneId: 'zone1', code: 'LD-BT-003', name: 'Lô CN-03', area_ha: 8, unit_price: 2.8, status: 'ready', usage_type: 'Đất công nghiệp', boundary: [], last_updated: '2026-02-10' },
      { id: 'p4', zoneId: 'zone1', code: 'LD-BT-004', name: 'Lô CX-01', area_ha: 5, unit_price: 0, status: 'leased', usage_type: 'Đất cây xanh', boundary: [], last_updated: '2025-12-05' },
      { id: 'p5', zoneId: 'zone1', code: 'LD-BT-005', name: 'Lô GT-01', area_ha: 12, unit_price: 0, status: 'leased', usage_type: 'Đất giao thông', boundary: [], last_updated: '2025-11-12' },
      { id: 'p6', zoneId: 'zone1', code: 'LD-BT-006', name: 'Lô CN-04', area_ha: 20, unit_price: 3.0, status: 'negotiating', usage_type: 'Đất công nghiệp', owner: 'Pegatron', boundary: [], last_updated: '2026-03-01' },
      { id: 'p7', zoneId: 'zone1', code: 'LD-BT-007', name: 'Lô CN-05', area_ha: 15, unit_price: 2.2, status: 'clearance', usage_type: 'Đất công nghiệp', boundary: [], last_updated: '2026-02-25' },
      { id: 'p8', zoneId: 'zone1', code: 'LD-BT-008', name: 'Lô CN-06', area_ha: 10, unit_price: 2.0, status: 'planning', usage_type: 'Đất công nghiệp', boundary: [], last_updated: '2026-03-15' },
    ],
    enterprises: [
      { id: 'e1', name: 'Công ty TNHH Sản xuất và Kinh doanh VinFast', type: 'Sản xuất ô tô', investment_capital: 1500, status: 'active', land_area: 50, contact_person: 'Nguyễn Văn A' },
      { id: 'e2', name: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)', type: 'Linh kiện điện tử', investment_capital: 800, status: 'active', land_area: 30, contact_person: 'Trần Thị B' },
      { id: 'e3', name: 'Công ty TNHH Pegatron Việt Nam', type: 'Thiết bị điện tử', investment_capital: 450, status: 'implementing', land_area: 20, contact_person: 'Lê Văn C' },
    ],
    legal_documents: [
      { id: 'd1', title: 'Quyết định thành lập KCN Bắc Tiền Phong', type: 'Quyết định', issue_date: '2016-05-15', file_url: '#', status: 'valid' },
      { id: 'd2', title: 'Giấy chứng nhận đăng ký đầu tư', type: 'Giấy chứng nhận', issue_date: '2016-06-20', file_url: '#', status: 'valid' },
      { id: 'd3', title: 'Phê duyệt Quy hoạch chi tiết 1/500', type: 'Quy hoạch', issue_date: '2017-02-10', file_url: '#', status: 'valid' },
    ],
    ha_tang_ky_thuat: ['Trạm biến áp 110/22kV', 'Nhà máy nước 30.000m3/ngày', 'Cảng biển nước sâu'],
    nganh_nghe_thu_hut: ['Điện tử', 'Lắp ráp ô tô', 'Logistics', 'Công nghiệp phụ trợ'],
    vi_tri_dia_ly: 'Nằm tại TX. Quảng Yên, kết nối trực tiếp với cao tốc Hạ Long - Hải Phòng.',
    boundary: [
      [20.945, 106.800],
      [20.945, 106.825],
      [20.920, 106.825],
      [20.920, 106.800]
    ],
    compliance_score: 92,
    violations: [
      { id: 'v1', title: 'Xả nước thải vượt ngưỡng nhẹ tại lô A2', status: 'closed', date: '2025-12-10' }
    ],
    licenses: [
      { id: 'l1', enterprise: 'Samsung Electronics', type: 'Giấy phép xả thải', expiry: '2026-05-20', status: 'expiring' },
      { id: 'l2', enterprise: 'Foxconn', type: 'Giấy phép PCCC', expiry: '2027-10-15', status: 'valid' }
    ],
    field_photos: [
      { url: 'https://picsum.photos/seed/deepc1/800/600', caption: 'Cổng chính KCN DEEP C', date: '2026-01-15' },
      { url: 'https://picsum.photos/seed/deepc2/800/600', caption: 'Hệ thống xử lý nước thải tập trung', date: '2026-02-10' },
      { url: 'https://picsum.photos/seed/deepc3/800/600', caption: 'Lô đất A1 đang san lấp', date: '2026-03-01' }
    ],
    units: [
      {
        id: 'u1',
        name: 'Ban Quản lý KCN DEEP C',
        code: 'BQL_DEEP_C',
        parentId: '1',
        departments: [
          { id: 'd1', name: 'Phòng Tài nguyên & Môi trường', code: 'P_TNMT', parentId: 'u1', personnelIds: ['5', '9', '12'] },
          { id: 'd2', name: 'Phòng Quản lý Doanh nghiệp', code: 'P_QLDN', parentId: 'u1', personnelIds: ['2', '6', '10'] }
        ]
      }
    ]
  },
  {
    id: '2',
    ten_kcn: 'KCN Texhong Hải Hà',
    ma_kcn: 'KCN_TEXHONG_HH',
    toa_do: { lat: 21.4550, lng: 107.7550 },
    tong_dien_tich_ha: 660,
    dien_tich_trong_ha: 120,
    ds_nha_dau_tu: ['Texhong Group', 'Yarn Co'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Hải Hà',
    tinh_thanh: 'Quảng Ninh',
    trang_thai: 'active',
    chu_dau_tu: 'Công ty TNHH KCN Texhong Hải Hà Việt Nam',
    management_unit: 'Ban Quản lý KCN Texhong',
    email: 'contact@texhong.com',
    phone: '0203 3768 888',
    logo_url: 'https://picsum.photos/seed/texhonglogo/100/100',
    nam_thanh_lap: 2014,
    ha_tang_ky_thuat: ['Trạm biến áp 220kV', 'Nhà máy xử lý nước thải 20.000m3/ngày', 'Hệ thống cấp nước sạch'],
    nganh_nghe_thu_hut: ['Dệt may', 'Sản xuất sợi', 'Nhuộm', 'Phụ liệu may mặc'],
    vi_tri_dia_ly: 'Nằm tại huyện Hải Hà, có cảng biển riêng và gần cửa khẩu Móng Cái.',
    boundary: [
      [21.465, 107.745],
      [21.465, 107.765],
      [21.445, 107.765],
      [21.445, 107.745]
    ],
    compliance_score: 85,
    violations: [],
    licenses: [
      { id: 'l3', enterprise: 'Texhong Group', type: 'Giấy phép môi trường', expiry: '2026-04-10', status: 'expiring' }
    ],
    field_photos: [
      { url: 'https://picsum.photos/seed/texhong1/800/600', caption: 'Toàn cảnh KCN Texhong', date: '2026-01-20' }
    ],
    units: []
  },
  {
    id: '3',
    ten_kcn: 'KCN Việt Hưng',
    ma_kcn: 'KCN_VIET_HUNG',
    toa_do: { lat: 20.9850, lng: 107.0150 },
    tong_dien_tich_ha: 300,
    dien_tich_trong_ha: 80,
    ds_nha_dau_tu: ['Thành Công Group', 'Skoda Auto'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Hạ Long',
    tinh_thanh: 'Quảng Ninh',
    trang_thai: 'implementing',
    chu_dau_tu: 'Công ty CP Phát triển KCN Việt Hưng',
    management_unit: 'Ban Quản lý KCN Việt Hưng',
    email: 'info@viethungip.vn',
    phone: '0203 3656 999',
    logo_url: 'https://picsum.photos/seed/viethunglogo/100/100',
    nam_thanh_lap: 2006,
    ha_tang_ky_thuat: ['Điện lưới quốc gia', 'Cáp quang tốc độ cao', 'Nhà máy nước sạch'],
    nganh_nghe_thu_hut: ['Sản xuất ô tô', 'Linh kiện điện tử', 'Công nghệ cao'],
    vi_tri_dia_ly: 'Nằm tại TP. Hạ Long, gần cảng Cái Lân và cao tốc Hạ Long - Vân Đồn.',
    boundary: [
      [20.995, 107.005],
      [20.995, 107.025],
      [20.975, 107.025],
      [20.975, 107.005]
    ],
    compliance_score: 78,
    violations: [
      { id: 'v2', title: 'Chưa nộp báo cáo giám sát môi trường Q4/2025', status: 'open', date: '2026-01-15' }
    ],
    licenses: [],
    field_photos: [
      { url: 'https://picsum.photos/seed/viethung1/800/600', caption: 'Khu vực nhà máy Skoda', date: '2026-02-25' }
    ],
    units: []
  },
  {
    id: '4',
    ten_kcn: 'KCN Sông Khoai (Amata)',
    ma_kcn: 'KCN_SONG_KHOAI',
    toa_do: { lat: 20.9550, lng: 106.8350 },
    tong_dien_tich_ha: 714,
    dien_tich_trong_ha: 500,
    ds_nha_dau_tu: ['Jinko Solar', 'Amata Group'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Quảng Yên',
    tinh_thanh: 'Quảng Ninh',
    trang_thai: 'active',
    chu_dau_tu: 'Công ty CP Amata Hạ Long',
    management_unit: 'Ban Quản lý KCN Sông Khoai',
    email: 'info@amata.com',
    phone: '0203 3888 999',
    logo_url: 'https://picsum.photos/seed/amatalogo/100/100',
    nam_thanh_lap: 2018,
    ha_tang_ky_thuat: ['Hạ tầng đồng bộ', 'Trạm biến áp 110kV', 'Hệ thống thoát nước mưa riêng biệt'],
    nganh_nghe_thu_hut: ['Công nghệ cao', 'Năng lượng tái tạo', 'Sản xuất tấm pin năng lượng mặt trời'],
    vi_tri_dia_ly: 'Nằm tại TX. Quảng Yên, thuộc khu kinh tế ven biển Quảng Yên.',
    units: []
  },
  {
    id: '5',
    ten_kcn: 'KCN Đông Mai',
    ma_kcn: 'KCN_DONG_MAI',
    toa_do: { lat: 21.0250, lng: 106.8850 },
    tong_dien_tich_ha: 168,
    dien_tich_trong_ha: 15,
    ds_nha_dau_tu: ['Foxconn', 'Bumjin Electronics'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Quảng Yên',
    tinh_thanh: 'Quảng Ninh',
    trang_thai: 'suspended',
    chu_dau_tu: 'Tổng Công ty Viglacera - CTCP',
    management_unit: 'Ban Quản lý KCN Đông Mai',
    email: 'info@viglacera.com.vn',
    phone: '0203 3555 666',
    logo_url: 'https://picsum.photos/seed/viglaceralogo/100/100',
    nam_thanh_lap: 2008,
    ha_tang_ky_thuat: ['Trạm biến áp 110kV', 'Nhà máy nước 10.000m3/ngày'],
    nganh_nghe_thu_hut: ['Điện tử', 'Cơ khí', 'Vật liệu xây dựng cao cấp'],
    vi_tri_dia_ly: 'Nằm tại TX. Quảng Yên, tiếp giáp Quốc lộ 18.',
    units: []
  }
];

export const MOCK_LAND_PLOTS: LandPlot[] = [
  {
    id: 'lp1',
    zoneId: '1',
    code: 'A1-01',
    area_ha: 15.5,
    status: 'leased',
    boundary: [
      [20.940, 106.805],
      [20.940, 106.815],
      [20.935, 106.815],
      [20.935, 106.805]
    ],
    owner: 'Samsung Electronics',
    usage_type: 'Sản xuất điện tử',
    compliance_score: 95,
    field_photos: [
      { url: 'https://picsum.photos/seed/plot1/800/600', caption: 'Nhà máy Samsung A1-01', date: '2026-02-15' }
    ]
  },
  {
    id: 'lp2',
    zoneId: '1',
    code: 'A1-02',
    area_ha: 12.0,
    status: 'ready',
    boundary: [
      [20.940, 106.815],
      [20.940, 106.820],
      [20.935, 106.820],
      [20.935, 106.815]
    ],
    usage_type: 'Đất công nghiệp',
    field_photos: [
      { url: 'https://picsum.photos/seed/plot2/800/600', caption: 'Lô đất trống A1-02', date: '2026-03-01' }
    ]
  },
  {
    id: 'lp3',
    zoneId: '4',
    code: 'SK-01',
    area_ha: 25.0,
    status: 'negotiating',
    boundary: [
      [20.960, 106.830],
      [20.960, 106.840],
      [20.950, 106.840],
      [20.950, 106.830]
    ],
    owner: 'Jinko Solar',
    usage_type: 'Năng lượng tái tạo',
    compliance_score: 88
  }
];

export const MOCK_GIS_POINTS: GISLayerPoint[] = [
  { id: 'p1', type: 'monitoring', name: 'Trạm quan trắc nước thải DEEP C', toa_do: { lat: 20.9350, lng: 106.8150 }, status: 'Hoạt động', details: 'Chỉ số COD: 140mg/l' },
  { id: 'p2', type: 'monitoring', name: 'Trạm quan trắc khí thải Việt Hưng', toa_do: { lat: 20.9880, lng: 107.0180 }, status: 'Hoạt động', details: 'Chỉ số PM2.5: 45µg/m3' },
  { id: 'p3', type: 'alert', name: 'Sự cố rò rỉ nhẹ - Lô A1 KCN Sông Khoai', toa_do: { lat: 20.9500, lng: 106.8300 }, status: 'Đang xử lý', severity: 'medium', details: 'Đã khoanh vùng khu vực' },
  { id: 'p4', type: 'alert', name: 'Cảnh báo cháy rừng gần KCN Texhong', toa_do: { lat: 21.4580, lng: 107.7580 }, status: 'Đang theo dõi', severity: 'low', details: 'Lực lượng PCCC đã ứng trực' },
  { id: 'p5', type: 'investor', name: 'Nhà máy Foxconn Đông Mai', toa_do: { lat: 21.0230, lng: 106.8830 }, details: 'Lắp ráp linh kiện điện tử' },
  { id: 'p6', type: 'investor', name: 'Nhà máy Skoda Việt Hưng', toa_do: { lat: 20.9820, lng: 107.0120 }, details: 'Sản xuất ô tô' },
  { id: 'p7', type: 'monitoring', name: 'Điểm quan trắc Hải Hà', toa_do: { lat: 21.4560, lng: 107.7560 }, status: 'Hoạt động' },
  { id: 'p8', type: 'alert', name: 'Vượt ngưỡng bụi mịn TP. Hạ Long', toa_do: { lat: 20.9580, lng: 107.0880 }, status: 'Cảnh báo', severity: 'high', details: 'Ảnh hưởng từ hoạt động khai thác than' },
];

export const MOCK_TICKETS: TicketG2B[] = [
  {
    id: '1',
    title: 'Đề nghị hỗ trợ thủ tục cấp phép xây dựng mở rộng xưởng',
    company: 'Công ty TNHH Foxconn Việt Nam (Đông Mai)',
    status: 'Đang xử lý',
    date: '16/3/2026'
  },
  {
    id: '2',
    title: 'Báo cáo sự cố mất điện khu vực lô B2',
    company: 'Công ty TNHH Texhong Hải Hà',
    status: 'Mới',
    date: '16/3/2026'
  },
  {
    id: '3',
    title: 'Nộp báo cáo giám sát môi trường định kỳ Q1/2026',
    company: 'Công ty TNHH Jinko Solar Việt Nam',
    status: 'Hoàn thành',
    date: '16/3/2026'
  },
  {
    id: '4',
    title: 'Xin gia hạn thời gian nộp hồ sơ PCCC',
    company: 'Công ty TNHH Skoda Việt Nam',
    status: 'Khác',
    date: '16/3/2026'
  }
];

export const MOCK_ALERTS: EnvAlert[] = [
  {
    id: '1',
    type: 'Vượt ngưỡng COD',
    value: 160,
    threshold: 150,
    time: '17:00:00 16/3/2026'
  },
  {
    id: '2',
    type: 'Vượt ngưỡng PM2.5',
    value: 65,
    threshold: 50,
    time: '01:30:00 16/3/2026'
  },
  {
    id: '3',
    type: 'Vượt ngưỡng SO2',
    value: 210,
    threshold: 200,
    time: '10:00:00 16/3/2026'
  }
];

export const INVESTMENT_DATA = [
  { name: 'T1', value: 1200 },
  { name: 'T2', value: 2100 },
  { name: 'T3', value: 1800 },
  { name: 'T4', value: 2200 },
  { name: 'T5', value: 2800 },
  { name: 'T6', value: 3200 },
];

export const G2B_STATUS_DATA = [
  { name: 'Thủ tục', processing: 45, completed: 15 },
  { name: 'Hạ tầng', processing: 30, completed: 5 },
  { name: 'Môi trường', processing: 20, completed: 10 },
];
