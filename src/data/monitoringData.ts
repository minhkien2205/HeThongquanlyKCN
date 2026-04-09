import { MonitoringStation, InfrastructureStatus, RawPayloadLog, ThresholdConfig, EnvironmentalIncident, SafetyKPI, EmergencyIncident, SafetyAsset, SafetyAuditLog, SOP, TrainingCertificate, SafetyReport, ReportSchedule, ReportAuditLog } from '../types';

export const MOCK_STATIONS: MonitoringStation[] = [
  {
    id: '1',
    code: 'ST-NT-VSIP1-01',
    name: 'Trạm Quan trắc Nước thải VSIP1-01',
    type: 'waste_water',
    status: 'connected',
    lastHeartbeat: new Date().toISOString(),
    enterpriseId: 'ent-1',
    enterpriseName: 'Công ty TNHH VSIP',
    industrialZoneId: 'zone-1',
    industrialZoneName: 'KCN VSIP 1'
  },
  {
    id: '2',
    code: 'ST-NT-VSIP1-02',
    name: 'Trạm Quan trắc Nước thải VSIP1-02',
    type: 'waste_water',
    status: 'connected',
    lastHeartbeat: new Date().toISOString(),
    enterpriseId: 'ent-2',
    enterpriseName: 'Công ty TNHH ABC',
    industrialZoneId: 'zone-1',
    industrialZoneName: 'KCN VSIP 1'
  },
  {
    id: '3',
    code: 'ST-KT-VSIP1-01',
    name: 'Trạm Quan trắc Khí thải VSIP1-01',
    type: 'exhaust_gas',
    status: 'disconnected',
    lastHeartbeat: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 mins ago
    enterpriseId: 'ent-3',
    enterpriseName: 'Công ty TNHH XYZ',
    industrialZoneId: 'zone-1',
    industrialZoneName: 'KCN VSIP 1'
  },
  {
    id: '4',
    code: 'ST-NT-VSIP2-01',
    name: 'Trạm Quan trắc Nước thải VSIP2-01',
    type: 'waste_water',
    status: 'connected',
    lastHeartbeat: new Date().toISOString(),
    enterpriseId: 'ent-4',
    enterpriseName: 'Công ty TNHH PQR',
    industrialZoneId: 'zone-2',
    industrialZoneName: 'KCN VSIP 2'
  }
];

export const MOCK_INFRA_STATUS: InfrastructureStatus = {
  tlsActive: true,
  authTokenVerified: true,
  timeSeriesConnected: true,
  nasConnected: true
};

export const MOCK_THRESHOLDS: Record<string, ThresholdConfig> = {
  '1': {
    stationId: '1',
    metrics: {
      bod: { min: 0, max: 50, unit: 'mg/L', label: 'BOD' },
      cod: { min: 0, max: 100, unit: 'mg/L', label: 'COD' },
      tss: { min: 0, max: 50, unit: 'mg/L', label: 'TSS' },
      ph: { min: 6, max: 9, unit: '', label: 'pH' },
      temp: { min: 0, max: 40, unit: '°C', label: 'Nhiệt độ' }
    }
  },
  '2': {
    stationId: '2',
    metrics: {
      bod: { min: 0, max: 30, unit: 'mg/L', label: 'BOD' },
      cod: { min: 0, max: 80, unit: 'mg/L', label: 'COD' },
      tss: { min: 0, max: 40, unit: 'mg/L', label: 'TSS' },
      ph: { min: 6.5, max: 8.5, unit: '', label: 'pH' },
      temp: { min: 0, max: 35, unit: '°C', label: 'Nhiệt độ' }
    }
  }
};

export const generateHistoricalData = (stationId: string, hours: number = 24) => {
  const data = [];
  const now = Date.now();
  const points = hours * 12; // 5 mins per point
  
  for (let i = points; i >= 0; i--) {
    const timestamp = new Date(now - i * 5 * 60 * 1000).toISOString();
    data.push({
      time: new Date(timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      fullTime: timestamp,
      bod: 20 + Math.random() * 15,
      cod: 40 + Math.random() * 30,
      tss: 15 + Math.random() * 10,
      ph: 6.8 + Math.random() * 1.2,
      temp: 26 + Math.random() * 6
    });
  }
  return data;
};

export const MOCK_INCIDENTS: EnvironmentalIncident[] = [
  {
    id: 'inc-1',
    stationId: '1',
    stationName: 'Trạm Quan trắc Nước thải VSIP1-01',
    industrialZoneId: 'zone-1',
    enterpriseId: 'ent-1',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    metric: 'COD',
    value: 125.5,
    threshold: '0 - 100',
    status: 'open',
    description: 'Chỉ số COD vượt ngưỡng cho phép (125.5 > 100)',
    repeatCount: 1,
    lastOccurrence: new Date(Date.now() - 3600000).toISOString(),
    coordinates: { lat: 10.9333, lng: 106.7000 }
  },
  {
    id: 'inc-2',
    stationId: '2',
    stationName: 'Trạm Quan trắc Nước thải VSIP1-02',
    industrialZoneId: 'zone-1',
    enterpriseId: 'ent-2',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    metric: 'pH',
    value: 9.5,
    threshold: '6 - 9',
    status: 'resolved',
    description: 'Độ pH vượt ngưỡng kiềm (9.5 > 9)',
    repeatCount: 3,
    lastOccurrence: new Date(Date.now() - 7000000).toISOString(),
    coordinates: { lat: 10.9350, lng: 106.7020 }
  }
];

export const MOCK_SAFETY_KPIS: SafetyKPI[] = [
  { id: 'kpi-1', label: 'Tổng hạng mục an toàn', value: 1240, unit: 'Tài sản', trend: 'up', trendValue: '+12%', icon: 'Shield', color: 'blue' },
  { id: 'kpi-2', label: 'Tỉ lệ Đạt chuẩn', value: 98.2, unit: '%', trend: 'up', trendValue: '+0.5%', icon: 'CheckCircle', color: 'emerald' },
  { id: 'kpi-3', label: 'Sự cố đang mở', value: 3, unit: 'Vụ', trend: 'down', trendValue: '-2', icon: 'AlertTriangle', color: 'red' },
  { id: 'kpi-4', label: 'Diễn tập PCCC', value: 24, unit: 'Buổi', trend: 'neutral', trendValue: '0%', icon: 'Flame', color: 'orange' },
  { id: 'kpi-5', label: 'Huấn luyện ATLĐ', value: 850, unit: 'Người', trend: 'up', trendValue: '+45', icon: 'Users', color: 'purple' },
  { id: 'kpi-6', label: 'Khu vực nhạy cảm', value: 12, unit: 'Điểm', trend: 'neutral', trendValue: '0%', icon: 'MapPin', color: 'rose', isSensitive: true },
];

export const MOCK_SOPS: SOP[] = [
  {
    id: 'sop-1',
    code: 'SOP-FIRE-01',
    title: 'Quy trình Ứng phó Cháy nổ Kho hóa chất',
    category: 'fire',
    activeVersionId: 'v2',
    optimisticLockVersion: 1,
    aiSyncStatus: 'synced',
    lastSyncAt: '2026-03-15T10:00:00Z',
    versions: [
      {
        id: 'v1',
        version: '1.0',
        content: '1. Ngắt điện. 2. Gọi cứu hỏa. 3. Sơ tán.',
        status: 'archived',
        createdBy: 'Admin',
        createdAt: '2025-01-10T08:00:00Z',
        auditLog: [
          { id: 'a1', userId: 'u1', userName: 'Admin', action: 'CREATE', contentChange: 'Initial version', reason: 'New SOP', timestamp: '2025-01-10T08:00:00Z' }
        ]
      },
      {
        id: 'v2',
        version: '2.0',
        content: '1. Ngắt nguồn điện toàn khu vực. 2. Kích hoạt hệ thống chữa cháy tự động. 3. Sơ tán nhân sự theo lối thoát hiểm số 2. 4. Thông báo lực lượng PCCC chuyên nghiệp.',
        status: 'active',
        createdBy: 'Admin',
        createdAt: '2026-03-15T10:00:00Z',
        reason: 'Cập nhật lối thoát hiểm mới',
        auditLog: [
          { id: 'a2', userId: 'u1', userName: 'Admin', action: 'UPDATE', contentChange: 'Added automatic fire system and exit 2', reason: 'Infrastructure upgrade', timestamp: '2026-03-15T10:00:00Z' }
        ]
      }
    ]
  },
  {
    id: 'sop-2',
    code: 'SOP-CHEM-03',
    title: 'Quy trình Ứng phó Tràn hóa chất nguy hại',
    category: 'leak',
    activeVersionId: 'v1',
    optimisticLockVersion: 1,
    aiSyncStatus: 'dlq',
    lastSyncAt: '2026-04-01T14:30:00Z',
    versions: [
      {
        id: 'v1',
        version: '1.0',
        content: '1. Khoanh vùng khu vực tràn. 2. Sử dụng vật liệu hấp thụ chuyên dụng. 3. Thông báo bộ phận HSE. 4. Thu gom và xử lý theo quy định chất thải nguy hại.',
        status: 'active',
        createdBy: 'HSE Specialist',
        createdAt: '2025-06-20T09:00:00Z',
        auditLog: []
      }
    ]
  }
];

export const MOCK_TRAINING_CERTIFICATES: TrainingCertificate[] = [
  {
    id: 'cert-1',
    personnelName: 'Nguyễn Văn A',
    personnelId: 'P001',
    enterpriseId: 'ent-1',
    enterpriseName: 'Công ty Hóa chất ABC',
    certificateType: 'An toàn hóa chất',
    issueDate: '2024-04-10',
    expiryDate: '2026-04-10', // Còn 4 ngày -> Đỏ
    status: 'expiring',
    evidenceUrl: '#'
  },
  {
    id: 'cert-2',
    personnelName: 'Trần Thị B',
    personnelId: 'P002',
    enterpriseId: 'ent-1',
    enterpriseName: 'Công ty Hóa chất ABC',
    certificateType: 'PCCC cơ sở',
    issueDate: '2024-05-20',
    expiryDate: '2026-05-20', // Còn > 30 ngày -> Xanh
    status: 'valid',
    evidenceUrl: '#'
  },
  {
    id: 'cert-3',
    personnelName: 'Lê Văn C',
    personnelId: 'P003',
    enterpriseId: 'ent-2',
    enterpriseName: 'Công ty May mặc XYZ',
    certificateType: 'Vận hành xe nâng',
    issueDate: '2023-03-15',
    expiryDate: '2026-03-15', // Đã quá hạn -> Đỏ
    status: 'expired',
    evidenceUrl: '#'
  },
  {
    id: 'cert-4',
    personnelName: 'Phạm Văn D',
    personnelId: 'P004',
    enterpriseId: 'ent-3',
    enterpriseName: 'Công ty Thực phẩm Sunshine',
    certificateType: 'An toàn vệ sinh thực phẩm',
    issueDate: '2025-04-25',
    expiryDate: '2026-04-25', // Còn 19 ngày -> Cam
    status: 'expiring',
    evidenceUrl: '#'
  }
];

export const MOCK_REPORTS: SafetyReport[] = [
  {
    id: 'rep-1',
    title: 'Báo cáo Tổng hợp Sự cố Tháng 03/2026',
    type: 'incident',
    format: 'pdf',
    createdAt: '2026-04-01T08:00:00Z',
    createdBy: 'Admin',
    url: '#',
    filters: { startDate: '2026-03-01', endDate: '2026-03-31' },
    status: 'ready',
    watermark: 'Dữ liệu trích xuất bởi Admin - 2026-04-01 08:00'
  },
  {
    id: 'rep-2',
    title: 'Báo cáo Kiểm định Tài sản Quý 1/2026',
    type: 'prevention',
    format: 'excel',
    createdAt: '2026-04-02T10:30:00Z',
    createdBy: 'HSE Manager',
    url: '#',
    filters: { startDate: '2026-01-01', endDate: '2026-03-31' },
    status: 'ready'
  }
];

export const MOCK_REPORT_SCHEDULES: ReportSchedule[] = [
  {
    id: 'sch-1',
    title: 'Báo cáo Sự cố Hàng tuần (Thứ 2)',
    reportType: 'incident',
    format: 'pdf',
    frequency: 'weekly',
    recipients: [
      { type: 'email', address: 'manager@vsip.com' },
      { type: 'zalo', address: '0901234567' }
    ],
    lastRun: '2026-03-30T08:00:00Z',
    nextRun: '2026-04-06T08:00:00Z',
    status: 'active',
    retryCount: 0
  },
  {
    id: 'sch-2',
    title: 'Báo cáo Tuân thủ Doanh nghiệp',
    reportType: 'compliance',
    format: 'excel',
    frequency: 'monthly',
    recipients: [{ type: 'email', address: 'compliance@vsip.com' }],
    lastRun: '2026-03-01T08:00:00Z',
    nextRun: '2026-04-01T08:00:00Z',
    status: 'retry_dlq',
    retryCount: 2
  }
];

export const MOCK_REPORT_AUDIT_LOGS: ReportAuditLog[] = [
  {
    id: 'alog-1',
    userId: 'u1',
    userName: 'Admin',
    ipAddress: '10.0.0.15',
    timestamp: '2026-04-01T08:00:05Z',
    action: 'export',
    reportName: 'Báo cáo Tổng hợp Sự cố Tháng 03/2026',
    parameters: 'startDate=2026-03-01, endDate=2026-03-31',
    fileName: 'Bao_cao_Su_co_T3_2026.pdf'
  }
];

export const MOCK_EMERGENCY_INCIDENTS: EmergencyIncident[] = [
  {
    id: 'emg-1',
    title: 'Cháy nổ tại kho hóa chất',
    description: 'Phát hiện khói đen và lửa bùng phát tại khu vực lưu trữ dung môi hữu cơ Lô A12.',
    type: 'fire',
    severity: 'critical',
    status: 'Đang xử lý',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    location: 'Lô A12, KCN VSIP 1',
    coordinates: { lat: 10.9333, lng: 106.7000 },
    enterpriseId: 'ent-1',
    enterpriseName: 'Công ty Hóa chất ABC',
    slaDeadline: new Date(Date.now() + 3600000).toISOString(),
    assignedTeam: 'Đội PCCC Số 1',
    assignedAt: new Date(Date.now() - 1500000).toISOString(),
    offlineStatus: 'synced',
    timeline: [
      { id: 't1', status: 'Mới', timestamp: new Date(Date.now() - 1800000).toISOString(), note: 'Hệ thống cảm biến nhiệt kích hoạt báo động', userName: 'Hệ thống' },
      { id: 't2', status: 'Đang xử lý', timestamp: new Date(Date.now() - 1500000).toISOString(), note: 'Đã điều động Đội PCCC Số 1 tiếp cận hiện trường', userName: 'Trần Văn B' }
    ],
    aiSuggestion: {
      steps: [
        'Cách ly khu vực cháy trong bán kính 50m.',
        'Sử dụng bình chữa cháy bọt (Foam) thay vì nước cho hóa chất lỏng.',
        'Kiểm tra danh mục hóa chất tại Lô A12 để xác định nguy cơ nổ thứ cấp.'
      ],
      citations: [
        { id: 'sop-1', title: 'Quy trình Ứng phó Cháy nổ Kho hóa chất', url: '#', reference: 'Điều 4.2 - SOP-FIRE-01' }
      ],
      confidence: 0.95
    }
  },
  {
    id: 'emg-2',
    title: 'Tai nạn lao động - Ngã từ trên cao',
    description: 'Công nhân bảo trì ngã từ giàn giáo tầng 2 trong quá trình lắp đặt hệ thống thông gió.',
    type: 'accident',
    severity: 'high',
    status: 'Mới',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    location: 'Xưởng sản xuất số 3',
    coordinates: { lat: 10.9350, lng: 106.7020 },
    enterpriseId: 'ent-2',
    enterpriseName: 'Công ty May mặc XYZ',
    slaDeadline: new Date(Date.now() - 600000).toISOString(), // Quá hạn 10 phút
    offlineStatus: 'synced',
    timeline: [
      { id: 't1', status: 'Mới', timestamp: new Date(Date.now() - 3600000).toISOString(), note: 'Báo cáo từ quản đốc phân xưởng', userName: 'Lê Thị C' }
    ],
    aiSuggestion: {
      steps: [
        'Giữ nguyên hiện trường để phục vụ công tác điều tra.',
        'Sơ cứu tại chỗ theo quy trình ngã cao, tuyệt đối không di chuyển nạn nhân.',
        'Liên hệ ngay xe cấp cứu của KCN.'
      ],
      citations: [
        { id: 'sop-3', title: 'Quy trình Sơ cứu Tai nạn ngã cao', url: '#', reference: 'Mục 2.1 - SOP-ACC-05' }
      ],
      confidence: 0.88
    }
  },
  {
    id: 'emg-3',
    title: 'Rò rỉ khí gas tại khu vực bếp ăn',
    description: 'Nhân viên bếp báo cáo có mùi gas nồng nặc tại khu vực kho chứa bình gas trung tâm.',
    type: 'leak',
    severity: 'medium',
    status: 'Mới',
    timestamp: new Date(Date.now() - 600000).toISOString(),
    location: 'Nhà ăn tập thể - Khu B',
    coordinates: { lat: 10.9320, lng: 106.7010 },
    enterpriseId: 'ent-3',
    enterpriseName: 'Công ty Thực phẩm Sunshine',
    slaDeadline: new Date(Date.now() + 7200000).toISOString(),
    offlineStatus: 'synced',
    timeline: [
      { id: 't1', status: 'Mới', timestamp: new Date(Date.now() - 600000).toISOString(), note: 'Phát hiện mùi lạ trong ca trực sáng', userName: 'Nguyễn Văn D' }
    ],
    aiSuggestion: {
      steps: [],
      citations: [],
      confidence: 0.1,
      refusalMessage: 'Hệ thống không tìm thấy quy trình chuẩn (SOP) tương ứng trong thư viện cho biến thể rò rỉ khí gas tại bếp ăn. Vui lòng đánh giá tình hình thực tế và chỉ định kịch bản thủ công.'
    }
  },
  {
    id: 'emg-hist-1',
    title: 'Sự cố rò rỉ hóa chất năm 2025',
    description: 'Sự cố lịch sử để kiểm tra tính toàn vẹn snapshot của SOP.',
    type: 'leak',
    severity: 'high',
    status: 'Đóng',
    timestamp: '2025-05-10T10:00:00Z',
    location: 'Kho B, KCN VSIP 1',
    coordinates: { lat: 10.9333, lng: 106.7000 },
    enterpriseId: 'ent-1',
    enterpriseName: 'Công ty Hóa chất ABC',
    slaDeadline: '2025-05-10T12:00:00Z',
    offlineStatus: 'synced',
    timeline: [
      { id: 't1', status: 'Đóng', timestamp: '2025-05-10T15:00:00Z', note: 'Đã hoàn thành xử lý và đóng hồ sơ', userName: 'Thanh tra A' }
    ],
    sopSnapshot: {
      sopId: 'sop-1',
      sopTitle: 'Quy trình Ứng phó Cháy nổ Kho hóa chất',
      versionId: 'v1',
      versionNumber: '1.0',
      content: '1. Ngắt điện. 2. Gọi cứu hỏa. 3. Sơ tán. (Nội dung cũ năm 2025)'
    }
  }
];

export const MOCK_INCIDENT_TRENDS = [
  { month: 'T10', count: 12 },
  { month: 'T11', count: 18 },
  { month: 'T12', count: 15 },
  { month: 'T01', count: 8 },
  { month: 'T02', count: 22 },
  { month: 'T03', count: 14 },
];

export const MOCK_INCIDENT_BY_CATEGORY = [
  { name: 'Cháy nổ', value: 35, color: '#ef4444' },
  { name: 'Tai nạn', value: 25, color: '#f97316' },
  { name: 'Rò rỉ', value: 20, color: '#3b82f6' },
  { name: 'Khác', value: 20, color: '#94a3b8' },
];

export const MOCK_PAYLOAD_LOGS: RawPayloadLog[] = [
  {
    id: 'log-1',
    timestamp: new Date().toISOString(),
    checksum: 'a8f2b9c1d3e4f5g6h7i8j9k0l1m2n3o4',
    payload: '{"station_id": "ST-NT-VSIP1-01", "temp": 28.5, "ph": 7.2, "cod": 45, "tss": 20}',
    stationId: '1',
    stationName: 'Trạm Quan trắc Nước thải VSIP1-01',
    status: 'success'
  },
  {
    id: 'log-2',
    timestamp: new Date(Date.now() - 5000).toISOString(),
    checksum: 'b9c2d3e4f5g6h7i8j9k0l1m2n3o4p5q6',
    payload: '{"station_id": "ST-NT-VSIP1-02", "temp": 29.1, "ph": 6.8, "cod": 50, "tss": 25}',
    stationId: '2',
    stationName: 'Trạm Quan trắc Nước thải VSIP1-02',
    status: 'success'
  },
  {
    id: 'log-3',
    timestamp: new Date(Date.now() - 10000).toISOString(),
    checksum: 'c0d3e4f5g6h7i8j9k0l1m2n3o4p5q6r7',
    payload: '{"station_id": "ST-NT-VSIP1-01", "temp": 28.6, "ph": 7.1, "cod": 44, "tss": 19}',
    stationId: '1',
    stationName: 'Trạm Quan trắc Nước thải VSIP1-01',
    status: 'success'
  }
];

export const MOCK_SAFETY_ASSETS: SafetyAsset[] = [
  {
    id: 'sa1',
    code: 'PCCC-001',
    name: 'Bình chữa cháy bột ABC 4kg',
    type: 'Bình chữa cháy',
    category: 'pccc',
    location: 'Sảnh tòa nhà điều hành',
    coordinates: { lat: 20.9325, lng: 106.8125 },
    status: 'ready',
    inspectionCycleMonths: 6,
    lastInspectionDate: '2026-01-15',
    nextInspectionDate: '2026-07-15',
    managementUnit: 'Đội PCCC KCN',
    inspectionReports: [
      { id: 'rep1', fileName: 'Bien_ban_kiem_dinh_PCCC_001.pdf', url: '#', date: '2026-01-15' }
    ],
    createdAt: '2025-01-15',
    updatedAt: '2026-01-15'
  },
  {
    id: 'sa2',
    code: 'PCCC-002',
    name: 'Hệ thống báo cháy trung tâm',
    type: 'Hệ thống báo cháy',
    category: 'pccc',
    location: 'Phòng điều khiển trung tâm',
    coordinates: { lat: 20.9330, lng: 106.8130 },
    status: 'ready',
    inspectionCycleMonths: 12,
    lastInspectionDate: '2025-04-20',
    nextInspectionDate: '2026-04-20', // Sắp đến hạn (<= 15 ngày tính từ 2026-04-06)
    managementUnit: 'Đội PCCC KCN',
    inspectionReports: [
      { id: 'rep2', fileName: 'Bien_ban_kiem_dinh_PCCC_002.pdf', url: '#', date: '2025-04-20' }
    ],
    createdAt: '2024-04-20',
    updatedAt: '2025-04-20'
  },
  {
    id: 'sa3',
    code: 'ATLD-001',
    name: 'Thang thoát hiểm ngoài trời',
    type: 'Thang thoát hiểm',
    category: 'atld',
    location: 'Mặt sau xưởng A1',
    coordinates: { lat: 20.9340, lng: 106.8140 },
    status: 'ready',
    inspectionCycleMonths: 24,
    lastInspectionDate: '2024-05-10',
    nextInspectionDate: '2026-05-10', // Sắp đến hạn (<= 30 ngày)
    managementUnit: 'Ban Quản lý Hạ tầng',
    inspectionReports: [],
    createdAt: '2024-05-10',
    updatedAt: '2024-05-10'
  },
  {
    id: 'sa4',
    code: 'PCCC-003',
    name: 'Trụ nước chữa cháy ngoài trời',
    type: 'Trụ nước',
    category: 'pccc',
    location: 'Ngã tư đường số 1 & số 4',
    coordinates: { lat: 20.9315, lng: 106.8115 },
    status: 'danger', // Quá hạn
    inspectionCycleMonths: 6,
    lastInspectionDate: '2025-09-15',
    nextInspectionDate: '2026-03-15', // Đã quá hạn
    managementUnit: 'Đội PCCC KCN',
    inspectionReports: [],
    createdAt: '2025-03-15',
    updatedAt: '2025-09-15'
  },
  {
    id: 'sa5',
    code: 'PCCC-004',
    name: 'Đầu báo khói quang học',
    type: 'Đầu báo khói',
    category: 'pccc',
    location: 'Kho hàng số 2',
    coordinates: { lat: 20.9350, lng: 106.8150 },
    status: 'ready',
    inspectionCycleMonths: 12,
    lastInspectionDate: '2025-08-10',
    nextInspectionDate: '2026-08-10',
    managementUnit: 'Đội PCCC KCN',
    inspectionReports: [],
    createdAt: '2025-08-10',
    updatedAt: '2025-08-10'
  },
  {
    id: 'sa6',
    code: 'PCCC-005',
    name: 'Máy bơm chữa cháy dự phòng',
    type: 'Máy bơm PCCC',
    category: 'pccc',
    location: 'Nhà bơm trung tâm',
    coordinates: { lat: 20.9305, lng: 106.8105 },
    status: 'maintenance',
    inspectionCycleMonths: 3,
    lastInspectionDate: '2026-02-01',
    nextInspectionDate: '2026-05-01',
    managementUnit: 'Đội Bảo trì KCN',
    inspectionReports: [],
    createdAt: '2025-02-01',
    updatedAt: '2026-02-01'
  },
  {
    id: 'sa7',
    code: 'ATLD-002',
    name: 'Trạm rửa mắt khẩn cấp',
    type: 'Thiết bị an toàn',
    category: 'atld',
    location: 'Khu vực xử lý hóa chất',
    coordinates: { lat: 20.9360, lng: 106.8160 },
    status: 'ready',
    inspectionCycleMonths: 6,
    lastInspectionDate: '2025-11-20',
    nextInspectionDate: '2026-05-20',
    managementUnit: 'Phòng HSE',
    inspectionReports: [],
    createdAt: '2025-11-20',
    updatedAt: '2025-11-20'
  },
  {
    id: 'sa8',
    code: 'ATLD-003',
    name: 'Bộ dây đai an toàn toàn thân',
    type: 'Bảo hộ lao động',
    category: 'atld',
    location: 'Kho thiết bị bảo hộ',
    coordinates: { lat: 20.9320, lng: 106.8120 },
    status: 'ready',
    inspectionCycleMonths: 12,
    lastInspectionDate: '2025-04-15',
    nextInspectionDate: '2026-04-15', // Sắp đến hạn (<= 15 ngày)
    managementUnit: 'Phòng HSE',
    inspectionReports: [],
    createdAt: '2025-04-15',
    updatedAt: '2025-04-15'
  },
  {
    id: 'sa9',
    code: 'OTHER-001',
    name: 'Hệ thống Camera giám sát vòng ngoài',
    type: 'An ninh',
    category: 'other',
    location: 'Tường rào phía Đông',
    coordinates: { lat: 20.9370, lng: 106.8170 },
    status: 'ready',
    inspectionCycleMonths: 12,
    lastInspectionDate: '2025-06-30',
    nextInspectionDate: '2026-06-30',
    managementUnit: 'Đội An ninh KCN',
    inspectionReports: [],
    createdAt: '2025-06-30',
    updatedAt: '2025-06-30'
  },
  {
    id: 'sa10',
    code: 'PCCC-006',
    name: 'Cuộn vòi chữa cháy D50',
    type: 'Vòi chữa cháy',
    category: 'pccc',
    location: 'Hộp chữa cháy vách tường - Xưởng B',
    coordinates: { lat: 20.9335, lng: 106.8135 },
    status: 'ready',
    inspectionCycleMonths: 6,
    lastInspectionDate: '2025-12-05',
    nextInspectionDate: '2026-06-05',
    managementUnit: 'Đội PCCC KCN',
    inspectionReports: [],
    createdAt: '2025-12-05',
    updatedAt: '2025-12-05'
  },
  {
    id: 'sa11',
    code: 'PCCC-007',
    name: 'Bình chữa cháy khí CO2 5kg',
    type: 'Bình chữa cháy',
    category: 'pccc',
    location: 'Phòng Server',
    coordinates: { lat: 20.9328, lng: 106.8128 },
    status: 'ready',
    inspectionCycleMonths: 6,
    lastInspectionDate: '2026-03-25',
    nextInspectionDate: '2026-09-25',
    managementUnit: 'Đội PCCC KCN',
    inspectionReports: [],
    createdAt: '2026-03-25',
    updatedAt: '2026-03-25'
  },
  {
    id: 'sa12',
    code: 'ATLD-004',
    name: 'Tủ thuốc sơ cứu loại A',
    type: 'Y tế',
    category: 'atld',
    location: 'Phòng y tế KCN',
    coordinates: { lat: 20.9322, lng: 106.8122 },
    status: 'ready',
    inspectionCycleMonths: 3,
    lastInspectionDate: '2026-01-10',
    nextInspectionDate: '2026-04-10', // Sắp đến hạn (<= 15 ngày)
    managementUnit: 'Phòng Y tế',
    inspectionReports: [],
    createdAt: '2026-01-10',
    updatedAt: '2026-01-10'
  },
  {
    id: 'sa13',
    code: 'PCCC-008',
    name: 'Đèn chiếu sáng sự cố (Exit)',
    type: 'Đèn Exit',
    category: 'pccc',
    location: 'Lối thoát hiểm Xưởng C',
    coordinates: { lat: 20.9345, lng: 106.8145 },
    status: 'danger',
    inspectionCycleMonths: 12,
    lastInspectionDate: '2025-03-01',
    nextInspectionDate: '2026-03-01', // Quá hạn
    managementUnit: 'Đội Bảo trì KCN',
    inspectionReports: [],
    createdAt: '2025-03-01',
    updatedAt: '2025-03-01'
  },
  {
    id: 'sa14',
    code: 'OTHER-002',
    name: 'Hệ thống loa thông báo khẩn cấp',
    type: 'Thông tin liên lạc',
    category: 'other',
    location: 'Toàn khu công nghiệp',
    coordinates: { lat: 20.9325, lng: 106.8125 },
    status: 'ready',
    inspectionCycleMonths: 6,
    lastInspectionDate: '2025-10-15',
    nextInspectionDate: '2026-04-15', // Sắp đến hạn (<= 15 ngày)
    managementUnit: 'Ban Quản lý Hạ tầng',
    inspectionReports: [],
    createdAt: '2025-10-15',
    updatedAt: '2025-10-15'
  }
];

export const MOCK_SAFETY_AUDIT_LOGS: SafetyAuditLog[] = [
  {
    id: 'sal1',
    assetId: 'sa1',
    userId: 'u1',
    userName: 'Nguyễn Văn An',
    action: 'INSPECTION_UPDATE',
    timestamp: '2026-01-15T09:00:00Z',
    ipAddress: '192.168.1.10',
    changes: [
      { field: 'lastInspectionDate', oldValue: '2025-07-15', newValue: '2026-01-15' },
      { field: 'nextInspectionDate', oldValue: '2026-01-15', newValue: '2026-07-15' }
    ]
  }
];

