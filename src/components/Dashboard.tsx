import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  Cell
} from 'recharts';
import { 
  DollarSign, 
  Users, 
  PieChart as PieChartIcon, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  ChevronRight,
  Bell,
  Activity,
  ShieldCheck,
  X,
  Search,
  Loader2,
  Building2,
  RefreshCw,
  Database
} from 'lucide-react';
import { MOCK_TICKETS, MOCK_ALERTS, INVESTMENT_DATA, G2B_STATUS_DATA, MOCK_ENTERPRISES, MOCK_ZONES } from '../data/mockData';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';
import { IndustrialZone, ActiveTab } from '../types';

// --- Types & Mock Data ---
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
  taxCode: string;
  area: string;
  date?: string;
}

const fetchDashboardStats = async (zoneId: string | 'all', forceRefresh = false) => {
  return new Promise<{ data: KPIData[], source: 'cache' | 'db' }>((resolve, reject) => {
    const isRedisDown = Math.random() < 0.05;
    const isDBDown = Math.random() < 0.02;
    
    setTimeout(() => {
      if (isRedisDown && !forceRefresh) {
        if (isDBDown) {
          reject(new Error('Database connection timeout'));
          return;
        }
        resolve({ source: 'db', data: getMockStats(zoneId) });
      } else {
        resolve({ source: 'cache', data: getMockStats(zoneId) });
      }
    }, 800);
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

const fetchDrillDownData = async (type: string, page: number, pageSize: number) => {
  return new Promise<{ items: DrillDownItem[], total: number }>((resolve) => {
    setTimeout(() => {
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
      const start = page * pageSize;
      const end = start + pageSize;
      resolve({ items: virtualItems.slice(start, end), total: 5000 });
    }, 1000);
  });
};

interface DashboardProps {
  zones?: IndustrialZone[];
  onNavigate?: (tab: ActiveTab) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ zones, onNavigate }) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<KPIData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<'cache' | 'db' | null>(null);
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [lastClickTime, setLastClickTime] = useState(0);
  
  const [drillDownType, setDrillDownType] = useState<string | null>(null);
  const [drillDownItems, setDrillDownItems] = useState<DrillDownItem[]>([]);
  const [drillDownLoading, setDrillDownLoading] = useState(false);
  const [drillDownPage, setDrillDownPage] = useState(0);
  const [drillDownTotal, setDrillDownTotal] = useState(0);

  const availableZones = useMemo(() => {
    if (!user) return [];
    if (user.role === 'Super Admin') return MOCK_ZONES;
    if (user.managedKcnIds) {
      return MOCK_ZONES.filter(z => user.managedKcnIds?.includes(z.id));
    }
    return [];
  }, [user]);

  const loadStats = useCallback(async (zone: string, force = false) => {
    setLoading(true);
    try {
      const result = await fetchDashboardStats(zone, force);
      setStats(result.data);
      setDataSource(result.source);
      if (result.source === 'db' && !force) {
        toast.warning('Đang gián đoạn kết nối hệ thống phân tích. Dữ liệu được tải trực tiếp từ Data Mart.');
      }
    } catch (error) {
      const fallbackStats: KPIData[] = getMockStats(zone).map(s => ({ ...s, value: '---', unit: undefined }));
      setStats(fallbackStats);
      setDataSource(null);
      toast.error('Đang gián đoạn kết nối hệ thống phân tích. Vui lòng thử lại sau ít phút.', {
        icon: <AlertTriangle className="text-orange-500" />,
        className: 'bg-orange-50 border-orange-200 text-orange-800'
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats(selectedZone);
  }, [selectedZone, loadStats]);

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
      const result = await fetchDrillDownData(type, page, 50);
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

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[26px] font-bold text-slate-900 font-verdana">Dashboard Điều hành</h1>
          <p className="text-slate-500 text-sm mt-1 flex items-center gap-2">
            <Database size={14} />
            Tổng quan tình hình hoạt động • {dataSource === 'cache' ? 'Redis Cache' : 'Data Mart'}
          </p>
        </div>
        <div className="flex gap-3">
          <select 
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none"
          >
            {user?.role === 'Super Admin' && <option value="all">Tất cả KCN</option>}
            {availableZones.map(z => <option key={z.id} value={z.id}>{z.ten_kcn}</option>)}
          </select>
          <button 
            onClick={() => loadStats(selectedZone, true)}
            className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6">
        {stats.map((card) => (
          <motion.div 
            key={card.id} 
            whileHover={{ y: -4 }}
            onClick={() => handleCardClick(card)}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4 cursor-pointer relative group overflow-hidden"
          >
            {/* Trend Indicator */}
            <div className={`absolute top-3 right-3 flex items-center gap-0.5 text-[10px] font-bold ${card.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
              {card.trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {card.change}
            </div>

            <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/10`}>
              <card.icon className="text-white" size={24} />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">{card.title}</div>
              <div className="flex items-baseline gap-1">
                <div className="text-2xl font-black text-slate-900 tracking-tight">{card.value}</div>
                {card.unit && <span className="text-xs font-bold text-slate-400">{card.unit}</span>}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-6">Thu hút vốn đầu tư (6 tháng gần nhất)</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={INVESTMENT_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-6">Tình hình xử lý kiến nghị (G2B)</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={G2B_STATUS_DATA} layout="vertical" barGap={8}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={80} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="processing" name="Đang xử lý" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20} />
                <Bar dataKey="completed" name="Đã hoàn thành" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Ticket G2B mới nhất</h3>
            <button 
              onClick={() => onNavigate?.('g2b')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Xem tất cả
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {MOCK_TICKETS.map((ticket) => (
              <div key={ticket.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 ${
                    ticket.status === 'Đang xử lý' ? 'bg-amber-500' : 
                    ticket.status === 'Mới' ? 'bg-red-500' : 
                    ticket.status === 'Hoàn thành' ? 'bg-emerald-500' : 'bg-slate-400'
                  }`} />
                  <div>
                    <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{ticket.title}</div>
                    <div className="text-xs text-slate-500 mt-1">{ticket.companyName}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                    ticket.status === 'Đang xử lý' ? 'bg-amber-100 text-amber-700' : 
                    ticket.status === 'Mới' ? 'bg-blue-100 text-blue-700' : 
                    ticket.status === 'Hoàn thành' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {ticket.status}
                  </span>
                  <ChevronRight size={14} className="text-slate-300" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-red-500" />
              <h3 className="text-sm font-bold text-slate-900">Cảnh báo môi trường</h3>
            </div>
            <button 
              onClick={() => onNavigate?.('environment')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              Chi tiết
            </button>
          </div>
          <div className="p-4 space-y-3">
            {MOCK_ALERTS.map((alert) => (
              <div key={alert.id} className="bg-red-50/50 p-4 rounded-xl border border-red-100 group hover:bg-red-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-red-600 shrink-0">
                    <Activity size={16} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-slate-900">{alert.type}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Giá trị: <span className="text-red-600 font-bold">{alert.value}</span> (Ngưỡng: {alert.threshold})
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">{alert.time}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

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
                <button 
                  onClick={() => setDrillDownType(null)}
                  className="p-3 hover:bg-slate-100 rounded-2xl transition-colors text-slate-400 hover:text-slate-900"
                >
                  <X size={24} />
                </button>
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
                  Đang hiển thị {drillDownItems.length} / {drillDownTotal.toLocaleString()} doanh nghiệp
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
                          <span className="text-xs font-mono text-slate-400">MST: {item.taxCode}</span>
                          <span className="w-1 h-1 rounded-full bg-slate-200" />
                          <span className="text-xs text-slate-500">{item.area}</span>
                        </div>
                      </div>
                    </div>
                    <button className="p-2 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                      <ChevronRight size={20} />
                    </button>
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
