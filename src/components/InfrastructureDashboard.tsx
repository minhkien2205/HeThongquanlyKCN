import React, { useMemo } from 'react';
import { 
  Settings2, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  CheckCircle2, 
  Navigation, 
  Droplets, 
  Zap, 
  Wifi, 
  Flame, 
  Wind,
  ArrowRight,
  Search,
  Filter,
  Download,
  MoreHorizontal,
  ExternalLink
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  Legend,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { motion } from 'motion/react';
import { useAuth } from '../AuthContext';

// --- Types ---

interface KPIData {
  totalAssets: number;
  assetTrend: number;
  conditionScore: number;
  openTickets: number;
  overdueTickets: number;
  maintenanceRate: number;
  maintenanceTrend: { value: number }[];
}

interface NetworkStat {
  label: string;
  value: number;
  unit: string;
  icon: React.ElementType;
  color: string;
}

interface CapacityData {
  name: string;
  current: number;
  total: number;
  unit: string;
  color: string;
}

interface TicketByType {
  type: string;
  count: number;
}

interface TrendData {
  month: string;
  incidents: number;
  maintenance: number;
}

interface BlackSpotAsset {
  id: string;
  code: string;
  name: string;
  description: string;
  group: string;
  incidentCount: number;
  status: 'Tốt' | 'Cần bảo trì' | 'Sự cố';
}

interface InfrastructureDashboardProps {
  onViewAsset?: (assetId: string) => void;
}

// --- Mock Data ---

const MOCK_KPI: KPIData = {
  totalAssets: 1240,
  assetTrend: 15,
  conditionScore: 82,
  openTickets: 12,
  overdueTickets: 4,
  maintenanceRate: 94.2,
  maintenanceTrend: [
    { value: 85 }, { value: 88 }, { value: 82 }, { value: 90 }, { value: 92 }, { value: 94.2 }
  ]
};

const MOCK_NETWORK: NetworkStat[] = [
  { label: 'Đường nội bộ', value: 45.2, unit: 'km', icon: Navigation, color: 'bg-slate-100 text-slate-600' },
  { label: 'Ống cấp nước', value: 128.5, unit: 'km', icon: Droplets, color: 'bg-blue-100 text-blue-600' },
  { label: 'Tuyến cáp quang', value: 86.4, unit: 'km', icon: Wifi, color: 'bg-indigo-100 text-indigo-600' },
];

const MOCK_CAPACITY: CapacityData[] = [
  { name: 'Điện (Trạm biến áp)', current: 92, total: 100, unit: 'MVA', color: '#ef4444' }, // > 90% -> Red
  { name: 'Nước sạch', current: 15400, total: 20000, unit: 'm³/ngày', color: '#3b82f6' },
  { name: 'Xử lý nước thải', current: 8500, total: 12000, unit: 'm³/ngày', color: '#10b981' },
];

const MOCK_TICKETS_BY_TYPE: TicketByType[] = [
  { type: 'Giao thông', count: 15 },
  { type: 'Điện', count: 28 },
  { type: 'Nước', count: 12 },
  { type: 'Môi trường', count: 8 },
  { type: 'Viễn thông', count: 5 },
  { type: 'PCCC', count: 3 },
];

const MOCK_TREND: TrendData[] = [
  { month: 'T10', incidents: 12, maintenance: 25 },
  { month: 'T11', incidents: 10, maintenance: 28 },
  { month: 'T12', incidents: 15, maintenance: 22 },
  { month: 'T1', incidents: 8, maintenance: 30 },
  { month: 'T2', incidents: 5, maintenance: 35 },
  { month: 'T3', incidents: 4, maintenance: 38 },
];

const MOCK_BLACK_SPOTS: BlackSpotAsset[] = [
  { id: '1', code: 'TBA-001', name: 'Trạm biến áp T1', description: 'Trạm biến áp tổng khu A', group: 'Điện', incidentCount: 12, status: 'Sự cố' },
  { id: '2', code: 'CN-042', name: 'Cống thoát nước D1000', description: 'Tuyến đường số 4', group: 'Nước', incidentCount: 8, status: 'Cần bảo trì' },
  { id: '3', code: 'DEN-125', name: 'Hệ thống đèn chiếu sáng', description: 'Cổng chính KCN', group: 'Điện', incidentCount: 7, status: 'Cần bảo trì' },
  { id: '4', code: 'DUONG-02', name: 'Mặt đường số 2', description: 'Đoạn từ lô A1 đến A10', group: 'Giao thông', incidentCount: 6, status: 'Tốt' },
  { id: '5', code: 'PCCC-05', name: 'Trụ nước PCCC số 5', description: 'Khu vực xưởng B2', group: 'PCCC', incidentCount: 5, status: 'Tốt' },
  { id: '6', code: 'CAP-012', name: 'Tuyến cáp trung thế', description: 'Dọc trục đường chính', group: 'Điện', incidentCount: 4, status: 'Tốt' },
  { id: '7', code: 'BE-08', name: 'Bể chứa nước sạch', description: 'Trạm cấp nước số 1', group: 'Nước', incidentCount: 4, status: 'Tốt' },
  { id: '8', code: 'XLNT-01', name: 'Máy bơm bùn', description: 'Nhà máy XLNT', group: 'Môi trường', incidentCount: 3, status: 'Cần bảo trì' },
  { id: '9', code: 'VT-022', name: 'Tủ cáp quang trung tâm', description: 'Nhà điều hành', group: 'Viễn thông', incidentCount: 3, status: 'Tốt' },
  { id: '10', code: 'DEN-088', name: 'Đèn tín hiệu giao thông', description: 'Ngã tư số 3', group: 'Giao thông', incidentCount: 2, status: 'Tốt' },
];

// --- Components ---

const GaugeChart: React.FC<{ data: CapacityData }> = ({ data }) => {
  const percentage = (data.current / data.total) * 100;
  const isWarning = percentage >= 90;
  const color = isWarning ? '#ef4444' : data.color;

  const chartData = [
    { name: 'Used', value: data.current },
    { name: 'Remaining', value: Math.max(0, data.total - data.current) },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="100%"
              startAngle={180}
              endAngle={0}
              innerRadius={60}
              outerRadius={80}
              paddingAngle={0}
              dataKey="value"
            >
              <Cell fill={color} />
              <Cell fill="#f1f5f9" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-black ${isWarning ? 'text-red-600' : 'text-slate-900'}`}>
            {Math.round(percentage)}%
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tải lượng</span>
        </div>
      </div>
      <div className="mt-4 text-center">
        <h4 className="text-sm font-bold text-slate-900 mb-1">{data.name}</h4>
        <p className="text-xs text-slate-500 font-medium">
          {data.current.toLocaleString()} / {data.total.toLocaleString()} {data.unit}
        </p>
      </div>
    </div>
  );
};

const EmptyState = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-dashed border-slate-200">
      <Settings2 size={32} className="text-slate-300" />
    </div>
    <p className="text-slate-400 text-sm font-medium italic max-w-xs">
      {message}
    </p>
  </div>
);

export const InfrastructureDashboard: React.FC<InfrastructureDashboardProps> = ({ onViewAsset }) => {
  const { user } = useAuth();
  
  // Scoping check
  const currentZone = Array.isArray(user?.dataScope) ? user.dataScope[0] : 'KCN Yên Phong';
  const isEmpty = false; // Toggle this to test empty state

  const kpi = isEmpty ? { ...MOCK_KPI, totalAssets: 0, openTickets: 0, maintenanceRate: 0 } : MOCK_KPI;
  const network = isEmpty ? [] : MOCK_NETWORK;
  const capacity = isEmpty ? [] : MOCK_CAPACITY;
  const ticketsByType = isEmpty ? [] : MOCK_TICKETS_BY_TYPE;
  const trend = isEmpty ? [] : MOCK_TREND;
  const blackSpots = isEmpty ? [] : MOCK_BLACK_SPOTS;

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-full">
      {/* Header Actions */}
      <div className="flex items-center justify-end gap-3">
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
          <Download size={14} /> Xuất báo cáo
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-xl">
          <Filter size={14} /> Lọc dữ liệu
        </button>
      </div>

      {/* Row 1: Core KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Assets */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-blue-600/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
              <Settings2 size={24} />
            </div>
            <div className={`flex items-center gap-1 text-xs font-black ${kpi.assetTrend >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {kpi.assetTrend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {Math.abs(kpi.assetTrend)}%
            </div>
          </div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-1">{kpi.totalAssets.toLocaleString()}</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tổng tài sản hạ tầng</p>
        </motion.div>

        {/* Condition Score */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-emerald-600/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
              <CheckCircle2 size={24} />
            </div>
            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[8px] font-black rounded uppercase">Đánh giá tốt</span>
          </div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-1">{kpi.conditionScore}/100</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tình trạng hạ tầng</p>
        </motion.div>

        {/* Open Tickets */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-red-600/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 group-hover:bg-red-600 group-hover:text-white transition-all">
              <AlertCircle size={24} />
            </div>
            {kpi.overdueTickets > 0 && (
              <span className="px-2 py-1 bg-red-600 text-white text-[8px] font-black rounded uppercase animate-pulse">
                {kpi.overdueTickets} quá hạn
              </span>
            )}
          </div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-1">{kpi.openTickets}</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Ticket đang mở</p>
        </motion.div>

        {/* Maintenance Completion */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-600/5 transition-all group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all">
              <TrendingUp size={24} />
            </div>
            <div className="w-24 h-8">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={kpi.maintenanceTrend}>
                  <Area type="monotone" dataKey="value" stroke="#4f46e5" fill="#e0e7ff" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-1">{kpi.maintenanceRate}%</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Hoàn thành bảo trì</p>
        </motion.div>
      </div>

      {/* Row 2: Physical Network Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {network.length > 0 ? network.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + idx * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center gap-6"
            >
              <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center`}>
                <Icon size={28} />
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">{item.label}</p>
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                  {item.value} <span className="text-sm font-bold text-slate-400">{item.unit}</span>
                </h4>
              </div>
            </motion.div>
          );
        }) : (
          <div className="col-span-3 bg-white rounded-3xl border border-slate-100 py-4">
            <EmptyState message="Chưa có dữ liệu mạng lưới vật lý." />
          </div>
        )}
      </div>

      {/* Capacity & Load Warning */}
      <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Cảnh báo Tải lượng Hạ tầng</h3>
            <p className="text-xs text-slate-500 font-medium">Đối chiếu công suất thiết kế và sử dụng thực tế</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">An toàn</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase">Cảnh báo (&gt;90%)</span>
            </div>
          </div>
        </div>
        
        {capacity.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {capacity.map((item, idx) => (
              <GaugeChart key={idx} data={item} />
            ))}
          </div>
        ) : (
          <EmptyState message="Chưa có dữ liệu tải lượng hạ tầng." />
        )}
      </div>

      {/* Analysis Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart: Tickets by Type */}
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">Ticket theo loại hạ tầng</h3>
          {ticketsByType.length > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ticketsByType}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="type" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="Chưa có dữ liệu ticket phát sinh." />
          )}
        </div>

        {/* Line Chart: Trends */}
        <div className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
          <h3 className="text-xl font-black text-slate-900 tracking-tight mb-8">Xu hướng sự cố & bảo trì</h3>
          {trend.length > 0 ? (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend 
                    verticalAlign="top" 
                    align="right" 
                    iconType="circle"
                    wrapperStyle={{ paddingBottom: '20px', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase' }}
                  />
                  <Line 
                    name="Sự cố phát sinh" 
                    type="monotone" 
                    dataKey="incidents" 
                    stroke="#ef4444" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#ef4444', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    name="Bảo trì định kỳ" 
                    type="monotone" 
                    dataKey="maintenance" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState message="Chưa có dữ liệu xu hướng sự cố." />
          )}
        </div>
      </div>

      {/* Black Spot Ranking Table */}
      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Top 10 tài sản hay xảy ra sự cố</h3>
            <p className="text-xs text-slate-500 font-medium">Nhận diện các "điểm đen" hạ tầng cần ưu tiên xử lý</p>
          </div>
          <button className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1">
            Xem tất cả <ArrowRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          {blackSpots.length > 0 ? (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã tài sản</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên tài sản</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhóm hạ tầng</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Số lần sự cố</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tình trạng</th>
                  <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {blackSpots.map((asset, idx) => (
                  <tr key={asset.id} className="group hover:bg-slate-50/50 transition-all border-b border-slate-50 last:border-0">
                    <td className="px-8 py-5">
                      <button 
                        onClick={() => onViewAsset?.(asset.id)}
                        className="text-xs font-black text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {asset.code} <ExternalLink size={10} />
                      </button>
                    </td>
                    <td className="px-8 py-5">
                      <button 
                        onClick={() => onViewAsset?.(asset.id)}
                        className="flex flex-col text-left hover:opacity-70 transition-opacity"
                      >
                        <span className="text-sm font-bold text-slate-900">{asset.name}</span>
                        <span className="text-[10px] text-slate-400 font-medium">{asset.description}</span>
                      </button>
                    </td>
                    <td className="px-8 py-5">
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg">
                        {asset.group}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className={`text-sm font-black ${asset.incidentCount >= 10 ? 'text-red-600' : 'text-slate-900'}`}>
                        {asset.incidentCount}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          asset.status === 'Tốt' ? 'bg-emerald-500' : 
                          asset.status === 'Cần bảo trì' ? 'bg-amber-500' : 'bg-red-500'
                        }`} />
                        <span className={`text-xs font-bold ${
                          asset.status === 'Tốt' ? 'text-emerald-600' : 
                          asset.status === 'Cần bảo trì' ? 'text-amber-600' : 'text-red-600'
                        }`}>
                          {asset.status}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-white hover:shadow-sm rounded-xl transition-all">
                        <MoreHorizontal size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-12">
              <EmptyState message="Chưa có dữ liệu thống kê. Vui lòng thêm tài sản hoặc chờ phát sinh nghiệp vụ." />
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-8 border-t border-slate-200">
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          Hệ thống quản lý hạ tầng SmartIPM © 2026
        </p>
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Tự động cập nhật sau 5 phút</span>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Live</span>
          </div>
        </div>
      </div>
    </div>
  );
};
