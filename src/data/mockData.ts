import { IndustrialZone, TicketG2B, EnvAlert, User, Role, MasterDataCategory, MasterDataItem, SystemConfig, GISLayerPoint, LandPlot, Enterprise, InvestmentProject, AuditLog, SLARule, NotificationTemplate, NotificationJob, NotificationLog, LegalRecord, ComplianceRecord, OCRRecord, Folder, ComplianceAlert, ComplianceTicket } from '../types';

export const MOCK_LEGAL_RECORDS: LegalRecord[] = [
  {
    id: 'lr1',
    enterpriseId: 'e1',
    enterpriseName: 'Công ty TNHH Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'PCCC',
    typeName: 'Phòng cháy chữa cháy',
    number: 'PCCC-2023-001',
    issueDate: '2023-01-01',
    expiryDate: '2026-04-01',
    status: 'expiring',
    fileUrl: 'https://example.com/pccc.pdf',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01'
  },
  {
    id: 'lr2',
    enterpriseId: 'e1',
    enterpriseName: 'Công ty TNHH Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'ĐTM',
    typeName: 'Đánh giá tác động môi trường',
    number: 'MT-2022-045',
    issueDate: '2022-05-10',
    expiryDate: '2027-05-10',
    status: 'valid',
    fileUrl: 'https://example.com/dtm.pdf',
    createdAt: '2022-05-10',
    updatedAt: '2022-05-10'
  },
  {
    id: 'lr3',
    enterpriseId: 'e2',
    enterpriseName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'GPXD',
    typeName: 'Giấy phép Xây dựng',
    number: 'GPXD-QN-2024-088',
    issueDate: '2024-01-15',
    expiryDate: '2025-01-15',
    status: 'expired',
    fileUrl: 'https://example.com/gpxd.pdf',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: 'lr4',
    enterpriseId: 'e3',
    enterpriseName: 'Công ty TNHH Pegatron Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'IRC',
    typeName: 'Giấy chứng nhận đăng ký đầu tư',
    number: 'IRC-2020-Pegatron',
    issueDate: '2020-03-15',
    expiryDate: '2070-03-15',
    status: 'valid',
    fileUrl: 'https://example.com/irc.pdf',
    createdAt: '2020-03-15',
    updatedAt: '2020-03-15'
  },
  {
    id: 'lr5',
    enterpriseId: 'e2',
    enterpriseName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'PCCC',
    typeName: 'Phòng cháy chữa cháy',
    number: '',
    status: 'missing',
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01'
  }
];

export const MOCK_COMPLIANCE_RECORDS: ComplianceRecord[] = [
  {
    id: 'cr1',
    recordCode: 'HS-2024-001',
    enterpriseId: 'e1',
    enterpriseName: 'Công ty TNHH Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    reportType: 'environment',
    reportName: 'Báo cáo quan trắc môi trường định kỳ',
    period: 'Quý 1/2024',
    submissionDate: '2024-03-15',
    deadline: '2024-03-31',
    status: 'submitted',
    fileUrl: 'https://example.com/report1.pdf',
    createdAt: '2024-03-15T00:00:00Z',
    updatedAt: '2024-03-15T00:00:00Z'
  },
  {
    id: 'cr2',
    recordCode: 'HS-2024-002',
    enterpriseId: 'e2',
    enterpriseName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    reportType: 'labor',
    reportName: 'Báo cáo tình hình sử dụng lao động',
    period: '6 tháng đầu năm 2024',
    deadline: '2024-07-05',
    status: 'pending',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  },
  {
    id: 'cr3',
    recordCode: 'HS-2024-003',
    enterpriseId: 'e3',
    enterpriseName: 'Công ty TNHH Pegatron Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    reportType: 'fire_safety',
    reportName: 'Báo cáo tự kiểm tra PCCC',
    period: 'Tháng 03/2024',
    deadline: '2024-03-10',
    status: 'overdue',
    notes: 'Doanh nghiệp chưa nộp báo cáo đúng hạn, đã gửi nhắc nhở lần 1.',
    createdAt: '2024-03-01T00:00:00Z',
    updatedAt: '2024-03-10T00:00:00Z'
  },
  {
    id: 'cr4',
    recordCode: 'HS-2024-004',
    enterpriseId: 'e1',
    enterpriseName: 'Công ty TNHH Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    reportType: 'investment',
    reportName: 'Báo cáo tình hình thực hiện dự án đầu tư',
    period: 'Năm 2023',
    submissionDate: '2024-01-20',
    deadline: '2024-01-31',
    status: 'rejected',
    notes: 'Thiếu số liệu giải ngân chi tiết, yêu cầu bổ sung.',
    fileUrl: 'https://example.com/report4.pdf',
    createdAt: '2024-01-20T00:00:00Z',
    updatedAt: '2024-01-25T00:00:00Z'
  },
  {
    id: 'cr5',
    recordCode: 'HS-2026-005',
    enterpriseId: 'e2',
    enterpriseName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    reportType: 'violation',
    reportName: 'Vi phạm xả thải vượt quy chuẩn',
    content: 'Hệ thống xử lý nước thải vận hành không đúng quy trình, chỉ số COD vượt 1.5 lần.',
    remediationDeadline: '2026-04-15',
    status: 'pending',
    severity: 'high',
    reportScanUrl: 'https://example.com/scan_cr5.pdf',
    evidencePhotos: [
      'https://picsum.photos/seed/violation1/800/600',
      'https://picsum.photos/seed/violation2/800/600',
      'https://picsum.photos/seed/violation3/800/600'
    ],
    history: [
      {
        id: 'h1',
        timestamp: '2026-03-20T08:00:00Z',
        action: 'Lập biên bản vi phạm',
        userName: 'Nguyễn Văn Thanh',
        userRole: 'Thanh tra/kiểm tra',
        content: 'Phát hiện vi phạm xả thải tại hố ga số 4. Đã lập biên bản tại hiện trường.',
        type: 'status_change'
      }
    ],
    createdAt: '2026-03-20T08:00:00Z',
    updatedAt: '2026-03-20T08:00:00Z'
  },
  {
    id: 'cr6',
    recordCode: 'HS-2026-006',
    enterpriseId: 'e3',
    enterpriseName: 'Công ty TNHH Pegatron Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    reportType: 'violation',
    reportName: 'Thiếu thiết bị PCCC tại xưởng B',
    content: 'Kiểm tra đột xuất phát hiện thiếu 05 bình chữa cháy tại khu vực kho thành phẩm.',
    remediationDeadline: '2026-03-30',
    status: 'remedied',
    severity: 'medium',
    reportScanUrl: 'https://example.com/scan_cr6.pdf',
    evidencePhotos: [
      'https://picsum.photos/seed/fire1/800/600',
      'https://picsum.photos/seed/fire2/800/600'
    ],
    history: [
      {
        id: 'h2',
        timestamp: '2026-03-10T09:00:00Z',
        action: 'Lập biên bản vi phạm',
        userName: 'Trần Thị Hỏa',
        userRole: 'Thanh tra/kiểm tra',
        content: 'Thiếu thiết bị PCCC theo quy định tại xưởng B.',
        type: 'status_change'
      },
      {
        id: 'h3',
        timestamp: '2026-03-25T14:00:00Z',
        action: 'Cập nhật minh chứng khắc phục',
        userName: 'Đại diện Doanh nghiệp',
        userRole: 'Doanh nghiệp',
        content: 'Đã bổ sung đủ 05 bình chữa cháy mới tại kho thành phẩm.',
        attachments: [
          { id: 'att1', name: 'bien_lai_mua_binh.pdf', url: '#', type: 'pdf' },
          { id: 'att2', name: 'anh_lap_dat.jpg', url: 'https://picsum.photos/seed/fire_fix/800/600', type: 'image' }
        ],
        type: 'remediation'
      }
    ],
    createdAt: '2026-03-10T09:00:00Z',
    updatedAt: '2026-03-25T14:00:00Z'
  }
];

const generateMockOCRRecords = () => {
  const records: OCRRecord[] = [];
  const folderFileMap: Record<string, string[]> = {};
  
  const folders = [
    { id: 'f101', name: 'Khối Pháp chế', kcn: 'KCN DEEP C Quảng Ninh', entId: 'e1', entName: 'Samsung Electronics Việt Nam' },
    { id: 'f102', name: 'Hồ sơ hạ tầng', kcn: 'KCN DEEP C Quảng Ninh', entId: 'e1', entName: 'Samsung Electronics Việt Nam' },
    { id: 'f105', name: 'Hồ sơ pháp lý', kcn: 'KCN DEEP C Quảng Ninh', entId: 'e1', entName: 'Samsung Electronics Việt Nam' },
    { id: 'f106', name: 'Dự án đầu tư', kcn: 'KCN DEEP C Quảng Ninh', entId: 'e1', entName: 'Samsung Electronics Việt Nam' },
    { id: 'f108', name: 'Hồ sơ pháp lý', kcn: 'KCN DEEP C Quảng Ninh', entId: 'e2', entName: 'Foxconn (Hồng Hải)' },
    { id: 'f109', name: 'Dự án đầu tư', kcn: 'KCN DEEP C Quảng Ninh', entId: 'e2', entName: 'Foxconn (Hồng Hải)' },
    { id: 'f3', name: 'Giấy phép IRC/ERC', kcn: 'KCN VSIP', entId: 'e3', entName: 'Pegatron Việt Nam' },
    { id: 'f4', name: 'Hồ sơ PCCC & GPXD', kcn: 'KCN VSIP', entId: 'e3', entName: 'Pegatron Việt Nam' },
    { id: 'f121', name: 'Hồ sơ pháp lý', kcn: 'KCN Bàu Bàng', entId: 'e4', entName: 'Công ty CP Sợi Texhong Hải Hà' },
    { id: 'f131', name: 'Hồ sơ pháp lý', kcn: 'KCN Sông Khoai', entId: 'e6', entName: 'Công ty TNHH Jinko Solar Việt Nam' },
  ];

  const types = ['IRC', 'ERC', 'GPXD', 'ĐTM', 'PCCC', 'Báo cáo thuế', 'Hợp đồng thuê đất', 'Giấy phép lao động'];
  const uploaders = ['Nguyễn Văn A', 'Trần Thị B', 'Lê Văn C', 'Phạm Văn D', 'Hoàng Văn E', 'Vũ Thị F'];

  folders.forEach(f => {
    folderFileMap[f.id] = [];
    for (let i = 1; i <= 40; i++) {
      const fileId = `ocr-${f.id}-${i}`;
      const type = types[Math.floor(Math.random() * types.length)];
      folderFileMap[f.id].push(fileId);
      records.push({
        id: fileId,
        recordCode: `${type}-2024-${f.id}-${i.toString().padStart(3, '0')}`,
        recordName: `${type} - ${f.entName} - Bản số ${i}`,
        fileName: `${type.toLowerCase().replace(/ /g, '_')}_${f.id}_${i}.pdf`,
        fileFormat: 'PDF',
        fileSize: `${(Math.random() * 10 + 1).toFixed(1)} MB`,
        uploader: uploaders[Math.floor(Math.random() * uploaders.length)],
        version: 'v1.0',
        type: type as any,
        folderId: f.id,
        enterpriseId: f.entId,
        linkedObject: {
          id: f.entId,
          name: f.entName,
          type: 'ENTERPRISE'
        },
        documentNumber: `${Math.floor(Math.random() * 1000000000)}`,
        expiryDate: '2030-12-31',
        status: Math.random() > 0.1 ? 'Hợp lệ' : 'Sắp hết hạn',
        ocrResult: 'Thành công',
        industrialZoneId: f.kcn.includes('DEEP C') ? 'kcn-001' : (f.kcn.includes('VSIP') ? 'kcn-002' : 'kcn-003'),
        createdAt: `2024-04-${(i % 28 + 1).toString().padStart(2, '0')}T10:00:00Z`,
        updatedAt: `2024-04-${(i % 28 + 1).toString().padStart(2, '0')}T10:30:00Z`
      });
    }
  });

  return { records, folderFileMap };
};

const { records: generatedRecords, folderFileMap: generatedFolderFileMap } = generateMockOCRRecords();

export const MOCK_OCR_RECORDS: OCRRecord[] = generatedRecords;

export const MOCK_FOLDERS: Folder[] = [
  {
    id: 'f100',
    name: 'KCN DEEP C Quảng Ninh',
    parentId: null,
    path: '/KCN DEEP C Quảng Ninh',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [
      { id: 'p100', targetId: 'role-admin', targetName: 'Quản trị viên', targetType: 'ROLE', level: 'MANAGER' }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: ['f101', 'f102', 'f103'],
    fileIds: []
  },
  {
    id: 'f101',
    name: 'Khối Pháp chế',
    parentId: 'f100',
    path: '/KCN DEEP C Quảng Ninh/Khối Pháp chế',
    isInheriting: true,
    isWatermarkEnabled: true,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f101'] || []
  },
  {
    id: 'f102',
    name: 'Hồ sơ hạ tầng',
    parentId: 'f100',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ hạ tầng',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f102'] || []
  },
  {
    id: 'f103',
    name: 'Hồ sơ doanh nghiệp',
    parentId: 'f100',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ doanh nghiệp',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: ['f104', 'f107'],
    fileIds: []
  },
  {
    id: 'f104',
    name: 'Samsung Electronics Việt Nam',
    parentId: 'f103',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ doanh nghiệp/Samsung Electronics Việt Nam',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: ['f105', 'f106'],
    fileIds: []
  },
  {
    id: 'f105',
    name: 'Hồ sơ pháp lý',
    parentId: 'f104',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ doanh nghiệp/Samsung Electronics Việt Nam/Hồ sơ pháp lý',
    isInheriting: true,
    isWatermarkEnabled: true,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f105'] || []
  },
  {
    id: 'f106',
    name: 'Dự án đầu tư',
    parentId: 'f104',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ doanh nghiệp/Samsung Electronics Việt Nam/Dự án đầu tư',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f106'] || []
  },
  {
    id: 'f107',
    name: 'Foxconn (Hồng Hải)',
    parentId: 'f103',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ doanh nghiệp/Foxconn (Hồng Hải)',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: ['f108', 'f109'],
    fileIds: []
  },
  {
    id: 'f108',
    name: 'Hồ sơ pháp lý',
    parentId: 'f107',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ doanh nghiệp/Foxconn (Hồng Hải)/Hồ sơ pháp lý',
    isInheriting: true,
    isWatermarkEnabled: true,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f108'] || []
  },
  {
    id: 'f109',
    name: 'Dự án đầu tư',
    parentId: 'f107',
    path: '/KCN DEEP C Quảng Ninh/Hồ sơ doanh nghiệp/Foxconn (Hồng Hải)/Dự án đầu tư',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f109'] || []
  },
  {
    id: 'f1',
    name: 'KCN VSIP',
    parentId: null,
    path: '/KCN VSIP',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [
      { id: 'p1', targetId: 'role-admin', targetName: 'Quản trị viên', targetType: 'ROLE', level: 'MANAGER' }
    ],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: ['f2', 'f110'],
    fileIds: []
  },
  {
    id: 'f2',
    name: 'Khối Pháp chế',
    parentId: 'f1',
    path: '/KCN VSIP/Khối Pháp chế',
    isInheriting: true,
    isWatermarkEnabled: true,
    permissions: [
      { id: 'p2', targetId: 'dept-legal', targetName: 'Phòng Pháp chế', targetType: 'DEPARTMENT', level: 'EDITOR' }
    ],
    createdAt: '2024-01-02T00:00:00Z',
    updatedAt: '2024-01-02T00:00:00Z',
    childFolderIds: ['f3', 'f4'],
    fileIds: []
  },
  {
    id: 'f3',
    name: 'Giấy phép IRC/ERC',
    parentId: 'f2',
    path: '/KCN VSIP/Khối Pháp chế/Giấy phép IRC/ERC',
    isInheriting: true,
    isWatermarkEnabled: true,
    permissions: [],
    createdAt: '2024-01-03T00:00:00Z',
    updatedAt: '2024-01-03T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f3'] || []
  },
  {
    id: 'f4',
    name: 'Hồ sơ PCCC & GPXD',
    parentId: 'f2',
    path: '/KCN VSIP/Khối Pháp chế/Hồ sơ PCCC & GPXD',
    isInheriting: false,
    isWatermarkEnabled: true,
    permissions: [
      { id: 'p3', targetId: 'user-1', targetName: 'Nguyễn Văn A', targetType: 'USER', level: 'MANAGER' }
    ],
    createdAt: '2024-01-04T00:00:00Z',
    updatedAt: '2024-01-04T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f4'] || []
  },
  {
    id: 'f110',
    name: 'Hồ sơ doanh nghiệp',
    parentId: 'f1',
    path: '/KCN VSIP/Hồ sơ doanh nghiệp',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: []
  },
  {
    id: 'f120',
    name: 'KCN Bàu Bàng',
    parentId: null,
    path: '/KCN Bàu Bàng',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: ['f121'],
    fileIds: []
  },
  {
    id: 'f121',
    name: 'Hồ sơ pháp lý',
    parentId: 'f120',
    path: '/KCN Bàu Bàng/Hồ sơ pháp lý',
    isInheriting: true,
    isWatermarkEnabled: true,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f121'] || []
  },
  {
    id: 'f130',
    name: 'KCN Sông Khoai',
    parentId: null,
    path: '/KCN Sông Khoai',
    isInheriting: true,
    isWatermarkEnabled: false,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: ['f131'],
    fileIds: []
  },
  {
    id: 'f131',
    name: 'Hồ sơ pháp lý',
    parentId: 'f130',
    path: '/KCN Sông Khoai/Hồ sơ pháp lý',
    isInheriting: true,
    isWatermarkEnabled: true,
    permissions: [],
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    childFolderIds: [],
    fileIds: generatedFolderFileMap['f131'] || []
  }
];

export const MOCK_ENTERPRISES: Enterprise[] = [
  {
    id: 'e1',
    externalId: 'BR-12345',
    name: 'Công ty TNHH Samsung Electronics Việt Nam',
    legalRepresentative: 'Choi Joo Ho',
    taxCode: '0101234567',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    industry: 'Điện tử',
    status: 'active',
    capitalType: 'FDI',
    nationality: 'Hàn Quốc',
    landArea: 50,
    activeProjectsCount: 2,
    activeLeaseContractsCount: 1,
    ercNumber: '0101234567',
    ercIssueDate: '2008-03-25',
    ercIssuer: 'Sở KH&ĐT Bắc Ninh',
    registeredCapitalVND: 22000000000000,
    registeredCapitalUSD: 1000000000,
    laborVN: 5000,
    laborForeign: 200,
    type: 'Công ty TNHH Hai thành viên trở lên',
    position: 'Tổng Giám đốc',
    headquarters: 'KCN Yên Phong I, Xã Yên Trung, Huyện Yên Phong, Tỉnh Bắc Ninh',
    email: 'contact@samsung.com.vn',
    website: 'www.samsung.com/vn',
    hotline: '1800 588 889',
    lateReportsCount: 1,
    openTicketsCount: 2,
    licenses: [
      { id: 'l1', type: 'Giấy phép PCCC', number: 'PCCC-2023-001', issueDate: '2023-01-01', expiryDate: '2026-04-01', issuer: 'Cục Cảnh sát PCCC', status: 'expiring' },
      { id: 'l2', type: 'Giấy phép Môi trường', number: 'MT-2022-045', issueDate: '2022-05-10', expiryDate: '2027-05-10', issuer: 'Bộ Tài nguyên & Môi trường', status: 'valid' },
      { id: 'l3', type: 'Giấy chứng nhận đầu tư', number: 'IRC-2008-001', issueDate: '2008-03-25', expiryDate: '2058-03-25', issuer: 'Ban Quản lý KCN', status: 'valid' }
    ],
    violations: [
      { id: 'v1', title: 'Báo cáo lao động trễ hạn Quý 4/2025', severity: 'medium', date: '2026-01-15', status: 'open' },
      { id: 'v2', title: 'Vi phạm quy định xả thải nhẹ', severity: 'low', date: '2025-11-20', status: 'closed' }
    ],
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: 'e2',
    name: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    legalRepresentative: 'Zhuo Xian Hong',
    taxCode: '0102345678',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    industry: 'Linh kiện điện tử',
    status: 'active',
    capitalType: 'FDI',
    nationality: 'Đài Loan',
    landArea: 30,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0102345678',
    ercIssueDate: '2010-05-12',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 15000000000000,
    registeredCapitalUSD: 650000000,
    laborVN: 3000,
    laborForeign: 150,
    type: 'Công ty Cổ phần',
    position: 'Chủ tịch HĐQT',
    headquarters: 'KCN Quế Võ, Tỉnh Bắc Ninh',
    email: 'info@foxconn.com.vn',
    hotline: '0222 3634 188',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [
      { id: 'l4', type: 'Giấy phép xây dựng', number: 'GPXD-2010-088', issueDate: '2010-06-01', expiryDate: '2011-06-01', issuer: 'Sở Xây dựng', status: 'valid' }
    ],
    violations: [],
    createdAt: '2024-02-20',
    updatedAt: '2024-02-20'
  },
  {
    id: 'e3',
    name: 'Công ty TNHH Pegatron Việt Nam',
    legalRepresentative: 'Chen Chi-Chuan',
    taxCode: '0103456789',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    industry: 'Thiết bị điện tử',
    status: 'implementing',
    capitalType: 'FDI',
    nationality: 'Đài Loan',
    landArea: 20,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0103456789',
    ercIssueDate: '2020-03-15',
    ercIssuer: 'Sở KH&ĐT Hải Phòng',
    registeredCapitalVND: 11000000000000,
    registeredCapitalUSD: 480000000,
    laborVN: 1000,
    laborForeign: 50,
    type: 'Công ty TNHH Một thành viên',
    position: 'Giám đốc Điều hành',
    headquarters: 'KCN Deep C 2A, Hải Phòng',
    email: 'hr@pegatron.com.vn',
    hotline: '0225 3260 123',
    lateReportsCount: 0,
    openTicketsCount: 1,
    licenses: [
      { id: 'l5', type: 'Giấy phép lao động cho người nước ngoài', number: 'GPLĐ-2023-555', issueDate: '2023-08-10', expiryDate: '2025-08-10', issuer: 'Sở LĐ-TB&XH', status: 'valid' }
    ],
    violations: [],
    createdAt: '2024-03-01',
    updatedAt: '2024-03-01'
  },
  {
    id: 'e4',
    name: 'Công ty CP Sợi Texhong Hải Hà',
    legalRepresentative: 'Hong Tian Zhu',
    taxCode: '0104567890',
    industrialZoneId: '2',
    industrialZoneName: 'KCN Texhong Hải Hà',
    industry: 'Dệt may',
    status: 'active',
    capitalType: 'FDI',
    nationality: 'Trung Quốc',
    landArea: 40,
    activeProjectsCount: 3,
    activeLeaseContractsCount: 1,
    ercNumber: '0104567890',
    ercIssueDate: '2014-11-20',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 8000000000000,
    registeredCapitalUSD: 350000000,
    laborVN: 2500,
    laborForeign: 80,
    type: 'Công ty Cổ phần',
    position: 'Phó Tổng Giám đốc',
    headquarters: 'KCN Hải Hà, Quảng Ninh',
    email: 'office@texhong.com.vn',
    hotline: '0203 3765 888',
    lateReportsCount: 2,
    openTicketsCount: 0,
    licenses: [],
    violations: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10'
  },
  {
    id: 'e5',
    name: 'Công ty TNHH Bumjin Electronics Việt Nam',
    legalRepresentative: 'Park Kyu Sang',
    taxCode: '0105678901',
    industrialZoneId: '5',
    industrialZoneName: 'KCN Đông Mai',
    industry: 'Điện tử',
    status: 'suspended',
    capitalType: 'FDI',
    nationality: 'Hàn Quốc',
    landArea: 10,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0105678901',
    ercIssueDate: '2019-07-05',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 2000000000000,
    registeredCapitalUSD: 85000000,
    laborVN: 500,
    laborForeign: 20,
    type: 'Công ty TNHH Hai thành viên trở lên',
    position: 'Giám đốc Tài chính',
    headquarters: 'KCN Đông Mai, Quảng Yên, Quảng Ninh',
    email: 'info@bumjin.com.vn',
    hotline: '0203 3567 123',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [],
    violations: [],
    createdAt: '2024-04-05',
    updatedAt: '2024-04-05'
  },
  {
    id: 'e6',
    name: 'Công ty TNHH Jinko Solar Việt Nam',
    legalRepresentative: 'Chen Kang Ping',
    taxCode: '0106789012',
    industrialZoneId: '4',
    industrialZoneName: 'KCN Sông Khoai (Amata)',
    industry: 'Năng lượng tái tạo',
    status: 'active',
    capitalType: 'FDI',
    nationality: 'Trung Quốc',
    landArea: 25,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0106789012',
    ercIssueDate: '2021-01-12',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 12000000000000,
    registeredCapitalUSD: 520000000,
    laborVN: 1500,
    laborForeign: 60,
    type: 'Công ty TNHH Một thành viên',
    position: 'Trưởng đại diện',
    headquarters: 'KCN Sông Khoai, Quảng Yên, Quảng Ninh',
    email: 'solar@jinko.com.vn',
    hotline: '0203 3888 999',
    lateReportsCount: 0,
    openTicketsCount: 1,
    licenses: [
      { id: 'l7', type: 'Giấy phép nhập khẩu thiết bị', number: 'NK-2024-112', issueDate: '2024-02-15', expiryDate: '2025-02-15', issuer: 'Bộ Công Thương', status: 'valid' }
    ],
    violations: [
      { id: 'v3', title: 'Chưa hoàn thành báo cáo giám sát môi trường định kỳ', severity: 'low', date: '2026-02-10', status: 'open' }
    ],
    createdAt: '2024-05-12',
    updatedAt: '2024-05-12'
  },
  {
    id: 'e8',
    name: 'Công ty TNHH Skoda Việt Nam',
    legalRepresentative: 'Martin Jahn',
    taxCode: '0108901234',
    industrialZoneId: '3',
    industrialZoneName: 'KCN Việt Hưng',
    industry: 'Sản xuất ô tô',
    status: 'implementing',
    capitalType: 'FDI',
    nationality: 'Séc',
    landArea: 35,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0108901234',
    ercIssueDate: '2022-10-10',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 18000000000000,
    registeredCapitalUSD: 780000000,
    laborVN: 800,
    laborForeign: 40,
    type: 'Công ty TNHH Hai thành viên trở lên',
    position: 'Tổng Giám đốc',
    headquarters: 'KCN Việt Hưng, Hạ Long, Quảng Ninh',
    email: 'info@skoda-auto.vn',
    hotline: '0203 3999 888',
    lateReportsCount: 1,
    openTicketsCount: 2,
    licenses: [
      { id: 'l8', type: 'Giấy phép xây dựng nhà máy lắp ráp', number: 'GPXD-2023-045', issueDate: '2023-05-20', expiryDate: '2025-05-20', issuer: 'Sở Xây dựng', status: 'valid' }
    ],
    violations: [],
    createdAt: '2024-07-20',
    updatedAt: '2024-07-20'
  },
  {
    id: 'e9',
    name: 'Công ty TNHH Skoda Việt Nam',
    legalRepresentative: 'Klaus Zellmer',
    taxCode: '0109998887',
    industrialZoneId: '2',
    industrialZoneName: 'KCN Việt Hưng',
    industry: 'Sản xuất ô tô',
    status: 'active',
    capitalType: 'FDI',
    nationality: 'Cộng hòa Séc',
    landArea: 20,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0109998887',
    ercIssueDate: '2024-10-15',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 12000000000000,
    registeredCapitalUSD: 500000000,
    laborVN: 1000,
    laborForeign: 50,
    type: 'Công ty TNHH',
    position: 'Giám đốc Điều hành',
    headquarters: 'KCN Việt Hưng, Hạ Long, Quảng Ninh',
    email: 'info@skoda.com.vn',
    hotline: '0203 3999 888',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [],
    violations: [],
    createdAt: '2024-10-15',
    updatedAt: '2024-10-15'
  },
  {
    id: 'e10',
    name: 'Công ty CP Sợi Texhong Textile',
    legalRepresentative: 'Hong Tian Zhu',
    taxCode: '0104567890',
    industrialZoneId: '3',
    industrialZoneName: 'KCN Texhong Hải Hà',
    industry: 'Dệt may',
    status: 'active',
    capitalType: 'FDI',
    nationality: 'Trung Quốc',
    landArea: 40,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0104567890',
    ercIssueDate: '2014-11-20',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 8000000000000,
    registeredCapitalUSD: 350000000,
    laborVN: 2500,
    laborForeign: 80,
    type: 'Công ty Cổ phần',
    position: 'Chủ tịch HĐQT',
    headquarters: 'KCN Hải Hà, Quảng Ninh',
    email: 'office@texhong.com.vn',
    hotline: '0203 3765 888',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [],
    violations: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10'
  },
  {
    id: 'e7',
    name: 'Công ty CP Tập đoàn Thành Công',
    legalRepresentative: 'Nguyễn Anh Tuấn',
    taxCode: '0107890123',
    industrialZoneId: '3',
    industrialZoneName: 'KCN Việt Hưng',
    industry: 'Sản xuất ô tô',
    status: 'active',
    capitalType: 'DDI',
    nationality: 'Việt Nam',
    landArea: 15,
    activeProjectsCount: 2,
    activeLeaseContractsCount: 1,
    ercNumber: '0107890123',
    ercIssueDate: '2005-06-18',
    ercIssuer: 'Sở KH&ĐT Hà Nội',
    registeredCapitalVND: 5000000000000,
    registeredCapitalUSD: 215000000,
    laborVN: 2000,
    laborForeign: 10,
    type: 'Công ty Cổ phần',
    position: 'Chủ tịch Tập đoàn',
    headquarters: 'KCN Việt Hưng, Hạ Long, Quảng Ninh',
    email: 'contact@thanhcong.vn',
    hotline: '1900 561 288',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [],
    violations: [],
    createdAt: '2024-06-18',
    updatedAt: '2024-06-18'
  },
  {
    id: 'e8',
    name: 'Công ty TNHH Chưa Số Hóa Không Gian',
    legalRepresentative: 'Nguyễn Văn Test',
    taxCode: '0108888888',
    industrialZoneId: 'chua-so-hoa',
    industrialZoneName: 'KCN Chưa Số Hóa',
    industry: 'Phần mềm',
    status: 'active',
    capitalType: 'DDI',
    nationality: 'Việt Nam',
    landArea: 5,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0108888888',
    ercIssueDate: '2025-01-01',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 1000000000000,
    registeredCapitalUSD: 40000000,
    laborVN: 100,
    laborForeign: 5,
    type: 'Công ty TNHH',
    position: 'Giám đốc',
    headquarters: 'Khu vực chưa xác định',
    email: 'test@chua-so-hoa.vn',
    hotline: '0123456789',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [],
    violations: [],
    createdAt: '2025-01-01',
    updatedAt: '2025-01-01'
  },
  {
    id: 'e-aaaa',
    name: 'Doanh nghiệp AAAA (Chưa số hóa)',
    legalRepresentative: 'Nguyễn Văn AAAA',
    taxCode: '0109999999',
    industrialZoneId: 'zone-aaaa',
    industrialZoneName: 'KCN AAAA',
    industry: 'Công nghệ cao',
    status: 'active',
    capitalType: 'DDI',
    nationality: 'Việt Nam',
    landArea: 5,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0109999999',
    ercIssueDate: '2024-01-01',
    ercIssuer: 'Sở KH&ĐT Quảng Ninh',
    registeredCapitalVND: 100000000000,
    registeredCapitalUSD: 4000000,
    laborVN: 100,
    laborForeign: 5,
    type: 'Công ty TNHH Một thành viên',
    position: 'Giám đốc',
    headquarters: 'Quảng Ninh',
    email: 'test@aaaa.vn',
    hotline: '0909999999',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [],
    violations: [],
    createdAt: '2024-03-24',
    updatedAt: '2024-03-24'
  },
  {
    id: 'e11',
    name: 'Công ty Cổ phần Sữa Việt Nam (Vinamilk)',
    legalRepresentative: 'Mai Kiều Liên',
    taxCode: '0300588569',
    industrialZoneId: '2',
    industrialZoneName: 'KCN Texhong Hải Hà',
    industry: 'Thực phẩm & Đồ uống',
    status: 'active',
    capitalType: 'DDI',
    nationality: 'Việt Nam',
    landArea: 15,
    activeProjectsCount: 1,
    activeLeaseContractsCount: 1,
    ercNumber: '0300588569',
    ercIssueDate: '2003-11-20',
    ercIssuer: 'Sở KH&ĐT TP.HCM',
    registeredCapitalVND: 20000000000000,
    registeredCapitalUSD: 850000000,
    laborVN: 2000,
    laborForeign: 10,
    type: 'Công ty Cổ phần',
    position: 'Tổng Giám đốc',
    headquarters: '10 Tân Trào, Phường Tân Phú, Quận 7, TP.HCM',
    email: 'vinamilk@vinamilk.com.vn',
    website: 'www.vinamilk.com.vn',
    hotline: '1900 636 979',
    lateReportsCount: 0,
    openTicketsCount: 0,
    licenses: [
      { id: 'l6', type: 'Giấy chứng nhận ATVSTP', number: 'ATTP-2024-001', issueDate: '2024-01-01', expiryDate: '2027-01-01', issuer: 'Cục An toàn thực phẩm', status: 'valid' }
    ],
    violations: [],
    createdAt: '2024-06-01',
    updatedAt: '2024-06-01'
  }
];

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
  },
  {
    id: '6',
    code: 'TINH_THANH',
    name: 'Danh mục Tỉnh/Thành phố',
    module: 'general',
    moduleName: 'Hệ thống chung',
    recordCount: 63,
    status: 'active',
    description: 'Danh sách 63 tỉnh thành phố Việt Nam',
    items: [
      { id: '6-1', code: 'HN', name: 'Hà Nội', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-2', code: 'HCM', name: 'TP. Hồ Chí Minh', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-3', code: 'HP', name: 'Hải Phòng', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-4', code: 'DN', name: 'Đà Nẵng', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-5', code: 'CT', name: 'Cần Thơ', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-6', code: 'QN', name: 'Quảng Ninh', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-7', code: 'BN', name: 'Bắc Ninh', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-8', code: 'BD', name: 'Bình Dương', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-9', code: 'DNA', name: 'Đồng Nai', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
      { id: '6-10', code: 'LA', name: 'Long An', status: 'active', createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    ]
  }
];

export const MOCK_ROLES: Role[] = [
  { 
    id: 'super_admin', 
    name: 'Super Admin', 
    code: 'SUPER_ADMIN', 
    userCount: 1, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'enterprises', moduleName: 'Quản lý Doanh nghiệp', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'system_admin', moduleName: 'Hệ thống', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'map', moduleName: 'Bản đồ GIS', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'legal', moduleName: 'Hồ sơ pháp lý', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'infrastructure', moduleName: 'Hạ tầng kỹ thuật', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'environment', moduleName: 'Môi trường & Quan trắc', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'safety', moduleName: 'An toàn & Sự cố', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'g2b', moduleName: 'Dịch vụ công G2B', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'chatbot', moduleName: 'AI Chatbot', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'ai_analytics', moduleName: 'Thống kê AI', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'ai_correction', moduleName: 'Hiệu đính AI', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'ocr', moduleName: 'AI OCR', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'bi', moduleName: 'Báo cáo BI', actions: { view: true, create: true, edit: true, delete: true, export: true } },
    ]
  },
  { 
    id: 'management_board', 
    name: 'Ban quản lý KCN/CCN', 
    code: 'MANAGEMENT_BOARD', 
    userCount: 15, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'legal', moduleName: 'Hồ sơ pháp lý', actions: { view: true, create: false, edit: true, delete: false, export: true } },
      { module: 'g2b', moduleName: 'Dịch vụ công G2B', actions: { view: true, create: false, edit: true, delete: false, export: true } },
      { module: 'ai_analytics', moduleName: 'Thống kê AI', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'bi', moduleName: 'Báo cáo BI', actions: { view: true, create: false, edit: false, delete: false, export: true } },
    ]
  },
  { 
    id: 'specialist', 
    name: 'Chuyên viên chuyên ngành', 
    code: 'SPECIALIST', 
    userCount: 45, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'enterprises', moduleName: 'Quản lý Doanh nghiệp', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'infrastructure', moduleName: 'Hạ tầng kỹ thuật', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'environment', moduleName: 'Môi trường & Quan trắc', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'ai_correction', moduleName: 'Hiệu đính AI', actions: { view: true, create: false, edit: true, delete: false, export: true } },
      { module: 'legal', moduleName: 'Hồ sơ pháp lý', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'map', moduleName: 'Bản đồ GIS', actions: { view: true, create: false, edit: true, delete: false, export: true } },
    ]
  },
  { 
    id: 'infra_investor', 
    name: 'Chủ đầu tư hạ tầng', 
    code: 'INFRA_INVESTOR', 
    userCount: 20, 
    type: 'custom', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'infrastructure', moduleName: 'Hạ tầng kỹ thuật', actions: { view: true, create: true, edit: true, delete: true, export: true } },
      { module: 'industrial_zones', moduleName: 'Quản lý KCN', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'bi', moduleName: 'Báo cáo BI', actions: { view: true, create: false, edit: false, delete: false, export: true } },
    ]
  },
  { 
    id: 'secondary_enterprise', 
    name: 'Doanh nghiệp thứ cấp', 
    code: 'SECONDARY_ENTERPRISE', 
    userCount: 250, 
    type: 'custom', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: false, edit: false, delete: false, export: false } },
      { module: 'g2b', moduleName: 'Dịch vụ công G2B', actions: { view: true, create: true, edit: false, delete: false, export: false } },
      { module: 'legal', moduleName: 'Hồ sơ pháp lý', actions: { view: true, create: true, edit: false, delete: false, export: false } },
      { module: 'enterprises', moduleName: 'Quản lý Doanh nghiệp', actions: { view: true, create: false, edit: false, delete: false, export: false } },
    ]
  },
  { 
    id: 'inspector', 
    name: 'Thanh tra/kiểm tra', 
    code: 'INSPECTOR', 
    userCount: 10, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'safety', moduleName: 'An toàn & Sự cố', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'environment', moduleName: 'Môi trường & Quan trắc', actions: { view: true, create: true, edit: true, delete: false, export: true } },
      { module: 'legal', moduleName: 'Hồ sơ pháp lý', actions: { view: true, create: false, edit: false, delete: false, export: false } },
    ]
  },
  { 
    id: 'leadership', 
    name: 'Lãnh đạo', 
    code: 'LEADERSHIP', 
    userCount: 8, 
    type: 'system', 
    createdAt: '2024-01-01',
    permissions: [
      { module: 'dashboard', moduleName: 'Tổng quan', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'ai_analytics', moduleName: 'Thống kê AI', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'bi', moduleName: 'Báo cáo BI', actions: { view: true, create: false, edit: false, delete: false, export: true } },
      { module: 'safety', moduleName: 'An toàn & Sự cố', actions: { view: true, create: false, edit: false, delete: false, export: false } },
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
    role: 'Super Admin', 
    status: 'active', 
    mfaEnabled: true, 
    avatar: 'A',
    gender: 'Nam',
    dob: '1985-05-15',
    address: '123 Đường Hạ Long, TP. Hạ Long, Quảng Ninh',
    position: 'Trưởng phòng Công nghệ',
    dataScope: 'Toàn hệ thống',
    enterpriseId: 'e1'
  },
  { 
    id: '2', 
    username: 'thib', 
    fullName: 'Trần Thị B', 
    email: 'thib@smartipm.vn', 
    phone: '0902345678', 
    role: 'Ban quản lý KCN/CCN', 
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
    id: 'kien_sso', 
    username: 'kien_sso', 
    fullName: 'Nguyễn Minh Kiên', 
    email: 'nguyenminhkien220504@gmail.com', 
    phone: '0987654321', 
    role: 'Super Admin', 
    status: 'active', 
    mfaEnabled: true, 
    avatar: 'K',
    gender: 'Nam',
    dob: '2004-05-22',
    address: 'Hà Nội, Việt Nam',
    position: 'Chuyên viên Hệ thống',
    dataScope: 'Toàn hệ thống',
    enterpriseId: 'e1'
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
    role: 'Chuyên viên chuyên ngành', 
    status: 'active', 
    mfaEnabled: false, 
    avatar: 'D',
    gender: 'Nam',
    dob: '1992-03-25',
    address: '101 Đường 30/4, TX. Quảng Yên, Quảng Ninh',
    position: 'Kỹ sư Hạ tầng',
    departmentId: 'ha_tang',
    dataScope: ['3', '4']
  },
  { 
    id: '5', 
    username: 'thanh.nguyen', 
    fullName: 'Nguyễn Văn Thành', 
    email: 'thanh.nguyen@smartipm.vn', 
    phone: '0905678901', 
    role: 'Chuyên viên chuyên ngành', 
    status: 'active', 
    mfaEnabled: false, 
    mfaSetupRequired: true,
    avatar: 'T',
    gender: 'Nam',
    dob: '1988-11-30',
    address: '202 Đường Hạ Long, TP. Hạ Long, Quảng Ninh',
    position: 'Chuyên viên Môi trường',
    departmentId: 'moi_truong',
    dataScope: ['5']
  },
  { id: '6', username: 'hoa.le', fullName: 'Lê Thị Hoa', email: 'hoa.le@smartipm.vn', phone: '0906789012', role: 'Ban quản lý KCN/CCN', status: 'active', mfaEnabled: false, avatar: 'H' },
  { id: '7', username: 'dung.pham', fullName: 'Phạm Văn Dũng', email: 'dung.pham@smartipm.vn', phone: '0907890123', role: 'Chuyên viên chuyên ngành', status: 'locked', mfaEnabled: false, avatar: 'D' },
  { id: '8', username: 'lan.tran', fullName: 'Trần Thị Lan', email: 'lan.tran@smartipm.vn', phone: '0908901234', role: 'Lãnh đạo', status: 'active', mfaEnabled: true, avatar: 'L' },
  { id: '9', username: 'hung.nguyen', fullName: 'Nguyễn Văn Hùng', email: 'hung.nguyen@smartipm.vn', phone: '0909012345', role: 'Chuyên viên chuyên ngành', status: 'active', mfaEnabled: false, avatar: 'H' },
  { id: '10', username: 'mai.le', fullName: 'Lê Thị Mai', email: 'mai.le@smartipm.vn', phone: '0910123456', role: 'Ban quản lý KCN/CCN', status: 'active', mfaEnabled: true, avatar: 'M' },
  { id: '11', username: 'tuan.anh', fullName: 'Nguyễn Tuấn Anh', email: 'tuan.anh@smartipm.vn', phone: '0911234567', role: 'Chuyên viên chuyên ngành', status: 'active', mfaEnabled: false, avatar: 'T' },
  { id: '12', username: 'ngoc.anh', fullName: 'Trần Ngọc Anh', email: 'ngoc.anh@smartipm.vn', phone: '0912345678', role: 'Chuyên viên chuyên ngành', status: 'active', mfaEnabled: false, avatar: 'N' },
  { id: '13', username: 'quang.huy', fullName: 'Lê Quang Huy', email: 'quang.huy@smartipm.vn', phone: '0913456789', role: 'Super Admin', status: 'active', mfaEnabled: true, avatar: 'Q' },
  { id: '14', username: 'minh.tuan', fullName: 'Phạm Minh Tuấn', email: 'minh.tuan@smartipm.vn', phone: '0914567890', role: 'Ban quản lý KCN/CCN', status: 'locked', mfaEnabled: false, avatar: 'M' },
  { id: '15', username: 'thu.ha', fullName: 'Nguyễn Thị Thu Hà', email: 'thu.ha@smartipm.vn', phone: '0915678901', role: 'Lãnh đạo', status: 'active', mfaEnabled: true, avatar: 'T' },
  { id: '16', username: 'viet.hoang', fullName: 'Lê Việt Hoàng', email: 'viet.hoang@smartipm.vn', phone: '0916789012', role: 'Chuyên viên chuyên ngành', status: 'active', mfaEnabled: false, avatar: 'V' },
  { id: '17', username: 'thuy.linh', fullName: 'Phạm Thùy Linh', email: 'thuy.linh@smartipm.vn', phone: '0917890123', role: 'Chuyên viên chuyên ngành', status: 'active', mfaEnabled: false, avatar: 'T' },
  { id: '18', username: 'duc.thanh', fullName: 'Nguyễn Đức Thành', email: 'duc.thanh@smartipm.vn', phone: '0918901234', role: 'Ban quản lý KCN/CCN', status: 'active', mfaEnabled: true, avatar: 'D' },
  { id: '19', username: 'kim.chi', fullName: 'Trần Kim Chi', email: 'kim.chi@smartipm.vn', phone: '0919012345', role: 'Chuyên viên chuyên ngành', status: 'locked', mfaEnabled: false, avatar: 'K' },
  { id: '20', username: 'bao.ngoc', fullName: 'Lê Bảo Ngọc', email: 'bao.ngoc@smartipm.vn', phone: '0920123456', role: 'Lãnh đạo', status: 'active', mfaEnabled: true, avatar: 'B' },
  { id: '21', username: 'gia.huy', fullName: 'Nguyễn Gia Huy', email: 'gia.huy@smartipm.vn', phone: '0921234567', role: 'Chuyên viên chuyên ngành', status: 'active', mfaEnabled: false, avatar: 'G' },
  { id: '22', username: 'thanh.thao', fullName: 'Trần Thanh Thảo', email: 'thanh.thao@smartipm.vn', phone: '0922345678', role: 'Ban quản lý KCN/CCN', status: 'active', mfaEnabled: false, avatar: 'T' },
  { id: '23', username: 'investor.a', fullName: 'Nguyễn Văn Đầu Tư', email: 'investor.a@smartipm.vn', phone: '0923456789', role: 'Chủ đầu tư hạ tầng', status: 'active', mfaEnabled: true, avatar: 'I' },
  { id: '24', username: 'enterprise.b', fullName: 'Nguyễn Văn A', email: 'enterprise.b@smartipm.vn', phone: '0924567890', role: 'Doanh nghiệp thứ cấp', status: 'active', mfaEnabled: false, avatar: 'A', enterpriseId: 'e1', position: 'Trưởng phòng Hành chính' },
  { id: '25', username: 'inspector.c', fullName: 'Phạm Văn Thanh Tra', email: 'inspector.c@smartipm.vn', phone: '0925678901', role: 'Thanh tra/kiểm tra', status: 'active', mfaEnabled: true, avatar: 'S' },
];

export const MOCK_PROJECTS: InvestmentProject[] = [
  {
    id: 'p1',
    name: 'Dự án Sản xuất Linh kiện Điện tử Samsung H1',
    code: 'IRC-SS-2024-001',
    investorId: 'e1',
    investorName: 'Công ty TNHH Samsung Electronics Việt Nam',
    enterpriseId: 'e1',
    enterpriseName: 'Công ty TNHH Samsung Electronics Việt Nam',
    ircNumber: '1234567890',
    ircIssueDate: '2024-01-15',
    ircRevision: 2,
    issuingAuthority: 'Ban Quản lý KCN Quảng Ninh',
    objective: 'Sản xuất linh kiện điện tử, bảng mạch in (PCB)',
    capacity: '10.000.000 sản phẩm/năm',
    landAreaHa: 15,
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    landPlotCode: 'A1-01',
    totalInvestmentVND: 2500,
    totalInvestmentUSD: 100,
    implementedCapitalVND: 1850,
    implementedCapitalUSD: 75,
    disbursementHistory: [
      { id: 'd1', date: '2024-02-01', period: 'Quý 1/2024', amountVND: 500, amountUSD: 20, note: 'Giai đoạn 1: Giải phóng mặt bằng', status: 'submitted', isSigned: true },
      { id: 'd2', date: '2024-05-15', period: 'Quý 2/2024', amountVND: 800, amountUSD: 32, note: 'Giai đoạn 2: Xây dựng nhà xưởng', status: 'submitted', isSigned: true },
      { id: 'd3', date: '2024-10-10', period: 'Quý 4/2024', amountVND: 550, amountUSD: 23, note: 'Giai đoạn 3: Lắp đặt máy móc', status: 'submitted', isSigned: true }
    ],
    laborVN_Registered: 5000,
    laborForeign_Registered: 200,
    laborVN_Actual: 4200,
    laborForeign_Actual: 180,
    laborReports: [
      { id: 'l1', date: '2024-06-30', period: '6 tháng đầu năm 2024', totalLabor: 1550, laborVN: 1500, laborForeign: 50, laborFemale: 800, note: 'Báo cáo 6 tháng đầu năm', status: 'submitted', isSigned: true },
      { id: 'l2', date: '2024-12-31', period: 'Cả năm 2024', totalLabor: 4380, laborVN: 4200, laborForeign: 180, laborFemale: 2100, note: 'Báo cáo cuối năm 2024', status: 'submitted', isSigned: true }
    ],
    fieldPhotos: [
      { id: 'ph1', url: 'https://picsum.photos/seed/factory1/800/600', caption: 'Toàn cảnh nhà máy H1', date: '2024-11-20', source: 'uav' },
      { id: 'ph2', url: 'https://picsum.photos/seed/factory2/800/600', caption: 'Dây chuyền sản xuất SMT', date: '2024-12-05', source: 'mobile' }
    ],
    legalDocuments: [
      { id: 'doc1', title: 'Giấy chứng nhận đăng ký đầu tư', type: 'IRC', issueDate: '2024-01-15', fileUrl: '#', status: 'valid' },
      { id: 'doc2', title: 'Phê duyệt ĐTM', type: 'ĐTM', issueDate: '2024-02-10', fileUrl: '#', status: 'valid' },
      { id: 'doc3', title: 'Giấy phép xây dựng', type: 'GPXD', issueDate: '2024-03-20', fileUrl: '#', status: 'valid' }
    ],
    milestones: [
      { id: 'm1', title: 'Cấp GCN Đăng ký đầu tư (IRC)', date: '2024-01-15', status: 'completed', desc: 'Đã nhận bản gốc IRC từ BQL KCN' },
      { id: 'm2', title: 'Bàn giao mặt bằng sạch', date: '2024-02-01', status: 'completed', desc: 'Nhận bàn giao 15ha đất tại lô A1-01' },
      { id: 'm3', title: 'Khởi công xây dựng', date: '2024-03-15', status: 'completed', desc: 'Bắt đầu thi công móng nhà xưởng H1' },
      { id: 'm4', title: 'Cất nóc nhà xưởng', date: '2024-08-20', status: 'completed', desc: 'Hoàn thành phần thô nhà xưởng' },
      { id: 'm5', title: 'Lắp đặt máy móc thiết bị', date: '2024-10-15', status: 'completed', desc: 'Nhập khẩu và lắp đặt dây chuyền SMT' },
      { id: 'm6', title: 'Vận hành thử nghiệm', date: '2024-12-01', status: 'completed', desc: 'Chạy thử dây chuyền sản xuất' },
      { id: 'm7', title: 'Khánh thành & Đi vào hoạt động', date: '2025-01-10', status: 'completed', desc: 'Chính thức sản xuất thương mại' },
    ],
    status: 'operation',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15'
  },
  {
    id: 'p2',
    name: 'Nhà máy Sản xuất Màn hình Foxconn QN',
    code: 'IRC-FX-2024-002',
    investorId: 'e2',
    investorName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    totalInvestmentVND: 1500,
    totalInvestmentUSD: 65,
    landAreaHa: 10,
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    landPlotCode: 'A1-02',
    status: 'construction',
    createdAt: '2024-02-20',
    updatedAt: '2024-02-20'
  },
  {
    id: 'p3',
    name: 'Dự án Lắp ráp Thiết bị Pegatron Giai đoạn 1',
    code: 'IRC-PG-2024-003',
    investorId: 'e3',
    investorName: 'Công ty TNHH Pegatron Việt Nam',
    totalInvestmentVND: 1100,
    totalInvestmentUSD: 48,
    landAreaHa: 8,
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    landPlotCode: 'A1-03',
    status: 'irc_granted',
    createdAt: '2024-03-01',
    updatedAt: '2024-03-01'
  },
  {
    id: 'p4',
    name: 'Nhà máy Sợi Texhong Hải Hà Giai đoạn 3',
    code: 'IRC-TH-2024-004',
    investorId: 'e4',
    investorName: 'Công ty CP Sợi Texhong Hải Hà',
    totalInvestmentVND: 800,
    totalInvestmentUSD: 35,
    landAreaHa: 12,
    industrialZoneId: '2',
    industrialZoneName: 'KCN Texhong Hải Hà',
    landPlotCode: 'HH-04',
    status: 'proposal',
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10'
  },
  {
    id: 'p5',
    name: 'Dự án Sản xuất Bản mạch Bumjin',
    code: 'IRC-BJ-2024-005',
    investorId: 'e5',
    investorName: 'Công ty TNHH Bumjin Electronics Việt Nam',
    totalInvestmentVND: 200,
    totalInvestmentUSD: 8.5,
    landAreaHa: 5,
    industrialZoneId: '5',
    industrialZoneName: 'KCN Đông Mai',
    landPlotCode: 'DM-05',
    status: 'survey',
    createdAt: '2024-04-05',
    updatedAt: '2024-04-05'
  },
  {
    id: 'p6',
    name: 'Nhà máy Pin Năng lượng Mặt trời Jinko Solar',
    code: 'IRC-JS-2024-006',
    investorId: 'e6',
    investorName: 'Công ty TNHH Jinko Solar Việt Nam',
    totalInvestmentVND: 1200,
    totalInvestmentUSD: 52,
    landAreaHa: 25,
    industrialZoneId: '4',
    industrialZoneName: 'KCN Sông Khoai (Amata)',
    landPlotCode: 'SK-01',
    status: 'contact',
    createdAt: '2024-05-12',
    updatedAt: '2024-05-12'
  },
  {
    id: 'p7',
    name: 'Dự án Lắp ráp Ô tô Thành Công Việt Hưng',
    code: 'IRC-TC-2024-007',
    investorId: 'e7',
    investorName: 'Công ty CP Tập đoàn Thành Công',
    totalInvestmentVND: 500,
    totalInvestmentUSD: 21.5,
    landAreaHa: 15,
    industrialZoneId: '3',
    industrialZoneName: 'KCN Việt Hưng',
    landPlotCode: 'VH-07',
    status: 'operation',
    createdAt: '2024-06-18',
    updatedAt: '2024-06-18'
  },
  {
    id: 'p11',
    name: 'Dự án Nhà máy Sữa Vinamilk Hải Hà',
    code: 'IRC-VNM-2024-011',
    investorId: 'e11',
    investorName: 'Công ty Cổ phần Sữa Việt Nam (Vinamilk)',
    totalInvestmentVND: 5000,
    totalInvestmentUSD: 215,
    landAreaHa: 15,
    industrialZoneId: '2',
    industrialZoneName: 'KCN Texhong Hải Hà',
    landPlotCode: 'HH-11',
    status: 'operation',
    createdAt: '2024-06-01',
    updatedAt: '2024-06-01'
  },
  {
    id: 'p8',
    name: 'Nhà máy Sản xuất Ô tô Skoda',
    code: 'IRC-SK-2024-008',
    investorId: 'e8',
    investorName: 'Công ty TNHH Skoda Việt Nam',
    totalInvestmentVND: 18000,
    totalInvestmentUSD: 780,
    landAreaHa: 35,
    industrialZoneId: '3',
    industrialZoneName: 'KCN Việt Hưng',
    landPlotCode: 'VH-08',
    status: 'construction',
    createdAt: '2024-07-20',
    updatedAt: '2024-07-20'
  },
  {
    id: 'p6',
    name: 'Dự án Sản xuất Tấm pin Năng lượng Mặt trời Jinko',
    code: 'IRC-JK-2024-006',
    investorId: 'e6',
    investorName: 'Công ty TNHH Jinko Solar Việt Nam',
    totalInvestmentVND: 12000,
    totalInvestmentUSD: 520,
    landAreaHa: 25,
    industrialZoneId: '4',
    industrialZoneName: 'KCN Sông Khoai (Amata)',
    landPlotCode: 'SK-06',
    status: 'operation',
    createdAt: '2024-05-12',
    updatedAt: '2024-05-12'
  }
];

export const MOCK_SLA_RULES: SLARule[] = [
  {
    id: 'SLA-001',
    ticketType: 'Sự cố hạ tầng điện',
    commitmentTime: 2,
    reminderTime: 0.5,
    escalationAction: 'Tự động CC email cho Trưởng phòng Kỹ thuật',
    status: 'active',
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-01-15T08:00:00Z'
  },
  {
    id: 'SLA-002',
    ticketType: 'Thắc mắc thủ tục hành chính',
    commitmentTime: 24,
    reminderTime: 4,
    escalationAction: 'Gửi thông báo nhắc nhở cho Chuyên viên thụ lý',
    status: 'active',
    createdAt: '2026-01-16T09:30:00Z',
    updatedAt: '2026-01-16T09:30:00Z'
  },
  {
    id: 'SLA-003',
    ticketType: 'Phản ánh môi trường',
    commitmentTime: 48,
    reminderTime: 8,
    escalationAction: 'Leo thang lên Ban Quản lý KCN',
    status: 'inactive',
    createdAt: '2026-01-17T10:00:00Z',
    updatedAt: '2026-01-17T10:00:00Z'
  }
];

export const MOCK_NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
  {
    id: 'TMP-001',
    name: 'Xác nhận tiếp nhận Ticket',
    eventGroup: 'G2B Ticket',
    channel: 'Email',
    subject: 'Thông báo tiếp nhận yêu cầu [Ma_Ticket]',
    content: 'Kính gửi [Ten_Doanh_Nghiep],\n\nYêu cầu của quý khách với mã số [Ma_Ticket] đã được tiếp nhận thành công vào lúc [Thoi_Gian]. Chúng tôi sẽ phản hồi trong vòng [SLA_Time].\n\nTrân trọng,\nBan Quản lý KCN.',
    status: 'active',
    variables: ['[Ten_Doanh_Nghiep]', '[Ma_Ticket]', '[Thoi_Gian]', '[SLA_Time]'],
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'TMP-002',
    name: 'Cảnh báo trễ hạn xử lý',
    eventGroup: 'Hệ thống',
    channel: 'SMS',
    content: 'Canh bao: Ticket [Ma_Ticket] cua DN [Ten_Doanh_Nghiep] da qua han xu ly [SLA_Time]. Vui long kiem tra ngay.',
    status: 'active',
    variables: ['[Ma_Ticket]', '[Ten_Doanh_Nghiep]', '[SLA_Time]'],
    createdAt: '2026-01-11T09:00:00Z',
    updatedAt: '2026-01-11T09:00:00Z'
  },
  {
    id: 'TMP-003',
    name: 'Thông báo kết quả xử lý',
    eventGroup: 'G2B Ticket',
    channel: 'Push',
    content: 'Yêu cầu [Ma_Ticket] của bạn đã có kết quả xử lý. Vui lòng nhấn để xem chi tiết.',
    status: 'active',
    variables: ['[Ma_Ticket]'],
    createdAt: '2026-01-12T10:00:00Z',
    updatedAt: '2026-01-12T10:00:00Z'
  },
  {
    id: 'TMP-004',
    name: 'Cảnh báo môi trường vượt ngưỡng',
    eventGroup: 'Môi trường',
    channel: 'SMS',
    content: 'KHAN CAP: Tram [Tram_ID] tai KCN [Ten_KCN] co chi so [Chi_So] vuot nguong ([Gia_Tri]). Vui long kiem tra ngay!',
    status: 'active',
    variables: ['[Tram_ID]', '[Ten_KCN]', '[Chi_So]', '[Gia_Tri]'],
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-01-15T08:00:00Z'
  },
  {
    id: 'TMP-005',
    name: 'Nhắc hạn giấy phép',
    eventGroup: 'Pháp lý',
    channel: 'Email',
    subject: 'Nhắc hạn: Giấy phép [Ten_Giay_Phep] sắp hết hạn',
    content: 'Kính gửi [Ten_Doanh_Nghiep],\n\nGiấy phép [Ten_Giay_Phep] của quý khách sẽ hết hạn vào ngày [Ngay_Het_Han]. Vui lòng thực hiện gia hạn trước thời hạn để tránh gián đoạn hoạt động.\n\nTrân trọng,\nBan Quản lý KCN.',
    status: 'active',
    variables: ['[Ten_Doanh_Nghiep]', '[Ten_Giay_Phep]', '[Ngay_Het_Han]'],
    createdAt: '2026-01-20T09:00:00Z',
    updatedAt: '2026-01-20T09:00:00Z'
  },
  {
    id: 'TMP-OTP',
    name: 'Mã xác thực OTP',
    eventGroup: 'Hệ thống',
    channel: 'SMS',
    content: 'Ma OTP cua ban la: [OTP_CODE]. Ma co hieu luc trong 5 phut. Vui long khong chia se ma nay cho bat ky ai.',
    status: 'active',
    variables: ['[OTP_CODE]'],
    createdAt: '2026-04-09T00:00:00Z',
    updatedAt: '2026-04-09T00:00:00Z'
  }
];

export const MOCK_NOTIFICATION_JOBS: NotificationJob[] = [
  {
    id: 'JOB-001',
    eventId: 'G2B_STATUS_CHANGE',
    recipientId: '1',
    data: {
      '[Ten_Doanh_Nghiep]': 'Công ty TNHH Samsung Electronics Việt Nam',
      '[Ma_Ticket]': 'TK-2026-001',
      '[Thoi_Gian]': '2026-04-09 10:00',
      '[SLA_Time]': '24 giờ'
    },
    priority: 'NORMAL',
    status: 'COMPLETED',
    retryCount: 0,
    createdAt: '2026-04-09T03:00:00Z'
  },
  {
    id: 'JOB-002',
    eventId: 'ENV_THRESHOLD_EXCEEDED',
    recipientId: '5',
    data: {
      '[Tram_ID]': 'ST-KCN-01',
      '[Ten_KCN]': 'KCN Sài Gòn - Hiệp Phước',
      '[Chi_So]': 'AQI',
      '[Gia_Tri]': '155'
    },
    priority: 'CRITICAL',
    status: 'COMPLETED',
    retryCount: 0,
    createdAt: '2026-04-09T03:30:00Z'
  },
  {
    id: 'JOB-003',
    eventId: 'G2B_STATUS_CHANGE',
    recipientId: '2',
    data: {
      '[Ten_Doanh_Nghiep]': 'Intel Products Vietnam',
      '[Ma_Ticket]': 'TK-2026-005',
      '[Thoi_Gian]': '2026-04-09 11:00',
      '[SLA_Time]': '48 giờ'
    },
    priority: 'NORMAL',
    status: 'FAILED',
    retryCount: 3,
    createdAt: '2026-04-09T04:00:00Z',
    error: 'SMTP Server Timeout after 3 retries'
  }
];

export const MOCK_NOTIFICATION_LOGS: NotificationLog[] = [
  {
    id: 'LOG-001',
    jobId: 'JOB-001',
    recipientId: '1',
    recipientAddress: 'nguyenvan**@gmail.com',
    channel: 'Email',
    content: 'Thông báo tiếp nhận yêu cầu TK-2026-001...',
    status: 'success',
    timestamp: '2026-04-09T03:00:05Z'
  },
  {
    id: 'LOG-002',
    jobId: 'JOB-002',
    recipientId: '5',
    recipientAddress: '090567****',
    channel: 'SMS',
    content: 'KHAN CAP: Tram ST-KCN-01 tai KCN KCN Sài Gòn - Hiệp Phước co chi so AQI vuot nguong (155)...',
    status: 'success',
    timestamp: '2026-04-09T03:30:10Z'
  },
  {
    id: 'LOG-003',
    jobId: 'JOB-003',
    recipientId: '2',
    recipientAddress: 'phamvan**@smartipm.vn',
    channel: 'Email',
    content: 'Thông báo tiếp nhận yêu cầu TK-2026-005...',
    status: 'failed',
    errorMessage: 'SMTP Server Timeout',
    timestamp: '2026-04-09T04:00:00Z'
  }
];

export const MOCK_SYSTEM_CONFIG: SystemConfig = {
  appName: 'SmartIPM - Nền tảng Quản trị KCN Thông minh',
  logoUrl: 'https://smartipm.vn/logo.png',
  faviconUrl: 'https://smartipm.vn/favicon.ico',
  supportEmail: 'hotro@smartipm.vn',
  supportPhone: '1900 6789',
  emailConfig: {
    smtpServer: 'smtp.gmail.com',
    port: 587,
    username: 'noreply.smartipm@gmail.com',
    password: 'vsqp-zmxn-btlr-qwpk', // App Password example
    encryption: 'TLS'
  },
  smsConfig: {
    apiUrl: 'https://api.esms.vn/MainService.svc/json/SendMultipleMessage_V4_post_json',
    apiKey: '', // Sẽ lấy từ .env
    brandname: 'SMART_IPM'
  },
  parameters: {
    maxUploadSizeMB: 50,
    allowedFileFormats: ['.pdf', '.jpg', '.png', '.docx', '.xlsx', '.zip', '.rar'],
    sessionTimeoutMinutes: 20,
    maxLoginFailures: 5,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumber: true,
      requireSpecialChar: true
    }
  }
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
    ten_kcn: 'Ví dụ KCN Việt Hưng',
    ma_kcn: 'KCN_VIET_HUNG',
    is_example: true,
    toa_do: { lat: 20.9850, lng: 107.0150 },
    tong_dien_tich_ha: 300,
    dien_tich_trong_ha: 80,
    ds_nha_dau_tu: ['Thành Công Group', 'Skoda Auto'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Từ Sơn',
    tinh_thanh: 'Bắc Ninh',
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
    huyen_thi_xa: 'Bến Cát',
    tinh_thanh: 'Bình Dương',
    trang_thai: 'active',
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
    huyen_thi_xa: 'Long Thành',
    tinh_thanh: 'Đồng Nai',
    trang_thai: 'suspended',
    management_unit: 'Ban Quản lý KCN Đông Mai',
    email: 'info@viglacera.com.vn',
    phone: '0203 3555 666',
    logo_url: 'https://picsum.photos/seed/viglaceralogo/100/100',
    nam_thanh_lap: 2008,
    ha_tang_ky_thuat: ['Trạm biến áp 110kV', 'Nhà máy nước 10.000m3/ngày'],
    nganh_nghe_thu_hut: ['Điện tử', 'Cơ khí', 'Vật liệu xây dựng cao cấp'],
    vi_tri_dia_ly: 'Nằm tại TX. Quảng Yên, tiếp giáp Quốc lộ 18.',
    units: []
  },
  {
    id: 'chua-so-hoa',
    ten_kcn: 'KCN Chưa Số Hóa',
    ma_kcn: 'KCN_CHUA_SO_HOA',
    tong_dien_tich_ha: 100,
    dien_tich_trong_ha: 100,
    ds_nha_dau_tu: [],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Ba Chẽ',
    tinh_thanh: 'Quảng Ninh',
    trang_thai: 'draft',
    chu_dau_tu: 'UBND Huyện Ba Chẽ',
    management_unit: 'Ban Quản lý KCN Ba Chẽ',
    email: 'bql@bache.vn',
    phone: '0203 3123 456',
    logo_url: 'https://picsum.photos/seed/bachelogo/100/100',
    nam_thanh_lap: 2025,
    ha_tang_ky_thuat: [],
    nganh_nghe_thu_hut: [],
    vi_tri_dia_ly: 'Khu vực miền núi huyện Ba Chẽ.',
    compliance_score: 100,
    violations: [],
    licenses: [],
    field_photos: [],
    units: []
  },
  {
    id: '7',
    ten_kcn: 'KCN VSIP Hải Phòng',
    ma_kcn: 'KCN_VSIP_HP',
    toa_do: { lat: 20.9150, lng: 106.6850 },
    tong_dien_tich_ha: 1600,
    dien_tich_trong_ha: 300,
    ds_nha_dau_tu: ['Kyocera', 'Fuji Xerox'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Thủy Nguyên',
    tinh_thanh: 'Hải Phòng',
    trang_thai: 'active',
    chu_dau_tu: 'Công ty TNHH VSIP Hải Phòng',
    management_unit: 'Ban Quản lý KCN VSIP HP',
    email: 'info@vsip.com.vn',
    phone: '0225 3959 888',
    logo_url: 'https://picsum.photos/seed/vsiplogo/100/100',
    nam_thanh_lap: 2010,
    ha_tang_ky_thuat: ['Hạ tầng chuẩn Singapore', 'Trạm biến áp 110kV'],
    nganh_nghe_thu_hut: ['Công nghệ cao', 'Cơ khí chính xác', 'Điện tử'],
    vi_tri_dia_ly: 'Nằm tại huyện Thủy Nguyên, TP. Hải Phòng.',
    units: []
  },
  {
    id: '8',
    ten_kcn: 'KCN Yên Phong I',
    ma_kcn: 'KCN_YEN_PHONG_1',
    toa_do: { lat: 21.1850, lng: 105.9850 },
    tong_dien_tich_ha: 658,
    dien_tich_trong_ha: 50,
    ds_nha_dau_tu: ['Samsung Display', 'Samsung SDI'],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Yên Phong',
    tinh_thanh: 'Bắc Ninh',
    trang_thai: 'active',
    chu_dau_tu: 'Tổng Công ty Viglacera - CTCP',
    management_unit: 'Ban Quản lý KCN Yên Phong',
    email: 'info@viglacera.com.vn',
    phone: '0222 3888 666',
    logo_url: 'https://picsum.photos/seed/yenphonglogo/100/100',
    nam_thanh_lap: 2005,
    ha_tang_ky_thuat: ['Hạ tầng đồng bộ', 'Trạm biến áp 110kV'],
    nganh_nghe_thu_hut: ['Điện tử', 'Công nghiệp phụ trợ'],
    vi_tri_dia_ly: 'Nằm tại huyện Yên Phong, Tỉnh Bắc Ninh.',
    units: []
  },
  {
    id: 'zone-aaaa',
    ten_kcn: 'KCN AAAA (Chưa số hóa)',
    ma_kcn: 'KCN_AAAA',
    tong_dien_tich_ha: 100,
    dien_tich_trong_ha: 100,
    ds_nha_dau_tu: [],
    last_updated: new Date().toISOString(),
    huyen_thi_xa: 'Hải Hà',
    tinh_thanh: 'Quảng Ninh',
    trang_thai: 'draft',
    chu_dau_tu: 'Công ty Đầu tư AAAA',
    management_unit: 'Ban Quản lý KCN AAAA',
    email: 'contact@aaaa.vn',
    phone: '0909999999',
    logo_url: 'https://picsum.photos/seed/aaaalogo/100/100',
    nam_thanh_lap: 2026,
    ha_tang_ky_thuat: [],
    nganh_nghe_thu_hut: [],
    vi_tri_dia_ly: 'Chưa xác định vị trí chính xác.',
    compliance_score: 100,
    violations: [],
    licenses: [],
    field_photos: [],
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
    ],
    last_updated: '2026-03-20T10:00:00Z',
    leaseHistory: [
      {
        id: 'c1',
        enterpriseId: 'e1',
        enterpriseName: 'Samsung Electronics',
        contractNumber: 'HD-2024-001',
        startDate: '2024-01-01',
        endDate: '2074-01-01',
        actualArea: 15.5,
        status: 'active',
        createdAt: '2024-01-01T08:00:00Z'
      }
    ]
  },
  {
    id: 'lp2',
    zoneId: '1',
    code: 'A1-02',
    area_ha: 12.0,
    status: 'leased',
    boundary: [
      [20.940, 106.815],
      [20.940, 106.820],
      [20.935, 106.820],
      [20.935, 106.815]
    ],
    owner: 'Foxconn',
    usage_type: 'Sản xuất linh kiện',
    field_photos: [
      { url: 'https://picsum.photos/seed/plot2/800/600', caption: 'Lô đất Foxconn A1-02', date: '2026-03-01' }
    ],
    last_updated: '2026-03-20T10:00:00Z',
    leaseHistory: [
      {
        id: 'c2',
        enterpriseId: 'e2',
        enterpriseName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
        contractNumber: 'HD-2024-002',
        startDate: '2024-02-15',
        endDate: '2074-02-15',
        actualArea: 12.0,
        status: 'active',
        createdAt: '2024-02-15T09:00:00Z'
      }
    ]
  },
  {
    id: 'lp3',
    zoneId: '4',
    code: 'SK-01',
    area_ha: 25.0,
    status: 'leased',
    boundary: [
      [20.960, 106.830],
      [20.960, 106.840],
      [20.950, 106.840],
      [20.950, 106.830]
    ],
    owner: 'Jinko Solar',
    usage_type: 'Năng lượng tái tạo',
    compliance_score: 88,
    last_updated: '2026-03-20T10:00:00Z',
    leaseHistory: [
      {
        id: 'c11',
        enterpriseId: 'e6',
        enterpriseName: 'Công ty TNHH Jinko Solar Việt Nam',
        contractNumber: 'HD-2024-SK01',
        startDate: '2024-03-01',
        endDate: '2074-03-01',
        actualArea: 25.0,
        status: 'active',
        createdAt: '2024-03-01T10:00:00Z'
      }
    ]
  },
  {
    id: 'lp4',
    zoneId: '1',
    code: 'A1-03',
    area_ha: 8.5,
    status: 'clearance',
    boundary: [
      [20.935, 106.805],
      [20.935, 106.815],
      [20.930, 106.815],
      [20.930, 106.805]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-20T10:00:00Z'
  },
  {
    id: 'lp5',
    zoneId: '2',
    code: 'VH-01',
    area_ha: 20.0,
    status: 'leased',
    boundary: [
      [20.985, 107.010],
      [20.985, 107.020],
      [20.980, 107.020],
      [20.980, 107.010]
    ],
    owner: 'Skoda Auto',
    usage_type: 'Sản xuất ô tô',
    compliance_score: 92,
    last_updated: '2026-03-20T10:00:00Z',
    leaseHistory: [
      {
        id: 'c2',
        enterpriseId: 'e9',
        enterpriseName: 'Công ty TNHH Skoda Việt Nam',
        contractNumber: 'HD-2025-045',
        startDate: '2025-06-01',
        endDate: '2075-06-01',
        actualArea: 20.0,
        status: 'active',
        createdAt: '2025-06-01T09:00:00Z'
      }
    ]
  },
  {
    id: 'lp6',
    zoneId: '2',
    code: 'VH-02',
    area_ha: 15.0,
    status: 'ready',
    boundary: [
      [20.980, 107.010],
      [20.980, 107.020],
      [20.975, 107.020],
      [20.975, 107.010]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-20T10:00:00Z'
  },
  {
    id: 'lp7',
    zoneId: '3',
    code: 'TH-01',
    area_ha: 40.0,
    status: 'leased',
    boundary: [
      [21.460, 107.750],
      [21.460, 107.765],
      [21.450, 107.765],
      [21.450, 107.750]
    ],
    owner: 'Texhong Textile',
    usage_type: 'Dệt may',
    compliance_score: 85,
    last_updated: '2026-03-20T10:00:00Z',
    leaseHistory: [
      {
        id: 'c3',
        enterpriseId: 'e10',
        enterpriseName: 'Công ty CP Sợi Texhong Textile',
        contractNumber: 'HD-2023-088',
        startDate: '2023-03-15',
        endDate: '2073-03-15',
        actualArea: 40.0,
        status: 'active',
        createdAt: '2023-03-15T10:00:00Z'
      }
    ]
  },
  {
    id: 'lp8',
    zoneId: '3',
    code: 'TH-02',
    area_ha: 30.0,
    status: 'planning',
    boundary: [
      [21.450, 107.750],
      [21.450, 107.765],
      [21.440, 107.765],
      [21.440, 107.750]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-20T10:00:00Z'
  },
  {
    id: 'lp9',
    zoneId: '4',
    code: 'SK-02',
    area_ha: 18.0,
    status: 'ready',
    boundary: [
      [20.950, 106.830],
      [20.950, 106.840],
      [20.945, 106.840],
      [20.945, 106.830]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-20T10:00:00Z'
  },
  {
    id: 'lp10',
    zoneId: '5',
    code: 'DM-01',
    area_ha: 10.0,
    status: 'leased',
    boundary: [
      [21.025, 106.880],
      [21.025, 106.890],
      [21.020, 106.890],
      [21.020, 106.880]
    ],
    owner: 'Foxconn',
    usage_type: 'Lắp ráp điện tử',
    compliance_score: 98,
    last_updated: '2026-03-20T10:00:00Z',
    leaseHistory: [
      {
        id: 'c4',
        enterpriseId: 'e2',
        enterpriseName: 'Foxconn',
        contractNumber: 'HD-2024-112',
        startDate: '2024-05-20',
        endDate: '2074-05-20',
        actualArea: 10.0,
        status: 'active',
        createdAt: '2024-05-20T11:00:00Z'
      }
    ]
  },
  {
    id: 'lp11',
    zoneId: '5',
    code: 'DM-02',
    area_ha: 5.0,
    status: 'ready',
    boundary: [
      [21.020, 106.880],
      [21.020, 106.890],
      [21.015, 106.890],
      [21.015, 106.880]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-20T10:00:00Z'
  },
  {
    id: 'lp12',
    zoneId: '1',
    code: 'A2-02',
    area_ha: 22.5,
    status: 'leased',
    boundary: [
      [20.930, 106.815],
      [20.930, 106.825],
      [20.925, 106.825],
      [20.925, 106.815]
    ],
    owner: 'Samsung Electronics',
    usage_type: 'Sản xuất điện tử',
    last_updated: '2026-03-24T08:00:00Z',
    leaseHistory: [
      {
        id: 'c12',
        enterpriseId: 'e1',
        enterpriseName: 'Công ty TNHH Samsung Electronics Việt Nam',
        contractNumber: 'HD-2024-002',
        startDate: '2024-06-01',
        endDate: '2074-06-01',
        actualArea: 22.5,
        status: 'active',
        createdAt: '2024-06-01T10:00:00Z'
      }
    ]
  },
  {
    id: 'lp13',
    zoneId: '2',
    code: 'HH-02',
    area_ha: 15.0,
    status: 'negotiating',
    boundary: [
      [20.975, 107.010],
      [20.975, 107.020],
      [20.970, 107.020],
      [20.970, 107.010]
    ],
    owner: 'Pegatron',
    usage_type: 'Linh kiện điện tử',
    last_updated: '2026-03-24T09:30:00Z'
  },
  {
    id: 'lp14',
    zoneId: '3',
    code: 'VH-03',
    area_ha: 12.0,
    status: 'clearance',
    boundary: [
      [21.440, 107.750],
      [21.440, 107.765],
      [21.435, 107.765],
      [21.435, 107.750]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T10:00:00Z'
  },
  {
    id: 'lp15',
    zoneId: '4',
    code: 'SK-03',
    area_ha: 35.0,
    status: 'leased',
    boundary: [
      [20.945, 106.830],
      [20.945, 106.840],
      [20.940, 106.840],
      [20.940, 106.830]
    ],
    owner: 'Jinko Solar',
    usage_type: 'Tấm pin năng lượng',
    compliance_score: 94,
    last_updated: '2026-03-24T11:00:00Z',
    leaseHistory: [
      {
        id: 'c5',
        enterpriseId: 'e6',
        enterpriseName: 'Công ty TNHH Jinko Solar Việt Nam',
        contractNumber: 'HD-2024-556',
        startDate: '2024-06-01',
        endDate: '2074-06-01',
        actualArea: 35.0,
        status: 'active',
        createdAt: '2024-06-01T14:00:00Z'
      }
    ]
  },
  {
    id: 'lp16',
    zoneId: '5',
    code: 'DM-03',
    area_ha: 8.0,
    status: 'ready',
    boundary: [
      [21.015, 106.880],
      [21.015, 106.890],
      [21.010, 106.890],
      [21.010, 106.880]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T13:00:00Z'
  },
  {
    id: 'lp17',
    zoneId: '1',
    code: 'A3-01',
    area_ha: 10.0,
    status: 'planning',
    boundary: [
      [20.925, 106.815],
      [20.925, 106.825],
      [20.920, 106.825],
      [20.920, 106.815]
    ],
    usage_type: 'Đất hạ tầng',
    last_updated: '2026-03-24T14:00:00Z'
  },
  {
    id: 'lp18',
    zoneId: '2',
    code: 'HH-03',
    area_ha: 25.0,
    status: 'ready',
    boundary: [
      [20.970, 107.010],
      [20.970, 107.020],
      [20.965, 107.020],
      [20.965, 107.010]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T15:00:00Z'
  },
  {
    id: 'lp19',
    zoneId: '3',
    code: 'VH-04',
    area_ha: 14.5,
    status: 'leased',
    boundary: [
      [21.435, 107.750],
      [21.435, 107.765],
      [21.430, 107.765],
      [21.430, 107.750]
    ],
    owner: 'Thành Công Group',
    usage_type: 'Sản xuất ô tô',
    compliance_score: 90,
    last_updated: '2026-03-24T16:00:00Z',
    leaseHistory: [
      {
        id: 'c6',
        enterpriseId: 'e7',
        enterpriseName: 'Công ty CP Tập đoàn Thành Công',
        contractNumber: 'HD-2024-778',
        startDate: '2024-07-15',
        endDate: '2074-07-15',
        actualArea: 14.5,
        status: 'active',
        createdAt: '2024-07-15T10:00:00Z'
      }
    ]
  },
  {
    id: 'lp20',
    zoneId: '4',
    code: 'SK-04',
    area_ha: 20.0,
    status: 'ready',
    boundary: [
      [20.940, 106.830],
      [20.940, 106.840],
      [20.935, 106.840],
      [20.935, 106.830]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T17:00:00Z'
  },
  {
    id: 'lp21',
    zoneId: '1',
    code: 'A3-02',
    area_ha: 14.5,
    status: 'ready',
    boundary: [
      [20.920, 106.810],
      [20.920, 106.820],
      [20.915, 106.820],
      [20.915, 106.810]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T15:00:00Z'
  },
  {
    id: 'lp22',
    zoneId: '2',
    code: 'HH-04',
    area_ha: 8.0,
    status: 'planning',
    boundary: [
      [20.965, 107.015],
      [20.965, 107.025],
      [20.960, 107.025],
      [20.960, 107.015]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T15:30:00Z'
  },
  {
    id: 'lp23',
    zoneId: '3',
    code: 'VH-05',
    area_ha: 20.0,
    status: 'ready',
    boundary: [
      [21.430, 107.755],
      [21.430, 107.770],
      [21.425, 107.770],
      [21.425, 107.755]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T16:00:00Z'
  },
  {
    id: 'lp24',
    zoneId: '4',
    code: 'SK-05',
    area_ha: 18.2,
    status: 'negotiating',
    boundary: [
      [20.935, 106.835],
      [20.935, 106.845],
      [20.930, 106.845],
      [20.930, 106.835]
    ],
    owner: 'Samsung Display',
    usage_type: 'Linh kiện điện tử',
    last_updated: '2026-03-24T16:30:00Z'
  },
  {
    id: 'lp25',
    zoneId: '5',
    code: 'DM-04',
    area_ha: 12.5,
    status: 'clearance',
    boundary: [
      [21.010, 106.885],
      [21.010, 106.895],
      [21.005, 106.895],
      [21.005, 106.885]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T17:00:00Z'
  },
  {
    id: 'lp26',
    zoneId: '1',
    code: 'A3-03',
    area_ha: 9.8,
    status: 'leased',
    boundary: [
      [20.910, 106.815],
      [20.910, 106.825],
      [20.905, 106.825],
      [20.905, 106.815]
    ],
    owner: 'Công ty May mặc ABC',
    usage_type: 'Dệt may',
    compliance_score: 88,
    last_updated: '2026-03-24T17:30:00Z',
    leaseHistory: [
      {
        id: 'c7',
        enterpriseId: 'e7',
        enterpriseName: 'Công ty May mặc ABC',
        contractNumber: 'HD-2025-001',
        startDate: '2025-01-15',
        endDate: '2075-01-15',
        actualArea: 9.8,
        status: 'active',
        createdAt: '2025-01-15T09:00:00Z'
      }
    ]
  },
  {
    id: 'lp27',
    zoneId: '2',
    code: 'HH-05',
    area_ha: 25.0,
    status: 'ready',
    boundary: [
      [20.955, 107.020],
      [20.955, 107.035],
      [20.950, 107.035],
      [20.950, 107.020]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T18:00:00Z'
  },
  {
    id: 'lp28',
    zoneId: '3',
    code: 'VH-06',
    area_ha: 15.5,
    status: 'leased',
    boundary: [
      [21.420, 107.760],
      [21.420, 107.775],
      [21.415, 107.775],
      [21.415, 107.760]
    ],
    owner: 'Logistics Global',
    usage_type: 'Kho bãi',
    compliance_score: 92,
    last_updated: '2026-03-24T18:30:00Z',
    leaseHistory: [
      {
        id: 'c8',
        enterpriseId: 'e8',
        enterpriseName: 'Logistics Global JSC',
        contractNumber: 'HD-2024-999',
        startDate: '2024-11-01',
        endDate: '2074-11-01',
        actualArea: 15.5,
        status: 'active',
        createdAt: '2024-11-01T10:00:00Z'
      }
    ]
  },
  {
    id: 'lp29',
    zoneId: '4',
    code: 'SK-06',
    area_ha: 40.0,
    status: 'planning',
    boundary: [
      [20.925, 106.840],
      [20.925, 106.855],
      [20.920, 106.855],
      [20.920, 106.840]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T19:00:00Z'
  },
  {
    id: 'lp30',
    zoneId: '5',
    code: 'DM-05',
    area_ha: 7.5,
    status: 'ready',
    boundary: [
      [21.000, 106.890],
      [21.000, 106.900],
      [20.995, 106.900],
      [20.995, 106.890]
    ],
    usage_type: 'Đất công nghiệp',
    last_updated: '2026-03-24T19:30:00Z'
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
    id: 'T-2026-001',
    title: 'Đề nghị hỗ trợ thủ tục cấp phép xây dựng mở rộng xưởng',
    description: 'Chúng tôi dự kiến mở rộng xưởng sản xuất số 3 thêm 2000m2. Cần hướng dẫn chi tiết về hồ sơ và quy trình xin cấp phép xây dựng mới nhất theo quy định của BQL.',
    companyId: 'e2',
    companyName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    status: 'Hoàn thành',
    category: 'Hành chính',
    priority: 'Cao',
    date: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    kcnId: '1',
    csat: {
      rating: 5,
      comment: 'Xử lý rất nhanh và chuyên nghiệp. Cảm ơn BQL.',
      submittedAt: new Date(Date.now() - 23 * 60 * 60 * 1000).toISOString(),
      isSyncedToDVC: true
    },
    attachments: [
      { name: 'Sơ đồ mặt bằng dự kiến.pdf', url: '#', size: 1024 * 1024 * 2.5, type: 'application/pdf' }
    ],
    timeline: [
      { status: 'Mới', date: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(), note: 'Doanh nghiệp gửi yêu cầu hỗ trợ.' },
      { status: 'Đang xử lý', date: new Date(Date.now() - 110 * 60 * 60 * 1000).toISOString(), note: 'Cán bộ BQL đã tiếp nhận và đang thẩm định hồ sơ sơ bộ.', user: 'Nguyễn Văn A' },
      { status: 'Hoàn thành', date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), note: 'Đã hoàn thành hướng dẫn thủ tục.', user: 'Nguyễn Văn A' }
    ],
    messages: [
      {
        id: 'm1',
        senderId: 'e2',
        senderName: 'Đại diện Foxconn',
        content: 'Chào BQL, chúng tôi đã gửi sơ đồ mặt bằng, nhờ BQL xem giúp các bước tiếp theo.',
        timestamp: new Date(Date.now() - 115 * 60 * 60 * 1000).toISOString(),
        isPublic: true
      }
    ]
  },
  {
    id: 'T-2026-002',
    title: 'Báo cáo sự cố mất điện khu vực lô B2',
    description: 'Từ 9h sáng nay, khu vực xưởng sản xuất tại lô B2 bị mất điện hoàn toàn. Đã kiểm tra trạm biến áp nội bộ không thấy vấn đề. Đề nghị BQL kiểm tra hạ tầng điện lưới KCN.',
    companyId: 'e1',
    companyName: 'Công ty TNHH Samsung Electronics Việt Nam',
    status: 'Hoàn thành',
    category: 'Hạ tầng',
    priority: 'Khẩn cấp',
    date: '2026-03-16T09:10:00Z',
    updatedAt: '2026-03-16T11:30:00Z',
    kcnId: '1',
    csat: {
      rating: 4,
      comment: 'Khắc phục sự cố tốt, nhưng cần thông báo sớm hơn.',
      submittedAt: '2026-03-16T12:00:00Z',
      isSyncedToDVC: true
    },
    timeline: [
      { status: 'Mới', date: '2026-03-16T09:10:00Z', note: 'Báo cáo sự cố khẩn cấp.' },
      { status: 'Đang xử lý', date: '2026-03-16T09:25:00Z', note: 'Đội kỹ thuật hạ tầng đã xuống hiện trường.', user: 'Trần Văn B' },
      { status: 'Hoàn thành', date: '2026-03-16T11:30:00Z', note: 'Đã khắc phục xong sự cố đứt cáp ngầm tại hố ga số 12. Điện đã được cấp lại.', user: 'Trần Văn B' }
    ],
    messages: [
      {
        id: 'm3',
        senderId: 'e1',
        senderName: 'Kỹ thuật Samsung',
        content: 'Điện đã mất hơn 15p, ảnh hưởng dây chuyền SMT. Nhờ BQL xử lý gấp.',
        timestamp: '2026-03-16T09:15:00Z',
        isPublic: true
      }
    ]
  },
  {
    id: 'T-2026-003',
    title: 'Yêu cầu kiểm tra chỉ số xả thải định kỳ',
    description: 'Đề nghị BQL cử cán bộ xuống lấy mẫu nước thải tại hố ga xả thải số 2 để kiểm tra các chỉ số trước khi nộp báo cáo ĐTM quý 1.',
    companyId: 'e2',
    companyName: 'Tập đoàn Khoa học Kỹ thuật Hồng Hải (Foxconn)',
    status: 'Mới',
    category: 'Môi trường',
    priority: 'Trung bình',
    date: new Date(Date.now() - 50 * 60 * 60 * 1000).toISOString(),
    slaStartTime: new Date(Date.now() - 50 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    kcnId: '1',
    timeline: [
      { status: 'Mới', date: new Date(Date.now() - 50 * 60 * 60 * 1000).toISOString(), note: 'Yêu cầu lấy mẫu quan trắc.' }
    ],
    messages: []
  },
  {
    id: 'T-2026-004',
    title: 'Đề nghị hướng dẫn thủ tục cấp Giấy phép Môi trường',
    description: 'Dự án Nhà máy Sữa Vinamilk Hải Hà đang trong giai đoạn hoàn thiện, chúng tôi cần hướng dẫn về hồ sơ và quy trình xin cấp Giấy phép Môi trường theo Luật Bảo vệ Môi trường 2020.',
    companyId: 'e11',
    companyName: 'Công ty Cổ phần Sữa Việt Nam (Vinamilk)',
    status: 'Mới',
    category: 'Môi trường',
    priority: 'Trung bình',
    date: '2026-03-25T10:00:00Z',
    updatedAt: '2026-03-25T10:00:00Z',
    kcnId: '2',
    attachments: [
      { name: 'Báo cáo đánh giá tác động môi trường.pdf', url: '#', size: 1024 * 1024 * 5.2, type: 'application/pdf' }
    ],
    timeline: [
      { status: 'Mới', date: '2026-03-25T10:00:00Z', note: 'Doanh nghiệp gửi yêu cầu hướng dẫn thủ tục môi trường.' }
    ],
    messages: [
      {
        id: 'm1',
        senderId: 'e11',
        senderName: 'Đại diện Vinamilk',
        content: 'Chào BQL, nhờ BQL hướng dẫn giúp các đầu mục hồ sơ cần chuẩn bị cho Giấy phép Môi trường.',
        timestamp: '2026-03-25T10:05:00Z',
        isPublic: true
      }
    ]
  },
  {
    id: 'T-2026-005',
    title: 'Hỗ trợ thủ tục nhập khẩu dây chuyền lắp ráp ô tô',
    description: 'Chúng tôi đang chuẩn bị nhập khẩu dây chuyền lắp ráp ô tô từ Châu Âu. Cần hướng dẫn về các ưu đãi thuế nhập khẩu và thủ tục hải quan tại chỗ cho doanh nghiệp trong KCN.',
    companyId: 'e8',
    companyName: 'Công ty TNHH Skoda Việt Nam',
    status: 'Đang xử lý',
    category: 'Hành chính',
    priority: 'Cao',
    date: '2026-03-28T09:00:00Z',
    updatedAt: '2026-03-29T15:30:00Z',
    kcnId: '2',
    timeline: [
      { status: 'Mới', date: '2026-03-28T09:00:00Z', note: 'Doanh nghiệp gửi yêu cầu hỗ trợ nhập khẩu.' },
      { status: 'Đang xử lý', date: '2026-03-29T10:00:00Z', note: 'Cán bộ BQL đang phối hợp với Chi cục Hải quan để hướng dẫn.', user: 'Nguyễn Văn A' }
    ],
    messages: [
      {
        id: 'm1',
        senderId: 'e8',
        senderName: 'Đại diện Skoda',
        content: 'Chào BQL, dây chuyền này rất quan trọng cho tiến độ dự án, nhờ BQL hỗ trợ sớm.',
        timestamp: '2026-03-28T09:10:00Z',
        isPublic: true
      }
    ]
  },
  {
    id: 'T-2026-006',
    title: 'Báo cáo sự cố rò rỉ tại trạm xử lý nước thải',
    description: 'Phát hiện rò rỉ nhẹ tại bể chứa nước thải số 2. Đã tạm dừng xả thải và đang tiến hành khắc phục. Báo cáo BQL để nắm thông tin.',
    companyId: 'e6',
    companyName: 'Công ty TNHH Jinko Solar Việt Nam',
    status: 'Đang xử lý',
    category: 'Môi trường',
    priority: 'Khẩn cấp',
    date: '2026-03-29T14:00:00Z',
    updatedAt: '2026-03-29T14:30:00Z',
    kcnId: '4',
    timeline: [
      { status: 'Mới', date: '2026-03-29T14:00:00Z', note: 'Báo cáo sự cố môi trường.' },
      { status: 'Đang xử lý', date: '2026-03-29T14:20:00Z', note: 'Đội quan trắc môi trường đang xuống hiện trường kiểm tra.', user: 'Trần Văn B' }
    ],
    messages: []
  },
  {
    id: 'T-2026-007',
    title: 'Đăng ký cấp thẻ tạm trú cho chuyên gia nước ngoài',
    description: 'Chúng tôi có 5 chuyên gia Hàn Quốc mới sang làm việc, cần hướng dẫn hồ sơ cấp thẻ tạm trú 2 năm.',
    companyId: 'e1',
    companyName: 'Công ty TNHH Samsung Electronics Việt Nam',
    status: 'Mới',
    category: 'Khác',
    priority: 'Trung bình',
    date: '2026-03-29T08:00:00Z',
    updatedAt: '2026-03-29T08:00:00Z',
    kcnId: '1',
    timeline: [
      { status: 'Mới', date: '2026-03-29T08:00:00Z', note: 'Doanh nghiệp gửi yêu cầu cấp thẻ tạm trú.' }
    ],
    messages: []
  },
  {
    id: 'T-2026-008',
    title: 'Yêu cầu hỗ trợ thông quan lô hàng linh kiện gấp',
    description: 'Lô hàng linh kiện SMT đang bị vướng tại cảng, nhờ BQL can thiệp hỗ trợ thông quan nhanh để kịp tiến độ sản xuất.',
    companyId: 'e1',
    companyName: 'Công ty TNHH Samsung Electronics Việt Nam',
    status: 'Đang xử lý',
    category: 'Hành chính',
    priority: 'Khẩn cấp',
    date: '2026-03-30T09:00:00Z',
    updatedAt: '2026-03-30T09:15:00Z',
    kcnId: '1',
    timeline: [
      { status: 'Mới', date: '2026-03-30T09:00:00Z', note: 'Yêu cầu hỗ trợ thông quan khẩn cấp.' },
      { status: 'Đang xử lý', date: '2026-03-30T09:15:00Z', note: 'BQL đang liên hệ với cơ quan Hải quan.', user: 'Nguyễn Văn A' }
    ],
    messages: []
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

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'audit-1',
    userId: 'admin@deepc.vn',
    userName: 'Admin Hệ thống',
    action: 'LOGIN',
    summary: 'Đăng nhập hệ thống thành công',
    details: 'Đăng nhập hệ thống thành công',
    timestamp: '2024-03-28T08:00:00Z',
    module: 'auth',
    ipAddress: '192.168.1.1',
    status: 'success',
    priority: 'LOW',
    recordId: '0'
  },
  {
    id: 'audit-2',
    userId: 'nguyenminhkien220504@gmail.com',
    userName: 'Nguyễn Minh Kiên',
    action: 'CREATE_FOLDER',
    summary: 'Tạo thư mục "Hồ sơ pháp lý KCN"',
    details: 'Tạo thư mục "Hồ sơ pháp lý KCN"',
    timestamp: '2024-03-28T08:15:00Z',
    module: 'ocr',
    ipAddress: '192.168.1.45',
    status: 'success',
    priority: 'MEDIUM',
    recordId: '0'
  }
];

export const PERMISSION_GROUPS = [
  {
    id: 'enterprises',
    name: 'QUẢN LÝ DOANH NGHIỆP',
    permissions: [
      { key: 'view', label: 'Xem danh sách' },
      { key: 'create', label: 'Thêm mới' },
      { key: 'edit', label: 'Sửa thông tin' },
      { key: 'delete', label: 'Xóa' },
    ]
  },
  {
    id: 'legal',
    name: 'HỒ SƠ PHÁP LÝ',
    permissions: [
      { key: 'view', label: 'Xem hồ sơ' },
      { key: 'create', label: 'Tải lên' },
      { key: 'edit', label: 'Duyệt hồ sơ' },
      { key: 'delete', label: 'OCR' },
    ]
  },
  {
    id: 'infrastructure',
    name: 'HẠ TẦNG KỸ THUẬT',
    permissions: [
      { key: 'view', label: 'Xem bản đồ' },
      { key: 'create', label: 'Cập nhật trạng thái' },
      { key: 'edit', label: 'Báo cáo sự cố' },
    ]
  },
  {
    id: 'system_admin',
    name: 'HỆ THỐNG',
    permissions: [
      { key: 'view', label: 'Cấu hình' },
      { key: 'create', label: 'Quản lý người dùng' },
      { key: 'edit', label: 'Xem Audit Log' },
    ]
  },
  {
    id: 'dashboard',
    name: 'TỔNG QUAN',
    permissions: [
      { key: 'view', label: 'Xem dashboard' },
      { key: 'export', label: 'Xuất báo cáo' },
    ]
  },
  {
    id: 'industrial_zones',
    name: 'QUẢN LÝ KCN',
    permissions: [
      { key: 'view', label: 'Xem danh sách' },
      { key: 'create', label: 'Thêm mới' },
      { key: 'edit', label: 'Sửa thông tin' },
      { key: 'delete', label: 'Xóa' },
    ]
  },
  {
    id: 'bi',
    name: 'BÁO CÁO BI',
    permissions: [
      { key: 'view', label: 'Xem báo cáo' },
      { key: 'create', label: 'Tạo báo cáo' },
      { key: 'edit', label: 'Sửa báo cáo' },
      { key: 'delete', label: 'Xóa báo cáo' },
      { key: 'export', label: 'Xuất báo cáo' },
    ]
  },
  {
    id: 'environment',
    name: 'QUẢN LÝ MÔI TRƯỜNG',
    permissions: [
      { key: 'view', label: 'Xem chỉ số' },
      { key: 'create', label: 'Cập nhật chỉ số' },
      { key: 'edit', label: 'Cấu hình ngưỡng' },
      { key: 'export', label: 'Xuất báo cáo' },
    ]
  },
  {
    id: 'g2b',
    name: 'DỊCH VỤ CÔNG G2B',
    permissions: [
      { key: 'view', label: 'Xem hồ sơ' },
      { key: 'create', label: 'Tạo hồ sơ' },
      { key: 'edit', label: 'Duyệt hồ sơ' },
      { key: 'export', label: 'Xuất báo cáo' },
    ]
  },
  {
    id: 'map',
    name: 'BẢN ĐỒ GIS',
    permissions: [
      { key: 'view', label: 'Xem bản đồ' },
      { key: 'edit', label: 'Cập nhật tọa độ' },
    ]
  },
  {
    id: 'safety',
    name: 'AN TOÀN & SỰ CỐ',
    permissions: [
      { key: 'view', label: 'Xem sự cố' },
      { key: 'create', label: 'Báo cáo sự cố' },
      { key: 'edit', label: 'Xử lý sự cố' },
    ]
  },
  {
    id: 'chatbot',
    name: 'AI CHATBOT',
    permissions: [
      { key: 'view', label: 'Sử dụng chatbot' },
    ]
  },
  {
    id: 'ai_analytics',
    name: 'THỐNG KÊ AI',
    permissions: [
      { key: 'view', label: 'Xem thống kê' },
      { key: 'export', label: 'Xuất báo cáo' },
    ]
  },
  {
    id: 'ai_correction',
    name: 'HIỆU ĐÍNH AI',
    permissions: [
      { key: 'view', label: 'Xem hàng đợi' },
      { key: 'edit', label: 'Hiệu đính' },
    ]
  },
  {
    id: 'ocr',
    name: 'AI OCR',
    permissions: [
      { key: 'view', label: 'Sử dụng OCR' },
    ]
  }
];

export const MOCK_COMPLIANCE_ALERTS: ComplianceAlert[] = [
  {
    id: 'alert1',
    recordId: 'ocr4',
    recordName: 'Giấy phép xây dựng - Nhà máy Pegatron',
    recordCode: 'GPXD-2024-004',
    enterpriseId: 'e3',
    enterpriseName: 'Pegatron Vietnam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN VSIP',
    type: 'EXPIRED',
    severity: 'CRITICAL',
    status: 'OPEN',
    description: 'Giấy phép xây dựng đã hết hạn từ ngày 10/05/2022. Yêu cầu doanh nghiệp cập nhật hồ sơ mới.',
    createdAt: '2026-03-31T00:00:00Z'
  },
  {
    id: 'alert2',
    recordId: 'ocr3',
    recordName: 'Văn bản nghiệm thu PCCC',
    recordCode: 'PCCC-2024-003',
    enterpriseId: 'e2',
    enterpriseName: 'Foxconn (Hồng Hải)',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'EXPIRING',
    severity: 'HIGH',
    status: 'OPEN',
    description: 'Hồ sơ sắp hết hạn vào ngày 01/02/2025. Cần thông báo doanh nghiệp chuẩn bị gia hạn.',
    createdAt: '2026-03-31T01:00:00Z'
  },
  {
    id: 'alert3',
    recordId: 'ocr2',
    recordName: 'Giấy chứng nhận đăng ký doanh nghiệp',
    recordCode: 'ERC-2024-002',
    enterpriseId: 'e1',
    enterpriseName: 'Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'LOW_CONFIDENCE',
    severity: 'MEDIUM',
    status: 'OPEN',
    description: 'Độ tin cậy trích xuất AI thấp (72% cho trường Vốn điều lệ). Cần kiểm tra thủ công.',
    createdAt: '2026-03-31T02:00:00Z'
  },
  {
    id: 'alert4',
    recordId: 'ocr9',
    recordName: 'Giấy chứng nhận thẩm duyệt thiết kế PCCC',
    recordCode: 'PCCC-2024-009',
    enterpriseId: 'e2',
    enterpriseName: 'Foxconn (Hồng Hải)',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'CONFLICT',
    severity: 'MEDIUM',
    status: 'OPEN',
    description: 'Phát hiện mâu thuẫn dữ liệu giữa số văn bản và ngày cấp so với cơ sở dữ liệu PCCC tỉnh.',
    createdAt: '2026-03-31T03:00:00Z'
  },
  {
    id: 'alert5',
    recordId: 'ocr13',
    recordName: 'Giấy chứng nhận đăng ký doanh nghiệp - Texhong',
    recordCode: 'ERC-2024-013',
    enterpriseId: 'e4',
    enterpriseName: 'Công ty CP Sợi Texhong Hải Hà',
    industrialZoneId: '1',
    industrialZoneName: 'KCN Hải Hà',
    type: 'EXPIRED',
    severity: 'CRITICAL',
    status: 'OPEN',
    description: 'Giấy chứng nhận đăng ký doanh nghiệp đã hết hiệu lực do thay đổi người đại diện pháp luật nhưng chưa cập nhật.',
    createdAt: '2026-03-31T04:00:00Z'
  },
  {
    id: 'alert6',
    recordId: 'ocr14',
    recordName: 'Giấy chứng nhận đăng ký đầu tư - Jinko Solar',
    recordCode: 'IRC-2024-014',
    enterpriseId: 'e6',
    enterpriseName: 'Công ty TNHH Jinko Solar Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN Sông Khoai',
    type: 'EXPIRING',
    severity: 'HIGH',
    status: 'OPEN',
    description: 'Thời hạn thực hiện dự án giai đoạn 1 sắp kết thúc (30/06/2026). Cần báo cáo tiến độ.',
    createdAt: '2026-03-31T05:00:00Z'
  },
  {
    id: 'alert7',
    recordId: 'ocr15',
    recordName: 'Giấy phép môi trường - Skoda',
    recordCode: 'MT-2024-015',
    enterpriseId: 'e9',
    enterpriseName: 'Công ty TNHH Skoda Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN Việt Hưng',
    type: 'LOW_CONFIDENCE',
    severity: 'MEDIUM',
    status: 'OPEN',
    description: 'Phát hiện sai lệch thông tin công suất xả thải giữa bản quét và kết quả trích xuất.',
    createdAt: '2026-03-31T06:00:00Z'
  },
  {
    id: 'alert8',
    recordId: 'ocr1',
    recordName: 'Giấy chứng nhận đăng ký đầu tư',
    recordCode: 'IRC-2024-001',
    enterpriseId: 'e1',
    enterpriseName: 'Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'CONFLICT',
    severity: 'HIGH',
    status: 'RESOLVED',
    description: 'Mâu thuẫn vốn đầu tư đã được đính chính sau khi đối soát với bản gốc.',
    createdAt: '2026-03-25T10:00:00Z',
    resolvedAt: '2026-03-26T15:00:00Z'
  },
  {
    id: 'alert9',
    recordId: 'ocr11',
    recordName: 'Giấy phép xây dựng - Nhà máy Samsung H2',
    recordCode: 'GPXD-2024-011',
    enterpriseId: 'e1',
    enterpriseName: 'Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'EXPIRING',
    severity: 'MEDIUM',
    status: 'IGNORED',
    description: 'Cảnh báo sắp hết hạn nhưng doanh nghiệp đã nộp hồ sơ gia hạn đang chờ duyệt.',
    createdAt: '2026-03-28T09:00:00Z',
    ignoredAt: '2026-03-29T11:00:00Z',
    ignoredBy: 'Lãnh đạo Ban Quản lý',
    ignoreReason: 'Doanh nghiệp đã nộp hồ sơ gia hạn số hiệu 445/TN-BQL, đang trong quá trình thẩm định.'
  },
  {
    id: 'alert10',
    recordId: 'ocr12',
    recordName: 'Giấy chứng nhận thẩm duyệt PCCC - VSIP',
    recordCode: 'PCCC-2024-012',
    enterpriseId: 'e3',
    enterpriseName: 'Pegatron Vietnam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN VSIP',
    type: 'EXPIRED',
    severity: 'CRITICAL',
    status: 'OPEN',
    description: 'Chứng nhận thẩm duyệt PCCC đã hết hạn. Nguy cơ đình chỉ hoạt động xưởng sản xuất số 2.',
    createdAt: '2026-03-31T07:30:00Z'
  },
  {
    id: 'alert11',
    recordId: 'ocr8',
    recordName: 'Báo cáo tài chính kiểm toán 2023',
    recordCode: 'BC-2024-008',
    enterpriseId: 'e1',
    enterpriseName: 'Samsung Electronics Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN DEEP C Quảng Ninh',
    type: 'CONFLICT',
    severity: 'HIGH',
    status: 'OPEN',
    description: 'Số liệu doanh thu trong BCTC không khớp với dữ liệu báo cáo thuế định kỳ.',
    createdAt: '2026-03-31T08:15:00Z'
  },
  {
    id: 'alert12',
    recordId: 'ocr10',
    recordName: 'Quyết định chấp thuận chủ trương đầu tư',
    recordCode: 'QD-2024-010',
    enterpriseId: 'e3',
    enterpriseName: 'Pegatron Vietnam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN VSIP',
    type: 'LOW_CONFIDENCE',
    severity: 'MEDIUM',
    status: 'OPEN',
    description: 'Chữ ký và con dấu trên văn bản mờ, AI không thể xác thực tính pháp lý.',
    createdAt: '2026-03-31T08:45:00Z'
  },
  {
    id: 'alert13',
    recordId: 'ocr19',
    recordName: 'Giấy phép xả thải vào nguồn nước',
    recordCode: 'XT-2024-019',
    enterpriseId: 'e13',
    enterpriseName: 'Công ty TNHH Yazaki Hải Phòng Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN Nomura Hải Phòng',
    type: 'EXPIRING',
    severity: 'HIGH',
    status: 'OPEN',
    description: 'Giấy phép xả thải sắp hết hạn trong 30 ngày tới. Doanh nghiệp cần nộp hồ sơ xin cấp lại.',
    createdAt: '2026-03-31T09:15:00Z'
  },
  {
    id: 'alert14',
    recordId: 'ocr20',
    recordName: 'Báo cáo đánh giá tác động môi trường (DTM)',
    recordCode: 'DTM-2024-020',
    enterpriseId: 'e14',
    enterpriseName: 'Công ty TNHH Bridgestone Việt Nam',
    industrialZoneId: '1',
    industrialZoneName: 'KCN Đình Vũ',
    type: 'CONFLICT',
    severity: 'MEDIUM',
    status: 'OPEN',
    description: 'Phát hiện sai lệch giữa công suất thiết kế trong DTM và công suất thực tế đang vận hành.',
    createdAt: '2026-03-31T09:30:00Z'
  },
  {
    id: 'alert15',
    recordId: 'ocr21',
    recordName: 'Giấy chứng nhận đăng ký đầu tư - LG Display',
    recordCode: 'IRC-2024-021',
    enterpriseId: 'e15',
    enterpriseName: 'Công ty TNHH LG Display Việt Nam Hải Phòng',
    industrialZoneId: '1',
    industrialZoneName: 'KCN Tràng Duệ',
    type: 'LOW_CONFIDENCE',
    severity: 'MEDIUM',
    status: 'OPEN',
    description: 'AI phát hiện thông tin về vốn điều lệ có dấu hiệu bị chỉnh sửa trên bản quét.',
    createdAt: '2026-03-31T09:45:00Z'
  }
];

export const MOCK_OCR_ALERTS = MOCK_COMPLIANCE_ALERTS;

export const MOCK_OCR_STATS = [
  { month: 'Jan', success: 45, needsReview: 12 },
  { month: 'Feb', success: 52, needsReview: 8 },
  { month: 'Mar', success: 48, needsReview: 15 },
  { month: 'Apr', success: 61, needsReview: 10 },
  { month: 'May', success: 55, needsReview: 14 },
  { month: 'Jun', success: 67, needsReview: 9 },
];

export const MOCK_OCR_TYPE_STATS = [
  { name: 'IRC', value: 400 },
  { name: 'ERC', value: 300 },
  { name: 'PCCC', value: 200 },
  { name: 'GPXD', value: 150 },
  { name: 'Other', value: 100 },
];

export const MOCK_COMPLIANCE_TICKETS: ComplianceTicket[] = [
  {
    id: 'ticket-ocr-1',
    alertId: 'alert1',
    title: 'Yêu cầu cập nhật GPXD - Pegatron Vietnam',
    description: 'Hồ sơ GPXD-2024-004 đã hết hạn. Đề nghị doanh nghiệp nộp bản sao công chứng GPXD mới nhất.',
    enterpriseId: 'e3',
    enterpriseName: 'Pegatron Vietnam',
    status: 'Đang xử lý',
    priority: 'Khẩn cấp',
    createdAt: '2026-03-31T08:00:00Z',
    updatedAt: '2026-03-31T09:00:00Z',
    recordId: 'ocr4'
  },
  {
    id: 'ticket-ocr-2',
    alertId: 'alert2',
    title: 'Gia hạn nghiệm thu PCCC - Foxconn',
    description: 'Hồ sơ PCCC sắp hết hạn. Cần hướng dẫn doanh nghiệp thực hiện thủ tục gia hạn nghiệm thu.',
    enterpriseId: 'e2',
    enterpriseName: 'Foxconn (Hồng Hải)',
    status: 'Mới',
    priority: 'Cao',
    createdAt: '2026-03-31T08:30:00Z',
    updatedAt: '2026-03-31T08:30:00Z',
    recordId: 'ocr3'
  },
  {
    id: 'ticket-ocr-3',
    alertId: 'alert5',
    title: 'Xử lý vi phạm ERC - Texhong Hải Hà',
    description: 'Doanh nghiệp thay đổi người đại diện nhưng chưa làm thủ tục thay đổi ERC. Yêu cầu giải trình.',
    enterpriseId: 'e4',
    enterpriseName: 'Công ty CP Sợi Texhong Hải Hà',
    status: 'Hoàn thành',
    priority: 'Trung bình',
    createdAt: '2026-03-30T10:00:00Z',
    updatedAt: '2026-03-31T10:00:00Z',
    recordId: 'ocr13'
  },
  {
    id: 'ticket-ocr-4',
    alertId: 'alert6',
    title: 'Đôn đốc báo cáo tiến độ - Jinko Solar',
    description: 'Thời hạn giai đoạn 1 sắp hết. Yêu cầu doanh nghiệp nộp báo cáo tiến độ thực hiện dự án chi tiết.',
    enterpriseId: 'e6',
    enterpriseName: 'Công ty TNHH Jinko Solar Việt Nam',
    status: 'Mới',
    priority: 'Cao',
    createdAt: '2026-03-31T09:15:00Z',
    updatedAt: '2026-03-31T09:15:00Z',
    recordId: 'ocr14'
  },
  {
    id: 'ticket-ocr-5',
    alertId: 'alert10',
    title: 'Đình chỉ tạm thời xưởng số 2 - Pegatron',
    description: 'Do hết hạn PCCC nghiêm trọng, yêu cầu tạm dừng hoạt động xưởng số 2 cho đến khi có chứng nhận mới.',
    enterpriseId: 'e3',
    enterpriseName: 'Pegatron Vietnam',
    status: 'Chờ phê duyệt',
    priority: 'Khẩn cấp',
    createdAt: '2026-03-31T09:45:00Z',
    updatedAt: '2026-03-31T09:45:00Z',
    recordId: 'ocr12'
  },
  {
    id: 'ticket-ocr-6',
    alertId: 'alert11',
    title: 'Giải trình sai lệch doanh thu - Samsung',
    description: 'Yêu cầu doanh nghiệp giải trình về sự sai lệch giữa BCTC và báo cáo thuế năm 2023.',
    enterpriseId: 'e1',
    enterpriseName: 'Samsung Electronics Việt Nam',
    status: 'Mới',
    priority: 'Cao',
    createdAt: '2026-03-31T10:15:00Z',
    updatedAt: '2026-03-31T10:15:00Z',
    recordId: 'ocr8'
  },
  {
    id: 'ticket-ocr-7',
    alertId: 'alert12',
    title: 'Yêu cầu nộp bản sao công chứng - Pegatron',
    description: 'Văn bản quét mờ, yêu cầu doanh nghiệp nộp bản sao công chứng để đối soát thủ công.',
    enterpriseId: 'e3',
    enterpriseName: 'Pegatron Vietnam',
    status: 'Đang xử lý',
    priority: 'Trung bình',
    createdAt: '2026-03-31T10:30:00Z',
    updatedAt: '2026-03-31T10:30:00Z',
    recordId: 'ocr10'
  }
];
