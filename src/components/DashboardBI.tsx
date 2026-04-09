import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart as PieChartIcon, 
  Users, 
  ShieldCheck, 
  X, 
  Search, 
  Filter,
  Plus,
  Loader2,
  AlertCircle,
  Building2,
  ChevronRight,
  Database,
  RefreshCw,
  MapPin,
  Download,
  AlertTriangle,
  BrainCircuit,
  BarChart3,
  LineChart as LineChartIcon,
  Activity,
  ShieldAlert,
  Settings2,
  FileText,
  Edit2,
  History,
  Bell,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  LineChart,
  Line,
  PieChart,
  Pie,
  Legend
} from 'recharts';
import { useAuth } from '../AuthContext';
import { MOCK_ENTERPRISES, MOCK_ZONES, MOCK_LAND_PLOTS } from '../data/mockData';
import { toast } from 'sonner';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { LandPlot, IndustrialZone, ActiveTab } from '../types';
import { ReportBuilder } from './ReportBuilder';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface KPIData {
  title: string;
  value: string | number;
  unit?: string;
  change: string;
  trend: 'up' | 'down';
  icon: any;
  color: string;
  id: 'revenue' | 'occupancy' | 'new_enterprises' | 'safety_index';
}

interface DrillDownItem {
  id: string;
  name: string;
  taxCode?: string;
  code?: string;
  area: string;
  status?: string;
  date?: string;
  coordinates?: [number, number][];
  zoneId?: string;
}

interface AIForecastData {
  month: string;
  actual?: number;
  forecast: number;
}

interface EnterpriseRanking {
  id: string;
  name: string;
  zone: string;
  revenue: number;
  growth: number;
}

interface IoTStatus {
  id: 'environment' | 'fire_safety' | 'infrastructure';
  title: string;
  value: string;
  unit: string;
  status: 'safe' | 'warning' | 'danger' | 'stale';
  updatedAt: string; // ISO string
  warningCount: number;
  epicId: string;
}

interface Report {
  id: string;
  code: string;
  title: string;
  category: string;
  format: 'PDF' | 'EXCEL' | 'DASHBOARD';
  date: string;
  status: 'READY' | 'ARCHIVED';
  downloadUrl?: string;
  enterpriseId?: string;
  zoneId?: string;
  sizeKb?: number;
  version?: string;
  sharedScope?: 'PRIVATE' | 'ZONE' | 'SYSTEM';
  ownerId?: string;
  config?: any;
}

interface BackgroundJob {
  id: string;
  title: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  progress: number;
  createdAt: string;
  downloadUrl?: string;
  error?: string;
  retryCount: number;
}

// --- Mock Services ---

// US 13.02: Tenant Data Scope Guard (Simulated by passing userId/tenantId)
const fetchDashboardStats = async (zoneId: string | 'all', userId: string, tenantId: string, forceRefresh = false) => {
  console.log(`[API] Fetching stats for User: ${userId}, Tenant: ${tenantId}, Zone: ${zoneId}, Force: ${forceRefresh}`);
  
  // US 13.04: Backend Rate Limiting Simulation (API Gateway Layer)
  const lastRefreshKey = `last_refresh_${userId}`;
  const lastRefresh = localStorage.getItem(lastRefreshKey);
  const now = Date.now();
  
  if (forceRefresh && lastRefresh && (now - parseInt(lastRefresh)) < 300000) { // 5 mins
    return new Promise<{ data: KPIData[], source: 'cache' | 'db', timestamp: string }>((_, reject) => {
      setTimeout(() => reject({ status: 429, message: 'Too Many Requests' }), 500);
    });
  }

  return new Promise<{ data: KPIData[], source: 'cache' | 'db', timestamp: string }>((resolve, reject) => {
    const isRedisDown = Math.random() < 0.05;
    const isDBDown = Math.random() < 0.02;
    const isTimeout = forceRefresh && Math.random() < 0.1; // 10% chance of timeout on force refresh
    
    const timeoutId = setTimeout(() => {
      if (isTimeout) {
        reject(new Error('Data Mart Timeout (15s)'));
      }
    }, 15000);

    setTimeout(() => {
      if (isTimeout) return;
      clearTimeout(timeoutId);

      if (forceRefresh) {
        localStorage.setItem(lastRefreshKey, Date.now().toString());
      }

      const timestamp = new Date().toLocaleTimeString('vi-VN');

      if (isRedisDown && !forceRefresh) {
        if (isDBDown) {
          reject(new Error('Database connection timeout'));
          return;
        }
        resolve({ source: 'db', data: getMockStats(zoneId), timestamp });
      } else {
        resolve({ source: 'cache', data: getMockStats(zoneId), timestamp });
      }
    }, forceRefresh ? 3000 : 800); // Force refresh takes longer to simulate aggregation
  });
};

const getMockStats = (zoneId: string | 'all'): KPIData[] => {
  const multiplier = zoneId === 'all' ? 1 : 0.25;
  return [
    { 
      id: 'revenue',
      title: 'Tổng doanh thu', 
      value: (12500 * multiplier).toLocaleString(), 
      unit: 'Tỷ VNĐ',
      change: '+15.2%', 
      trend: 'up', 
      icon: DollarSign, 
      color: 'bg-blue-600' 
    },
    { 
      id: 'occupancy',
      title: 'Tỷ lệ lấp đầy TB', 
      value: (82 + (zoneId === 'all' ? 0 : 5)), 
      unit: '%',
      change: '+2.4%', 
      trend: 'up', 
      icon: PieChartIcon, 
      color: 'bg-indigo-500' 
    },
    { 
      id: 'new_enterprises',
      title: 'Số lượng DN mới', 
      value: Math.floor(450 * multiplier), 
      change: '+42', 
      trend: 'up', 
      icon: Users, 
      color: 'bg-emerald-500' 
    },
    { 
      id: 'safety_index',
      title: 'Chỉ số an toàn', 
      value: 94.5, 
      unit: '/100',
      change: '-0.5%', 
      trend: 'down', 
      icon: ShieldCheck, 
      color: 'bg-amber-500' 
    },
  ];
};

// US 13.02: AI Forecast Separation (Microservice independent)
const fetchAIForecast = async (userId: string, tenantId: string): Promise<AIForecastData[]> => {
  return new Promise((resolve, reject) => {
    // Simulate 10s timeout requirement
    const shouldTimeout = Math.random() < 0.1; // 10% chance to simulate timeout
    const shouldFail = Math.random() < 0.1; // 10% chance of error
    
    const timeoutId = setTimeout(() => {
      if (shouldTimeout) {
        reject(new Error('AI Service Timeout (10s)'));
      }
    }, 10000);

    setTimeout(() => {
      if (!shouldTimeout) {
        clearTimeout(timeoutId);
        if (shouldFail) {
          reject(new Error('AI Engine Internal Error'));
        } else {
          resolve([
            { month: '01/2026', actual: 81.2, forecast: 81.2 },
            { month: '02/2026', actual: 82.5, forecast: 82.5 },
            { month: '03/2026', actual: 83.1, forecast: 83.1 },
            { month: '04/2026', forecast: 84.5 },
            { month: '05/2026', forecast: 86.2 },
            { month: '06/2026', forecast: 88.0 },
          ]);
        }
      }
    }, 1500);
  });
};

const fetchDrillDownData = async (type: string, page: number, pageSize: number, zoneId: string) => {
  return new Promise<{ items: DrillDownItem[], total: number }>((resolve) => {
    setTimeout(() => {
      let items: DrillDownItem[] = [];
      let total = 0;

      if (type.includes('lấp đầy') || type === 'occupancy') {
        // Show empty plots for occupancy drill-down
        const emptyPlots = MOCK_LAND_PLOTS.filter(p => p.status === 'ready' || p.status === 'clearance' || p.status === 'negotiating');
        items = emptyPlots.map(p => ({
          id: p.id,
          name: `Lô đất ${p.code}`,
          code: p.code,
          area: `${p.area_ha} ha`,
          status: p.status === 'clearance' ? 'Đang vướng GPMB' : 'Sẵn sàng cho thuê',
          coordinates: p.boundary,
          zoneId: p.zoneId
        }));
        total = items.length;
      } else {
        const allItems = MOCK_ENTERPRISES.map(e => ({
          id: e.id,
          name: e.name,
          taxCode: e.taxCode,
          area: e.industrialZoneName,
          date: e.createdAt
        }));
        const virtualItems = Array.from({ length: 5000 }, (_, i) => ({
          ...allItems[i % allItems.length],
          id: `dn-${i}`,
          name: `${allItems[i % allItems.length].name} (Chi nhánh ${i + 1})`
        }));
        total = 5000;
        const start = page * pageSize;
        const end = start + pageSize;
        items = virtualItems.slice(start, end);
      }

      resolve({ items, total });
    }, 1000);
  });
};

const fetchEnterpriseRanking = async (zoneId: string, userId: string): Promise<EnterpriseRanking[]> => {
  return new Promise((resolve, reject) => {
    const shouldTimeout = Math.random() < 0.05;
    setTimeout(() => {
      if (shouldTimeout) {
        reject(new Error('Data Mart Timeout (10s)'));
        return;
      }
      const data: EnterpriseRanking[] = [
        { id: '1', name: 'Samsung Electronics HCMC', zone: 'KCN Sài Gòn - Hiệp Phước', revenue: 45.2, growth: 12.5 },
        { id: '2', name: 'Intel Products Vietnam', zone: 'Khu Công nghệ cao TP.HCM', revenue: 38.7, growth: 8.2 },
        { id: '3', name: 'Nidec Vietnam Corporation', zone: 'KCN Tân Thuận', revenue: 22.5, growth: -2.1 },
        { id: '4', name: 'FPT Software', zone: 'Khu Công nghệ cao TP.HCM', revenue: 18.9, growth: 15.4 },
        { id: '5', name: 'Jabil Vietnam', zone: 'KCN Sài Gòn - Hiệp Phước', revenue: 15.6, growth: 5.7 },
        { id: '6', name: 'First Solar Vietnam', zone: 'KCN Đông Nam', revenue: 12.3, growth: 10.1 },
        { id: '7', name: 'Schneider Electric', zone: 'KCN Sài Gòn - Hiệp Phước', revenue: 9.8, growth: 4.2 },
        { id: '8', name: 'Datalogic Vietnam', zone: 'Khu Công nghệ cao TP.HCM', revenue: 7.5, growth: 3.8 },
      ];
      resolve(data.sort((a, b) => b.revenue - a.revenue));
    }, 1200);
  });
};

const fetchIoTStatus = async (zoneId: string): Promise<IoTStatus[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const now = new Date();
      const fiveMinsAgo = new Date(now.getTime() - 5 * 60000).toISOString();
      const fortyMinsAgo = new Date(now.getTime() - 40 * 60000).toISOString();

      resolve([
        { 
          id: 'environment', 
          title: 'Môi trường (AQI)', 
          value: '42', 
          unit: 'AQI', 
          status: 'safe', 
          updatedAt: fiveMinsAgo,
          warningCount: 5,
          epicId: 'environment'
        },
        { 
          id: 'fire_safety', 
          title: 'An toàn PCCC', 
          value: '98', 
          unit: '%', 
          status: 'warning', 
          updatedAt: fiveMinsAgo,
          warningCount: 2,
          epicId: 'safety'
        },
        { 
          id: 'infrastructure', 
          title: 'Hạ tầng kỹ thuật', 
          value: 'Ổn định', 
          unit: '', 
          status: 'stale', 
          updatedAt: fortyMinsAgo,
          warningCount: 0,
          epicId: 'infrastructure'
        },
      ]);
    }, 600);
  });
};

const fetchReports = async (
  userId: string, 
  tenantId: string, 
  enterpriseId?: string, 
  zoneId?: string, 
  page: number = 0,
  search: string = '',
  filters: { format?: string, category?: string, timeRange?: string } = {}
): Promise<{ items: Report[], total: number, overflow?: boolean }> => {
  return new Promise((resolve, reject) => {
    // US 13.06: Query Sanitization
    const maliciousPattern = /<script.*?>|javascript:|on\w+=/i;
    if (maliciousPattern.test(search)) {
      reject(new Error('Ký tự tìm kiếm không hợp lệ.'));
      return;
    }

    const shouldTimeout = Math.random() < 0.05;
    setTimeout(() => {
      if (shouldTimeout) {
        reject(new Error('Report API Timeout (10s)'));
        return;
      }

      // Generate more mock data to test pagination and overflow
      const baseReports: Report[] = [
        { id: 'rep-001', code: 'RP-FIN-2026-001', title: 'Báo cáo Tài chính Q1/2026', category: 'Tài chính', format: 'PDF', date: '2026-03-31', status: 'READY', downloadUrl: 'https://minio.smartipm.vn/reports/fin-q1-2026.pdf?token=exp_1h', sizeKb: 2450, zoneId: '1' },
        { id: 'rep-002', code: 'RP-ENV-2026-012', title: 'Tổng hợp Quan trắc Môi trường Tháng 3', category: 'Môi trường', format: 'EXCEL', date: '2026-04-01', status: 'READY', downloadUrl: 'https://minio.smartipm.vn/reports/env-mar-2026.xlsx?token=exp_1h', sizeKb: 1200, zoneId: '1' },
        { id: 'rep-003', code: 'RP-BI-DASH-001', title: 'Dashboard Hiệu suất Toàn khu', category: 'BI', format: 'DASHBOARD', date: '2026-04-05', status: 'READY', zoneId: 'all' },
        { id: 'rep-004', code: 'RP-ENT-2026-555', title: 'Báo cáo Tuân thủ Doanh nghiệp Samsung', category: 'Tuân thủ', format: 'PDF', date: '2026-03-15', status: 'ARCHIVED', downloadUrl: 'https://minio.smartipm.vn/reports/samsung-comp.pdf?token=exp_1h', sizeKb: 3500, enterpriseId: 'ent-001', zoneId: '1' },
        { id: 'rep-005', code: 'RP-INF-2026-002', title: 'Báo cáo Bảo trì Hạ tầng Kỹ thuật', category: 'Hạ tầng', format: 'PDF', date: '2026-04-02', status: 'READY', downloadUrl: 'https://minio.smartipm.vn/reports/infra-maint.pdf?token=exp_1h', sizeKb: 5600, zoneId: '2' },
        { 
          id: 'rep-006', 
          code: 'RP-BI-CONFIG-001', 
          title: 'Mẫu báo cáo Doanh thu Tùy chỉnh', 
          category: 'Kinh doanh', 
          format: 'DASHBOARD', 
          date: '2026-04-07', 
          status: 'READY', 
          zoneId: 'all',
          version: '1.0',
          sharedScope: 'SYSTEM',
          ownerId: 'user-001',
          config: {
            sourceId: 'revenue',
            fields: [
              { id: 'ent_name', name: 'Tên doanh nghiệp', type: 'string', table: 'enterprises', description: 'Tên đầy đủ của doanh nghiệp.' },
              { id: 'rev_amount', name: 'Doanh thu tháng', type: 'number', table: 'revenue_logs', description: 'Tổng doanh thu trong tháng báo cáo.' },
              { id: 'tax_paid', name: 'Thuế đã nộp', type: 'number', table: 'revenue_logs', description: 'Số tiền thuế đã nộp vào ngân sách.' }
            ]
          }
        },
      ];

      // Simulate a large dataset if search is very generic
      let allReports = [...baseReports];
      if (search.toLowerCase() === 'báo cáo') {
        for (let i = 0; i < 1000; i++) {
          allReports.push({
            ...baseReports[i % baseReports.length],
            id: `rep-gen-${i}`,
            title: `Báo cáo tự động số ${i}`,
            code: `RP-GEN-${2026}-${i.toString().padStart(3, '0')}`
          });
        }
      }

      // US 13.05: Catalog RBAC & Tenant Guard
      let filtered = allReports;

      // US 13.09: Propagation RBAC Guard - Filter by Shared Scope
      filtered = filtered.filter(r => {
        if (!r.sharedScope || r.sharedScope === 'SYSTEM') return true;
        if (r.sharedScope === 'ZONE') return r.zoneId === zoneId || r.zoneId === 'all';
        if (r.sharedScope === 'PRIVATE') return r.ownerId === userId;
        return true;
      });

      if (enterpriseId) {
        filtered = allReports.filter(r => r.enterpriseId === enterpriseId);
      } else if (zoneId && zoneId !== 'all') {
        filtered = allReports.filter(r => r.zoneId === zoneId || r.zoneId === 'all');
      }

      // US 13.06: Full-text Search (Simulated Fuzzy Match)
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(r => 
          r.title.toLowerCase().includes(s) || 
          r.code.toLowerCase().includes(s) ||
          r.category.toLowerCase().includes(s)
        );
      }

      // US 13.06: Multi-dimensional Filters (AND logic)
      if (filters.format) {
        filtered = filtered.filter(r => r.format === filters.format);
      }
      if (filters.category) {
        filtered = filtered.filter(r => r.category === filters.category);
      }
      if (filters.timeRange) {
        // Simple mock time range filter
        if (filters.timeRange === 'Q1/2026') {
          filtered = filtered.filter(r => r.date.startsWith('2026-01') || r.date.startsWith('2026-02') || r.date.startsWith('2026-03'));
        }
      }

      // US 13.06: Handling Overflow (> 10,000 simulated as > 500 for demo)
      const isOverflow = filtered.length > 500;
      if (isOverflow) {
        filtered = filtered.slice(0, 500);
      }

      const total = filtered.length;
      const start = page * 20;
      const end = start + 20;
      resolve({ items: filtered.slice(start, end), total, overflow: isOverflow });
    }, 400); // US 13.06: Performance < 500ms
  });
};

const refreshDownloadLink = async (reportId: string): Promise<string> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(`https://minio.smartipm.vn/reports/refreshed-${reportId}.pdf?token=new_exp_1h`);
    }, 800);
  });
};

const checkFileIntegrity = async (url: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulate 5% chance of orphan data
      const exists = Math.random() > 0.05;
      resolve(exists);
    }, 500);
  });
};

// --- Components ---

interface DashboardBIProps {
  onViewOnMap?: (target: IndustrialZone | LandPlot) => void;
  onNavigate?: (tab: ActiveTab) => void;
}

export const DashboardBI: React.FC<DashboardBIProps> = ({ onViewOnMap, onNavigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<KPIData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dataSource, setDataSource] = useState<'cache' | 'db' | null>(null);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string>(new Date().toLocaleTimeString('vi-VN'));
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [lastClickTime, setLastClickTime] = useState(0);
  
  // US 13.05: Report Library State
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'reports' | 'builder'>('overview');
  const [reports, setReports] = useState<Report[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [reportsError, setReportsError] = useState<string | null>(null);
  const [reportsPage, setReportsPage] = useState(0);
  const [reportsTotal, setReportsTotal] = useState(0);
  const [reportSearch, setReportSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [reportFilters, setReportFilters] = useState<{ format?: string, category?: string, timeRange?: string }>({});
  const [showFilters, setShowFilters] = useState(false);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [backgroundJobs, setBackgroundJobs] = useState<BackgroundJob[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // US 13.06: Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(reportSearch);
    }, 300);
    return () => clearTimeout(timer);
  }, [reportSearch]);

  const isFilterActive = useMemo(() => {
    return !!(reportFilters.format || reportFilters.category || reportFilters.timeRange);
  }, [reportFilters]);
  // Chart Data
  const [aiForecast, setAiForecast] = useState<AIForecastData[]>([]);
  const [aiLoading, setAiLoading] = useState(true);
  const [aiError, setAiError] = useState<string | null>(null);

  // Ranking & IoT state
  const [ranking, setRanking] = useState<EnterpriseRanking[]>([]);
  const [rankingLoading, setRankingLoading] = useState(true);
  const [rankingError, setRankingError] = useState<string | null>(null);
  const [iotStatuses, setIotStatuses] = useState<IoTStatus[]>([]);
  const [iotLoading, setIotLoading] = useState(true);
  const [drillDownType, setDrillDownType] = useState<string | null>(null);
  const [drillDownItems, setDrillDownItems] = useState<DrillDownItem[]>([]);
  const [drillDownLoading, setDrillDownLoading] = useState(false);
  const [drillDownPage, setDrillDownPage] = useState(0);
  const [drillDownTotal, setDrillDownTotal] = useState(0);

  const isEnterprise = user?.role === 'Doanh nghiệp thứ cấp';
  const availableZones = useMemo(() => {
    if (!user) return [];
    if (user.role === 'Super Admin') return MOCK_ZONES;
    if (user.managedKcnIds) {
      return MOCK_ZONES.filter(z => user.managedKcnIds?.includes(z.id));
    }
    return [];
  }, [user]);

  const loadStats = useCallback(async (zone: string, force = false) => {
    if (!user) return;
    
    if (force) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const result = await fetchDashboardStats(zone, user.id, 'tenant_001', force);
      setStats(result.data);
      setDataSource(result.source);
      setLastUpdatedTime(result.timestamp);
      
      if (force) {
        toast.success(`Dữ liệu đã được cập nhật mới nhất lúc ${result.timestamp}`, {
          icon: <RefreshCw className="text-emerald-500" size={16} />
        });
        // Start 5 min cooldown
        const cooldownEnd = Date.now() + 300000;
        localStorage.setItem(`cooldown_${user.id}`, cooldownEnd.toString());
        startCooldownTimer(300);
      }
    } catch (error: any) {
      if (force) {
        // US 13.04: Stale-while-revalidate
        toast.error(`Hệ thống phân tích đang bận. Đang hiển thị dữ liệu sao lưu lúc ${lastUpdatedTime}. Vui lòng làm mới lại sau.`, {
          duration: 5000,
          icon: <AlertTriangle className="text-orange-500" />
        });
        // Remove cooldown on failure so user can retry
        localStorage.removeItem(`cooldown_${user.id}`);
        setCooldownRemaining(0);
      } else {
        const fallbackStats: KPIData[] = getMockStats(zone).map(s => ({ ...s, value: '---', unit: undefined }));
        setStats(fallbackStats);
        setDataSource(null);
        toast.error('Lỗi kết nối Data Mart', { icon: <AlertTriangle className="text-orange-500" /> });
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [user, lastUpdatedTime]);

  const startCooldownTimer = (seconds: number) => {
    setCooldownRemaining(seconds);
    const interval = setInterval(() => {
      setCooldownRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    // Check existing cooldown on mount
    if (user) {
      const savedCooldown = localStorage.getItem(`cooldown_${user.id}`);
      if (savedCooldown) {
        const remaining = Math.ceil((parseInt(savedCooldown) - Date.now()) / 1000);
        if (remaining > 0) {
          startCooldownTimer(remaining);
        } else {
          localStorage.removeItem(`cooldown_${user.id}`);
        }
      }
    }
  }, [user]);

  const loadAIForecast = useCallback(async () => {
    if (!user) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const data = await fetchAIForecast(user.id, 'tenant_001');
      setAiForecast(data);
    } catch (error: any) {
      setAiError(error.message);
      toast.error(`AI Forecast: ${error.message}`);
    } finally {
      setAiLoading(false);
    }
  }, [user]);

  const loadRanking = useCallback(async () => {
    if (!user) return;
    setRankingLoading(true);
    setRankingError(null);
    try {
      const data = await fetchEnterpriseRanking(selectedZone, user.id);
      setRanking(data);
    } catch (error: any) {
      setRankingError(error.message);
    } finally {
      setRankingLoading(false);
    }
  }, [user, selectedZone]);

  const loadIoTStatus = useCallback(async () => {
    if (!user) return;
    setIotLoading(true);
    try {
      const data = await fetchIoTStatus(selectedZone);
      setIotStatuses(data);
    } catch (error) {
      toast.error('Lỗi tải dữ liệu IoT');
    } finally {
      setIotLoading(false);
    }
  }, [user, selectedZone]);

  const loadReports = useCallback(async (page: number = 0) => {
    if (!user) return;
    setReportsLoading(true);
    setReportsError(null);
    try {
      // Simulate RBAC params
      const enterpriseId = user.role === 'Doanh nghiệp thứ cấp' ? 'ent-001' : undefined;
      const zoneId = selectedZone;
      
      const result = await fetchReports(
        user.id, 
        'tenant_001', 
        enterpriseId, 
        zoneId, 
        page, 
        debouncedSearch, 
        reportFilters
      );
      
      if (result.overflow) {
        toast.warning("Tìm thấy quá nhiều kết quả (>10.000). Hệ thống chỉ hiển thị 500 kết quả phù hợp nhất. Vui lòng kết hợp thêm Bộ lọc để tìm chính xác hơn.", {
          duration: 6000
        });
      }

      setReports(prev => page === 0 ? result.items : [...prev, ...result.items]);
      setReportsTotal(result.total);
      setReportsPage(page);
    } catch (error: any) {
      setReportsError(error.message);
      if (error.message === 'Ký tự tìm kiếm không hợp lệ.') {
        toast.error("Ký tự tìm kiếm không hợp lệ.", { id: 'search-error' });
      } else {
        toast.error(error.message);
      }
    } finally {
      setReportsLoading(false);
    }
  }, [user, selectedZone, debouncedSearch, reportFilters]);

  useEffect(() => {
    if (!isEnterprise) {
      if (activeSubTab === 'overview') {
        loadStats(selectedZone);
        loadAIForecast();
        loadRanking();
        loadIoTStatus();
      } else {
        loadReports(0);
      }
    } else {
      // Enterprise only sees reports
      setActiveSubTab('reports');
      loadReports(0);
    }
  }, [selectedZone, isEnterprise, activeSubTab, loadStats, loadAIForecast, loadRanking, loadIoTStatus, loadReports]);

  const handleCardClick = (card: KPIData) => {
    if (onNavigate) {
      switch (card.id) {
        case 'revenue':
          onNavigate('bi');
          return;
        case 'occupancy':
          onNavigate('industrial_zones');
          return;
        case 'new_enterprises':
          onNavigate('enterprises');
          return;
        case 'safety_index':
          onNavigate('safety');
          return;
      }
    }

    const now = Date.now();
    if (now - lastClickTime < 2000) return;
    setLastClickTime(now);
    
    setDrillDownType(card.title);
    setDrillDownItems([]);
    setDrillDownPage(0);
    loadDrillDown(card.title, 0);
  };

  const loadDrillDown = async (type: string, page: number) => {
    setDrillDownLoading(true);
    try {
      const result = await fetchDrillDownData(type, page, 50, selectedZone);
      setDrillDownItems(prev => page === 0 ? result.items : [...prev, ...result.items]);
      setDrillDownTotal(result.total);
    } catch (error) {
      toast.error('Không thể tải dữ liệu chi tiết');
    } finally {
      setDrillDownLoading(false);
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight + 100 && !drillDownLoading && drillDownItems.length < drillDownTotal) {
      const nextPage = drillDownPage + 1;
      setDrillDownPage(nextPage);
      loadDrillDown(drillDownType!, nextPage);
    }
  };

  // US 13.10: Asynchronous Background Export
  const handleExport = () => {
    if (!user?.role?.includes('Admin') && !user?.role?.includes('Lãnh đạo')) {
      toast.error('403 Forbidden: Bạn không có quyền xuất dữ liệu (allow_export = false)');
      return;
    }

    // US 13.10: Anti-Spam Guard (Max 2 pending jobs)
    const activeJobs = backgroundJobs.filter(j => j.status === 'PENDING' || j.status === 'PROCESSING');
    if (activeJobs.length >= 2) {
      toast.error('HTTP 429: Bạn đang có 2 tiến trình xuất báo cáo đang xử lý ngầm. Vui lòng chờ hoàn tất.', {
        duration: 5000,
        icon: <ShieldAlert className="text-red-500" />
      });
      return;
    }

    const jobId = `job-${Math.random().toString(36).substr(2, 9)}`;
    const newJob: BackgroundJob = {
      id: jobId,
      title: `Xuất dữ liệu ${drillDownType || 'Báo cáo'}`,
      status: 'PENDING',
      progress: 0,
      createdAt: new Date().toISOString(),
      retryCount: 0
    };

    setBackgroundJobs(prev => [newJob, ...prev]);
    toast.success("Yêu cầu đang được xử lý ngầm. Hệ thống sẽ thông báo khi file sẵn sàng.", {
      duration: 4000
    });

    // Simulate Background Worker Process
    processBackgroundJob(jobId);
  };

  const processBackgroundJob = async (jobId: string) => {
    const simulateStep = async (id: string, progress: number, status: BackgroundJob['status'], error?: string) => {
      setBackgroundJobs(prev => prev.map(j => 
        j.id === id ? { ...j, progress, status, error: error || j.error } : j
      ));
    };

    // Step 1: Dequeue & Start Processing
    await new Promise(r => setTimeout(r, 1500));
    await simulateStep(jobId, 10, 'PROCESSING');

    // Step 2: Data Mart Fetching (Simulate potential failure)
    await new Promise(r => setTimeout(r, 2000));
    const isLargeData = Math.random() < 0.2; // 20% chance of "heavy" data
    
    if (isLargeData) {
      // Simulate failure and retry policy
      for (let i = 1; i <= 3; i++) {
        await simulateStep(jobId, 30, 'PROCESSING', `Đang thử lại lần ${i}/3 do Data Mart Timeout...`);
        await new Promise(r => setTimeout(r, 3000));
        
        if (Math.random() > 0.5) { // 50% chance to recover during retry
          break;
        }

        if (i === 3) {
          // Final Failure -> DLQ
          await simulateStep(jobId, 30, 'FAILED', 'Quá trình xuất Báo cáo bị lỗi do dữ liệu quá lớn. Vui lòng thu hẹp bộ lọc thời gian và thử lại.');
          toast.error(`Xuất báo cáo thất bại: Dữ liệu quá lớn`, { id: jobId });
          return;
        }
      }
    }

    await simulateStep(jobId, 60, 'PROCESSING');
    
    // Step 3: File Generation with Watermark & Pre-signed URL
    await new Promise(r => setTimeout(r, 2000));
    await simulateStep(jobId, 90, 'PROCESSING');
    
    await new Promise(r => setTimeout(r, 1000));
    const preSignedUrl = `https://minio.smartipm.vn/exports/${jobId}.xlsx?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=1800`; // 30 mins expiry
    
    await simulateStep(jobId, 100, 'COMPLETED');
    setBackgroundJobs(prev => prev.map(j => j.id === jobId ? { ...j, downloadUrl: preSignedUrl } : j));
    
    toast.success(`Báo cáo "${drillDownType || 'Tổng hợp'}" đã sẵn sàng!`, {
      id: jobId,
      description: "Nhấp vào chuông thông báo để tải xuống.",
      icon: <CheckCircle2 className="text-emerald-500" />
    });
  };

  // US 13.02: Spatial Positioning
  const handleLocateOnMap = (item: DrillDownItem) => {
    if (!item.coordinates || item.coordinates.length === 0) {
      toast.error('Dữ liệu không gian của lô đất này chưa được cập nhật. Vui lòng kiểm tra lại hồ sơ pháp lý.', {
        duration: 5000
      });
      return;
    }

    if (onViewOnMap) {
      const plot: LandPlot = {
        id: item.id,
        zoneId: item.zoneId || '1',
        code: item.code || '',
        area_ha: parseFloat(item.area),
        status: 'ready',
        usage_type: 'Chưa xác định',
        boundary: item.coordinates
      };
      onViewOnMap(plot);
    }
  };

  const handleIoTClick = (status: IoTStatus) => {
    if (!user) return;

    // US 13.02: Deep-link Security Validation
    toast.loading(`Đang xác thực quyền truy cập phân hệ ${status.title}...`, { id: 'auth-check' });

    setTimeout(() => {
      // Simulate independent token validation at destination
      const hasPermissionAtDestination = user.role === 'Super Admin' || user.role === 'Lãnh đạo';
      
      if (!hasPermissionAtDestination) {
        toast.error(`403 Forbidden: Bạn không có quyền truy cập chức năng này tại phân hệ ${status.title}`, { id: 'auth-check' });
        return;
      }

      toast.success(`Xác thực thành công. Đang chuyển hướng...`, { id: 'auth-check' });
      
      if (onNavigate) {
        onNavigate(status.epicId as ActiveTab);
      }
    }, 1500);
  };

  const handleDownload = async (report: Report) => {
    if (report.format === 'DASHBOARD') {
      toast.info('Đang chuyển hướng tới Dashboard chi tiết...');
      return;
    }

    if (!report.downloadUrl) return;

    // US 13.05: Khám xét Toàn vẹn Tệp
    toast.loading(`Đang kiểm tra tệp tin ${report.code}...`, { id: 'download' });
    
    try {
      // Simulate HTTP HEAD request
      const exists = await checkFileIntegrity(report.downloadUrl);
      
      if (!exists) {
        // US 13.05: Rào chắn Dữ liệu Mồ côi
        toast.error("Tệp tin vật lý không tồn tại hoặc đã bị gỡ bỏ khỏi máy chủ lưu trữ (Orphan Data). Vui lòng liên hệ Quản trị viên.", { id: 'download' });
        // US 13.05: Tự động gắn cờ (Flag) cho IT
        console.error(`[IT Alert - Orphan Data] Report ID: ${report.id}, Code: ${report.code}, Path: ${report.downloadUrl}`);
        return;
      }

      // US 13.05: Giao thức Tải tệp & Tự động gia hạn Link ngầm
      // Simulate a scenario where the link is expired (MinIO returns 403)
      const simulate403 = Math.random() < 0.2; 
      
      let finalUrl = report.downloadUrl;
      if (simulate403) {
        // Catch 403 in background
        console.warn(`[MinIO] 403 Access Denied for ${report.id}. Triggering background refresh...`);
        toast.loading("Đường dẫn hết hạn. Đang tự động gia hạn link tải...", { id: 'download' });
        
        // Call API /refresh-download-link
        finalUrl = await refreshDownloadLink(report.id);
        console.log(`[MinIO] Link refreshed successfully: ${finalUrl}`);
      }

      toast.success(`Bắt đầu tải xuống: ${report.title}`, { id: 'download' });
      
      // US 13.06: Immutable Audit Trail & Background Worker Logging
      // In real app, this would be a POST to /api/audit-logs
      const auditLog = {
        userId: user.id,
        userName: user.name,
        timestamp: new Date().toISOString(),
        fileName: `${report.code}.${report.format.toLowerCase()}`,
        reportId: report.id,
        ip: '192.168.1.105', // Simulated IP
        action: 'DOWNLOAD_REPORT'
      };
      console.log('%c[Audit Log - Immutable]%c Ghi vết trích xuất dữ liệu:', 'background: #1e293b; color: #f8fafc; padding: 2px 4px; border-radius: 4px;', '', auditLog);
      
      // Simulate seamless download experience
      const link = document.createElement('a');
      link.href = '#'; // In real app: finalUrl
      link.setAttribute('download', `${report.code}.${report.format.toLowerCase()}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast.error("Lỗi hệ thống khi xử lý tệp tin. Vui lòng thử lại.", { id: 'download' });
    }
  };

  useEffect(() => {
    // US 13.05: Chặn Vượt Rào URL & Giới hạn Doanh nghiệp
    // Simulate checking if a user is trying to access a restricted report via URL params
    const urlParams = new URLSearchParams(window.location.search);
    const reportIdParam = urlParams.get('reportId');
    
    if (reportIdParam && user) {
      const isRestricted = reportIdParam === 'rep-strategic-001' && user.role === 'Doanh nghiệp thứ cấp';
      if (isRestricted) {
        toast.error("HTTP 403: Bạn không có quyền truy cập vào báo cáo cấp chiến lược này.", { duration: 10000 });
        setActiveSubTab('reports');
        // In a real app, we would show an Empty State or redirect
      }
    }
  }, [user]);

  if (isEnterprise) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-6">
          <AlertCircle size={48} />
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-2 font-serif italic tracking-tighter">403 Forbidden</h2>
        <p className="text-slate-500 text-lg font-medium text-center max-w-md">
          Tài khoản doanh nghiệp không được phép truy cập phân hệ Báo cáo & BI.
        </p>
      </div>
    );
  }

  const formatCooldown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-full font-sans relative">
      {/* US 13.04: Global Refresh Progress Bar */}
      <AnimatePresence>
        {isRefreshing && (
          <motion.div 
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-0 left-0 right-0 h-1.5 bg-blue-600 z-[1000] origin-left"
          />
        )}
      </AnimatePresence>

      {/* Header & Global Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-black text-slate-900 tracking-tight font-verdana not-italic">Báo cáo & Business Intelligence</h1>
          <p className="text-slate-500 text-sm font-medium mt-1 flex items-center gap-2">
            <Database size={14} />
            Dữ liệu thời gian thực • {dataSource === 'cache' ? 'Redis Cache' : 'Data Mart'} • Cập nhật lúc {lastUpdatedTime}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* US 13.10: Notification Bell for Background Jobs */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(
                "p-3 rounded-2xl transition-all relative group",
                showNotifications ? "bg-blue-600 text-white" : "bg-white text-slate-400 hover:text-blue-600 border border-slate-200 shadow-sm"
              )}
            >
              <Bell size={20} />
              {backgroundJobs.filter(j => j.status !== 'COMPLETED' && j.status !== 'FAILED').length > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full animate-pulse" />
              )}
              {backgroundJobs.some(j => j.status === 'COMPLETED' && !j.error) && backgroundJobs.filter(j => j.status === 'COMPLETED').length > 0 && (
                 <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-slate-50">
                  {backgroundJobs.filter(j => j.status === 'COMPLETED').length}
                 </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-3 w-80 bg-white rounded-[32px] border border-slate-200 shadow-2xl z-[100] overflow-hidden"
                >
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-900">Tiến trình xuất báo cáo</h3>
                    <button 
                      onClick={() => setBackgroundJobs([])}
                      className="text-[10px] font-bold text-slate-400 hover:text-red-500 transition-colors"
                    >
                      Xóa tất cả
                    </button>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto p-2 space-y-2">
                    {backgroundJobs.length === 0 ? (
                      <div className="py-8 text-center">
                        <Clock className="mx-auto text-slate-200 mb-2" size={32} />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Không có tác vụ nào</p>
                      </div>
                    ) : (
                      backgroundJobs.map(job => (
                        <div key={job.id} className="p-3 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-slate-900 truncate">{job.title}</p>
                              <p className="text-[9px] text-slate-400 font-medium">{new Date(job.createdAt).toLocaleTimeString()}</p>
                            </div>
                            <div className={cn(
                              "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter",
                              job.status === 'COMPLETED' ? "bg-emerald-50 text-emerald-600" :
                              job.status === 'FAILED' ? "bg-red-50 text-red-600" :
                              "bg-blue-50 text-blue-600"
                            )}>
                              {job.status}
                            </div>
                          </div>

                          {job.status === 'PROCESSING' || job.status === 'PENDING' ? (
                            <div className="space-y-1.5">
                              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${job.progress}%` }}
                                  className="h-full bg-blue-600"
                                />
                              </div>
                              <p className="text-[9px] font-bold text-blue-600 animate-pulse">
                                {job.error || `Đang xử lý... ${job.progress}%`}
                              </p>
                            </div>
                          ) : job.status === 'COMPLETED' ? (
                            <div className="flex items-center justify-between">
                              <p className="text-[9px] font-bold text-emerald-600">Sẵn sàng tải xuống (Hết hạn sau 30p)</p>
                              <a 
                                href={job.downloadUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="p-1.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-all"
                              >
                                <Download size={12} />
                              </a>
                            </div>
                          ) : (
                            <div className="space-y-1">
                              <p className="text-[9px] font-bold text-red-600 leading-tight">{job.error}</p>
                              <button 
                                onClick={() => processBackgroundJob(job.id)}
                                className="text-[9px] font-black text-slate-900 underline uppercase tracking-widest"
                              >
                                Thử lại ngay
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* US 13.05: Tab Switcher */}
          {!isEnterprise && (
            <div className="flex bg-slate-200/50 p-1 rounded-2xl mr-4">
              <button 
                onClick={() => setActiveSubTab('overview')}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  activeSubTab === 'overview' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Tổng quan
              </button>
              <button 
                onClick={() => setActiveSubTab('reports')}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  activeSubTab === 'reports' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Thư viện báo cáo
              </button>
              <button 
                onClick={() => setActiveSubTab('builder')}
                className={cn(
                  "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                  activeSubTab === 'builder' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                Thiết lập báo cáo
              </button>
            </div>
          )}

          <div className="relative group">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
              <Filter size={18} />
            </div>
            <select 
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value)}
              className="pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all appearance-none cursor-pointer shadow-sm"
            >
              {user?.role === 'Super Admin' && <option value="all">Toàn tỉnh (Tất cả KCN)</option>}
              {availableZones.map(zone => (
                <option key={zone.id} value={zone.id}>{zone.ten_kcn}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
              <ChevronRight size={16} className="rotate-90" />
            </div>
          </div>

          {/* US 13.04: Force Refresh Button with Cooldown */}
          <div className="relative group/refresh">
            <button 
              onClick={() => {
                if (activeSubTab === 'overview') loadStats(selectedZone, true);
                else loadReports(0);
              }}
              disabled={loading || isRefreshing || cooldownRemaining > 0 || reportsLoading}
              className={cn(
                "p-2.5 bg-white border border-slate-200 rounded-2xl transition-all shadow-sm flex items-center gap-2",
                (loading || isRefreshing || cooldownRemaining > 0 || reportsLoading) 
                  ? "opacity-50 cursor-not-allowed bg-slate-50" 
                  : "text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-200"
              )}
            >
              <RefreshCw size={20} className={(isRefreshing || reportsLoading) ? "animate-spin" : ""} />
              {cooldownRemaining > 0 && activeSubTab === 'overview' && (
                <span className="text-xs font-black text-blue-600">{formatCooldown(cooldownRemaining)}</span>
              )}
            </button>
            
            {cooldownRemaining > 0 && activeSubTab === 'overview' && (
              <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover/refresh:opacity-100 transition-opacity pointer-events-none z-50">
                <div className="bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-xl">
                  Hệ thống vừa cập nhật dữ liệu. Vui lòng thử lại sau {formatCooldown(cooldownRemaining)} phút nữa.
                </div>
                <div className="w-2 h-2 bg-slate-900 rotate-45 absolute -bottom-1 right-4" />
              </div>
            )}
          </div>
        </div>
      </div>

      {activeSubTab === 'overview' && (
        <>
          {/* KPI Cards Grid */}
          <div className={cn(
            "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity duration-500",
            isRefreshing ? "opacity-60" : "opacity-100"
          )}>
            {stats.map((card) => (
              <motion.div 
                key={card.id}
                whileHover={{ y: -4, scale: 1.02 }}
                onClick={() => handleCardClick(card)}
                className="bg-white p-7 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer relative group overflow-hidden"
              >
                <div className={cn(
                  "absolute top-6 right-6 flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-black tracking-tighter",
                  card.trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                )}>
                  {card.trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {card.change}
                </div>

                <div className="flex flex-col gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg",
                    card.color
                  )}>
                    <card.icon size={24} />
                  </div>
                  <div>
                    <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{card.title}</div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-black text-slate-900 tracking-tight">{card.value}</span>
                      {card.unit && <span className="text-sm font-bold text-slate-400">{card.unit}</span>}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* US 13.02: Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* ... Existing Charts ... */}
            {/* 1. Tỷ lệ lấp đầy (Bar Chart) */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <BarChart3 size={20} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Tỷ lệ lấp đầy theo KCN</h3>
                </div>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MOCK_ZONES.map(z => ({ name: z.ten_kcn, value: 70 + Math.random() * 25 }))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar 
                      dataKey="value" 
                      radius={[6, 6, 0, 0]} 
                      onClick={(data) => {
                        if (data && typeof data.value === 'number') {
                          handleCardClick({ 
                            id: 'occupancy', 
                            title: `Tỷ lệ lấp đầy: ${data.name}`, 
                            value: data.value, 
                            change: '', 
                            trend: 'up', 
                            icon: PieChartIcon, 
                            color: 'bg-indigo-500' 
                          });
                        }
                      }}
                    >
                      {MOCK_ZONES.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#6366f1' : '#818cf8'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Xu hướng doanh thu (Line Chart) */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <LineChartIcon size={20} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Xu hướng doanh thu (Năm)</h3>
                </div>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { name: 'T1', value: 400 }, { name: 'T2', value: 300 }, { name: 'T3', value: 600 },
                    { name: 'T4', value: 800 }, { name: 'T5', value: 500 }, { name: 'T6', value: 900 },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={4} dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 3. Cơ cấu ngành nghề (Pie Chart) */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                    <PieChartIcon size={20} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Cơ cấu ngành nghề</h3>
                </div>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Điện tử', value: 45 },
                        { name: 'Dệt may', value: 25 },
                        { name: 'Cơ khí', value: 20 },
                        { name: 'Khác', value: 10 },
                      ]}
                      cx="50%" cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {['#10b981', '#34d399', '#6ee7b7', '#a7f3d0'].map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 4. Dự báo tỷ lệ lấp đầy (AI Forecast) */}
            <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                    <BrainCircuit size={20} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Dự báo tỷ lệ lấp đầy (AI)</h3>
                </div>
                <div className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                  AI Engine v2.4
                </div>
              </div>

              {aiLoading ? (
                <div className="h-[300px] flex flex-col items-center justify-center gap-4 text-slate-400">
                  <Loader2 size={40} className="animate-spin text-purple-600" />
                  <p className="text-sm font-bold">AI đang phân tích dữ liệu lịch sử...</p>
                </div>
              ) : aiError ? (
                <div className="h-[300px] flex flex-col items-center justify-center gap-4 bg-red-50 rounded-3xl border border-red-100 text-red-600 p-8 text-center">
                  <AlertTriangle size={40} />
                  <div>
                    <p className="font-black uppercase tracking-tight">Dịch vụ AI không phản hồi</p>
                    <p className="text-xs font-medium mt-1 text-red-500">Hệ thống đang thử kết nối lại Microservice độc lập. Vui lòng kiểm tra lại sau.</p>
                  </div>
                  <button onClick={loadAIForecast} className="px-6 py-2 bg-white border border-red-200 rounded-xl text-xs font-bold hover:bg-red-100 transition-all">Thử lại</button>
                </div>
              ) : (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={aiForecast}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} domain={[70, 100]} />
                      <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                      <Legend />
                      <Line name="Thực tế" type="monotone" dataKey="actual" stroke="#6366f1" strokeWidth={4} dot={{ r: 6, fill: '#6366f1' }} />
                      <Line name="Dự báo AI" type="monotone" dataKey="forecast" stroke="#a855f7" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4, fill: '#a855f7' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* US 13.02: Enterprise Ranking & IoT Status */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            {/* ... Existing Ranking & IoT ... */}
            {/* Top Enterprises Ranking */}
            <div className="xl:col-span-2 bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <TrendingUp size={20} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Top Doanh nghiệp đóng góp ngân sách</h3>
                </div>
                <button className="text-xs font-bold text-blue-600 hover:underline">Xem tất cả</button>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[450px] custom-scrollbar">
                {rankingLoading ? (
                  <div className="p-8 space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4 animate-pulse">
                        <div className="w-12 h-12 bg-slate-100 rounded-2xl" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-slate-100 rounded w-1/3" />
                          <div className="h-3 bg-slate-50 rounded w-1/4" />
                        </div>
                        <div className="w-20 h-4 bg-slate-100 rounded" />
                      </div>
                    ))}
                    <p className="text-center text-slate-400 text-xs font-bold mt-4 italic">Đang tải dữ liệu xếp hạng từ Data Mart...</p>
                  </div>
                ) : rankingError ? (
                  <div className="p-12 flex flex-col items-center justify-center text-center gap-4">
                    <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
                      <AlertTriangle size={32} />
                    </div>
                    <div>
                      <p className="font-black text-slate-900 uppercase">Lỗi phản hồi Data Mart</p>
                      <p className="text-sm text-slate-500 mt-1">Hệ thống đang quá tải, không thể tải bảng xếp hạng.</p>
                    </div>
                    <button onClick={loadRanking} className="px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">Thử lại</button>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-white z-10">
                      <tr className="border-b border-slate-100">
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">KCN Trực thuộc</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Doanh thu (Tỷ VNĐ)</th>
                        <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Tăng trưởng</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ranking.map((item, idx) => (
                        <tr key={item.id} className="group hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0">
                          <td className="px-8 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-black">
                                {idx + 1}
                              </div>
                              <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-4">
                            <span className="text-sm text-slate-500 font-medium">{item.zone}</span>
                          </td>
                          <td className="px-8 py-4 text-right">
                            <span className="text-sm font-black text-slate-900">{item.revenue.toLocaleString()}</span>
                          </td>
                          <td className="px-8 py-4 text-right">
                            <div className={cn(
                              "inline-flex items-center gap-1 text-xs font-bold",
                              item.growth >= 0 ? "text-emerald-600" : "text-red-600"
                            )}>
                              {item.growth >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                              {Math.abs(item.growth)}%
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* IoT Compliance Status Cards */}
            <div className="space-y-6">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">Trạng thái Tuân thủ IoT</h3>
                <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-widest">
                  Snapshot Redis
                </div>
              </div>

              {iotLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-32 bg-white border border-slate-200 rounded-[32px] animate-pulse" />
                ))
              ) : (
                iotStatuses.map((status) => {
                  const updatedAt = new Date(status.updatedAt);
                  const now = new Date();
                  const diffMins = Math.floor((now.getTime() - updatedAt.getTime()) / 60000);
                  const isStale = diffMins > 30;
                  
                  return (
                    <motion.div
                      key={status.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => handleIoTClick(status)}
                      className={cn(
                        "p-6 rounded-[32px] border transition-all cursor-pointer relative overflow-hidden group",
                        isStale 
                          ? "bg-slate-100 border-slate-200 grayscale opacity-75" 
                          : status.status === 'safe' 
                            ? "bg-emerald-50 border-emerald-100 hover:border-emerald-300" 
                            : status.status === 'warning'
                              ? "bg-amber-50 border-amber-100 hover:border-amber-300"
                              : "bg-red-50 border-red-100 hover:border-red-300"
                      )}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className={cn(
                            "text-xs font-black uppercase tracking-widest mb-1",
                            isStale ? "text-slate-400" : "text-slate-500"
                          )}>{status.title}</h4>
                          <div className="flex items-baseline gap-1">
                            <span className={cn(
                              "text-2xl font-black tracking-tight",
                              isStale ? "text-slate-500" : "text-slate-900"
                            )}>{status.value}</span>
                            <span className="text-xs font-bold text-slate-400">{status.unit}</span>
                          </div>
                        </div>
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center",
                          isStale ? "bg-slate-200 text-slate-400" : "bg-white shadow-sm"
                        )}>
                          {status.id === 'environment' && <Activity size={20} className="text-emerald-600" />}
                          {status.id === 'fire_safety' && <ShieldAlert size={20} className="text-amber-600" />}
                          {status.id === 'infrastructure' && <Settings2 size={20} className="text-blue-600" />}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-2 h-2 rounded-full animate-pulse",
                            isStale ? "bg-slate-400" : status.status === 'safe' ? "bg-emerald-500" : "bg-amber-500"
                          )} />
                          <span className="text-[10px] font-bold text-slate-400">
                            {isStale ? 'Dữ liệu IoT chưa được cập nhật mới nhất' : `Cập nhật ${diffMins} phút trước`}
                          </span>
                        </div>
                        
                        {status.warningCount > 0 && !isStale && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-red-100 text-red-600 rounded-lg text-[10px] font-black">
                            <AlertTriangle size={12} />
                            {status.warningCount} Cảnh báo
                          </div>
                        )}
                      </div>

                      {/* Hover effect indicator */}
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight size={20} className="text-slate-400" />
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      {activeSubTab === 'reports' && (
        /* US 13.05: Report Library View */
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase">Thư viện báo cáo & Tài liệu</h2>
            
            <div className="flex items-center gap-3">
              {/* US 13.06: Full-text Search Engine */}
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder="Tìm kiếm báo cáo..."
                  className="w-full pl-12 pr-10 py-3 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                />
                {reportSearch && (
                  <button 
                    onClick={() => setReportSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* US 13.06: Multi-dimensional Filters */}
              <div className="relative">
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn(
                    "flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold transition-all border shadow-sm relative",
                    isFilterActive 
                      ? "bg-blue-50 border-blue-200 text-blue-600" 
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <Filter size={18} />
                  <span>Bộ lọc</span>
                  {isFilterActive && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-white rounded-full" />
                  )}
                </button>

                <AnimatePresence>
                  {showFilters && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-72 bg-white border border-slate-200 rounded-3xl shadow-2xl z-50 p-6 space-y-5"
                    >
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Định dạng</label>
                        <div className="flex flex-wrap gap-2">
                          {['PDF', 'EXCEL', 'DASHBOARD'].map(f => (
                            <button 
                              key={f}
                              onClick={() => setReportFilters(prev => ({ ...prev, format: prev.format === f ? undefined : f }))}
                              className={cn(
                                "px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                                reportFilters.format === f ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              )}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Danh mục</label>
                        <select 
                          value={reportFilters.category || ''}
                          onChange={(e) => setReportFilters(prev => ({ ...prev, category: e.target.value || undefined }))}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                        >
                          <option value="">Tất cả danh mục</option>
                          <option value="Tài chính">Tài chính</option>
                          <option value="Môi trường">Môi trường</option>
                          <option value="Hạ tầng">Hạ tầng</option>
                          <option value="Tuân thủ">Tuân thủ</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Thời gian</label>
                        <select 
                          value={reportFilters.timeRange || ''}
                          onChange={(e) => setReportFilters(prev => ({ ...prev, timeRange: e.target.value || undefined }))}
                          className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-500"
                        >
                          <option value="">Tất cả thời gian</option>
                          <option value="Q1/2026">Quý 1 / 2026</option>
                          <option value="Q4/2025">Quý 4 / 2025</option>
                        </select>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                        <button 
                          onClick={() => setReportFilters({})}
                          className="text-xs font-bold text-slate-400 hover:text-red-500 transition-colors"
                        >
                          Xóa tất cả
                        </button>
                        <button 
                          onClick={() => setShowFilters(false)}
                          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
                        >
                          Áp dụng
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* US 13.08: Report Builder Trigger */}
              <button 
                onClick={() => setActiveSubTab('builder')}
                className="flex items-center gap-2 px-5 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-lg shadow-slate-200"
              >
                <Plus size={18} />
                <span>Thiết lập báo cáo</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <div className="text-xs font-bold text-slate-400">
              Hiển thị {reports.length} / {reportsTotal} báo cáo
            </div>
            {isFilterActive && (
              <button 
                onClick={() => setReportFilters({})}
                className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
              >
                Đang bật bộ lọc • Xóa
              </button>
            )}
          </div>

          {reportsLoading && reports.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-64 bg-white border border-slate-200 rounded-[32px] animate-pulse" />
              ))}
            </div>
          ) : reportsError ? (
            <div className="p-12 flex flex-col items-center justify-center text-center gap-4 bg-white rounded-[40px] border border-slate-200">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
                <AlertTriangle size={32} />
              </div>
              <div>
                <p className="font-black text-slate-900 uppercase">Lỗi phản hồi danh sách</p>
                <p className="text-sm text-slate-500 mt-1">Không thể tải danh sách báo cáo lúc này. Vui lòng thử lại sau.</p>
              </div>
              <button onClick={() => loadReports(0)} className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black">Thử lại</button>
            </div>
          ) : reports.length === 0 ? (
            /* US 13.06: Empty State */
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-20 flex flex-col items-center justify-center text-center gap-6 bg-white rounded-[40px] border border-slate-200 border-dashed"
            >
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                <Search size={48} />
              </div>
              <div className="max-w-md">
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Không tìm thấy tài liệu phù hợp</h3>
                <p className="text-sm text-slate-500 mt-2">
                  Chúng tôi không tìm thấy báo cáo nào khớp với từ khóa <span className="font-bold text-slate-900">"{debouncedSearch}"</span> hoặc các điều kiện lọc hiện tại.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => { setReportSearch(''); setReportFilters({}); }}
                  className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black shadow-xl shadow-slate-200 hover:scale-105 transition-all"
                >
                  Xóa tất cả bộ lọc
                </button>
                <button 
                  onClick={() => loadReports(0)}
                  className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-black hover:bg-slate-50 transition-all"
                >
                  Thử lại
                </button>
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {reports.map((report) => (
                <motion.div
                  key={report.id}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all flex flex-col group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg",
                      report.format === 'PDF' ? "bg-red-500" : report.format === 'EXCEL' ? "bg-emerald-500" : "bg-blue-600"
                    )}>
                      {report.format === 'PDF' && <FileText size={24} />}
                      {report.format === 'EXCEL' && <Database size={24} />}
                      {report.format === 'DASHBOARD' && <BarChart3 size={24} />}
                    </div>
                    <div className={cn(
                      "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest",
                      report.status === 'READY' ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400"
                    )}>
                      {report.status}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{report.code}</div>
                    <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">{report.title}</h4>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px] font-bold">{report.category}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{report.date}</span>
                    </div>
                  </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="text-[10px] font-bold text-slate-400">
                    {report.sizeKb ? `${(report.sizeKb / 1024).toFixed(1)} MB` : report.format}
                  </div>
                  {report.version && (
                    <div className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[8px] font-black">
                      v{report.version}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {/* US 13.09: Edit Report Trigger */}
                  {user?.role !== 'Doanh nghiệp thứ cấp' && (
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => {
                          setEditingReport(report);
                          setActiveSubTab('builder');
                        }}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Chỉnh sửa cấu hình"
                      >
                        <Edit2 size={16} />
                      </button>
                      {report.version && (
                        <button 
                          onClick={() => toast.info(`Lịch sử phiên bản: v1.0 (Gốc), v${report.version} (Hiện tại)`)}
                          className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                          title="Lịch sử phiên bản"
                        >
                          <History size={16} />
                        </button>
                      )}
                    </div>
                  )}
                  <button 
                    onClick={() => handleDownload(report)}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-blue-600 transition-all text-[10px] font-black uppercase tracking-widest"
                  >
                    {report.format === 'DASHBOARD' ? 'Truy cập' : 'Tải xuống'}
                  </button>
                </div>
              </div>
                </motion.div>
              ))}
            </div>
          )}

          {reports.length < reportsTotal && !reportsLoading && (
            <div className="flex justify-center pt-8">
              <button 
                onClick={() => loadReports(reportsPage + 1)}
                className="px-8 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-black text-slate-600 hover:bg-slate-50 transition-all"
              >
                Tải thêm báo cáo
              </button>
            </div>
          )}
        </div>
      )}

      {activeSubTab === 'builder' && (
        <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden h-[800px]">
          <ReportBuilder 
            initialReport={editingReport} 
            onSaveSuccess={() => {
              setEditingReport(null);
              setActiveSubTab('reports');
              loadReports(0);
            }} 
          />
        </div>
      )}

      {/* Drill-down Slide-over */}

      <AnimatePresence>
        {drillDownType && (
          <div className="fixed inset-0 z-[100] flex justify-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrillDownType(null)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col"
            >
              {/* Slide-over Header */}
              <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Chi tiết: {drillDownType}</h2>
                  <p className="text-slate-500 text-sm font-medium">Danh sách bóc tách dữ liệu từ hệ thống</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all text-xs font-bold"
                  >
                    <Download size={16} />
                    Xuất Excel
                  </button>
                  <button 
                    onClick={() => setDrillDownType(null)}
                    className="p-3 hover:bg-slate-100 rounded-2xl transition-colors text-slate-400 hover:text-slate-900"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              {/* Slide-over Search & Info */}
              <div className="px-8 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="relative flex-1 max-w-xs">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input 
                    type="text" 
                    placeholder="Tìm kiếm trong danh sách..."
                    className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="text-xs font-black text-slate-400 uppercase tracking-widest">
                  Đang hiển thị {drillDownItems.length} / {drillDownTotal.toLocaleString()} {drillDownType.includes('lấp đầy') ? 'lô đất' : 'doanh nghiệp'}
                </div>
              </div>

              {/* Slide-over Content (Lazy Loaded List) */}
              <div 
                className="flex-1 overflow-y-auto p-8 space-y-4 custom-scrollbar"
                onScroll={handleScroll}
              >
                {drillDownItems.map((item, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (idx % 10) * 0.05 }}
                    key={item.id}
                    className="p-5 bg-white border border-slate-200 rounded-3xl hover:border-blue-200 hover:shadow-md transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                        <Building2 size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{item.name}</h4>
                        <div className="flex items-center gap-3 mt-1">
                          {item.taxCode && <span className="text-xs font-mono text-slate-400">MST: {item.taxCode}</span>}
                          {item.code && <span className="text-xs font-mono text-slate-400">Mã lô: {item.code}</span>}
                          <span className="w-1 h-1 rounded-full bg-slate-200" />
                          <span className="text-xs text-slate-500">{item.area}</span>
                          {item.status && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-slate-200" />
                              <span className="text-xs font-bold text-amber-600">{item.status}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {drillDownType.includes('lấp đầy') && (
                        <button 
                          onClick={() => handleLocateOnMap(item)}
                          className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all text-[10px] font-black uppercase tracking-tighter"
                        >
                          <MapPin size={14} />
                          Định vị GIS
                        </button>
                      )}
                      <button className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </motion.div>
                ))}

                {drillDownLoading && (
                  <div className="py-8 flex flex-col items-center justify-center gap-3 text-slate-400">
                    <Loader2 size={32} className="animate-spin text-blue-600" />
                    <p className="text-sm font-medium">Đang tải thêm dữ liệu...</p>
                  </div>
                )}

                {!drillDownLoading && drillDownItems.length >= drillDownTotal && (
                  <div className="py-8 text-center text-slate-400 text-sm font-medium">
                    Đã hiển thị toàn bộ danh sách
                  </div>
                )}
              </div>

              {/* Slide-over Footer */}
              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
                <button 
                  onClick={() => setDrillDownType(null)}
                  className="px-8 py-3 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
