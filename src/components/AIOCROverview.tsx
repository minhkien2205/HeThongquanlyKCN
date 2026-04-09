import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  TrendingDown, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  AlertTriangle, 
  Ticket,
  ChevronRight,
  ArrowRight,
  Search,
  Filter,
  Download,
  Calendar,
  MoreHorizontal,
  X
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { OCRRecord, TicketG2B, AuditLog } from '../types';
import { MOCK_OCR_RECORDS, MOCK_TICKETS, MOCK_AUDIT_LOGS } from '../data/mockData';

interface KPICardProps {
  title: string;
  value: string | number;
  trend: number;
  trendLabel: string;
  icon: React.ElementType;
  color: string;
  alert?: boolean;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, trend, trendLabel, icon: Icon, color, alert }) => {
  const isPositive = trend >= 0;
  
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className={`bg-white p-6 rounded-[2rem] border-2 transition-all ${alert ? 'border-red-500 shadow-lg shadow-red-500/10' : 'border-slate-100 shadow-sm hover:shadow-md'}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-2xl ${color} bg-opacity-10`}>
          <Icon className={`${color.replace('bg-', 'text-')}`} size={24} />
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-tighter ${isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
          {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {Math.abs(trend)}%
        </div>
      </div>
      <div>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-slate-900 tracking-tight">{value}</span>
          <span className="text-[10px] text-slate-400 font-bold">{trendLabel}</span>
        </div>
      </div>
      {alert && (
        <div className="mt-4 flex items-center gap-2 text-red-600">
          <AlertTriangle size={14} />
          <span className="text-[10px] font-black uppercase tracking-widest">Cảnh báo: Dưới ngưỡng 95%</span>
        </div>
      )}
    </motion.div>
  );
};

export const AIOCROverview: React.FC = () => {
  const [showDrillDown, setShowDrillDown] = useState(false);
  const [drillDownData, setDrillDownData] = useState<OCRRecord[]>([]);

  // Calculate KPIs
  const stats = useMemo(() => {
    const totalRecords = MOCK_OCR_RECORDS.length;
    const successRecords = MOCK_OCR_RECORDS.filter(r => r.ocrResult === 'Thành công').length;
    const manualReview = MOCK_OCR_RECORDS.filter(r => r.ocrResult === 'Cần kiểm tra').length;
    const successRate = totalRecords > 0 ? (successRecords / totalRecords) * 100 : 0;
    
    const expiringRecords = MOCK_OCR_RECORDS.filter(r => r.status === 'Sắp hết hạn' || r.status === 'Hết hạn').length;
    const openTickets = MOCK_TICKETS.filter(t => t.status !== 'Hoàn thành').length;
    
    // Mock missing required fields - in real app would check record data
    const missingFields = MOCK_OCR_RECORDS.filter(r => r.ocrResult === 'Cần kiểm tra').length; 

    return {
      totalRecords,
      successRate: successRate.toFixed(1),
      manualReview,
      expiringRecords,
      missingFields,
      openTickets
    };
  }, []);

  // Monthly performance data
  const monthlyData = [
    { name: 'T10', success: 450, manual: 45 },
    { name: 'T11', success: 520, manual: 38 },
    { name: 'T12', success: 480, manual: 52 },
    { name: 'T1', success: 610, manual: 25 },
    { name: 'T2', success: 580, manual: 30 },
    { name: 'T3', success: 640, manual: 42 },
  ];

  // Document type data
  const docTypeData = [
    { name: 'IRC', value: 35, color: '#3b82f6' },
    { name: 'ERC', value: 25, color: '#10b981' },
    { name: 'GPXD', value: 20, color: '#f59e0b' },
    { name: 'PCCC', value: 15, color: '#ef4444' },
    { name: 'Khác', value: 5, color: '#64748b' },
  ];

  const handleChartClick = (data: any) => {
    if (data && data.activePayload && data.activePayload[1]) {
      // Clicked on "Manual Review"
      const manualRecords = MOCK_OCR_RECORDS.filter(r => r.ocrResult === 'Cần kiểm tra');
      setDrillDownData(manualRecords);
      setShowDrillDown(true);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-8 overflow-y-auto custom-scrollbar pr-2">
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <KPICard 
          title="Tổng hồ sơ tải lên" 
          value={stats.totalRecords} 
          trend={12} 
          trendLabel="vs tháng trước" 
          icon={FileText} 
          color="bg-blue-600" 
        />
        <KPICard 
          title="Tỷ lệ OCR thành công" 
          value={`${stats.successRate}%`} 
          trend={-2.4} 
          trendLabel="vs tháng trước" 
          icon={CheckCircle2} 
          color="bg-emerald-600" 
          alert={parseFloat(stats.successRate) < 95}
        />
        <KPICard 
          title="Cần rà soát thủ công" 
          value={stats.manualReview} 
          trend={8} 
          trendLabel="vs tháng trước" 
          icon={Clock} 
          color="bg-amber-600" 
        />
        <KPICard 
          title="Hồ sơ sắp/đã hết hạn" 
          value={stats.expiringRecords} 
          trend={15} 
          trendLabel="vs tháng trước" 
          icon={AlertCircle} 
          color="bg-red-600" 
        />
        <KPICard 
          title="Thiếu trường bắt buộc" 
          value={stats.missingFields} 
          trend={-5} 
          trendLabel="vs tháng trước" 
          icon={AlertTriangle} 
          color="bg-orange-600" 
        />
        <KPICard 
          title="Ticket đang mở" 
          value={stats.openTickets} 
          trend={20} 
          trendLabel="vs tháng trước" 
          icon={Ticket} 
          color="bg-indigo-600" 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Hiệu suất OCR theo tháng</h3>
              <p className="text-xs text-slate-400 font-bold mt-1">So sánh hồ sơ thành công và cần rà soát thủ công</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-4 mr-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-600" />
                  <span className="text-[10px] font-black text-slate-500 uppercase">Thành công</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="text-[10px] font-black text-slate-500 uppercase">Cần review</span>
                </div>
              </div>
              <select className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600 outline-none">
                <option>6 tháng gần nhất</option>
                <option>12 tháng gần nhất</option>
              </select>
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} onClick={handleChartClick} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="success" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={32} />
                <Bar dataKey="manual" fill="#fbbf24" radius={[4, 4, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8">Cơ cấu loại hồ sơ</h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={docTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {docTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900 tracking-tight">100%</span>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Tổng cộng</span>
            </div>
          </div>
          <div className="mt-6 space-y-3">
            {docTypeData.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold text-slate-600">{item.name}</span>
                </div>
                <span className="text-xs font-black text-slate-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monitoring Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* New Uploads */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Hồ sơ mới tải lên</h3>
              <p className="text-xs text-slate-400 font-bold mt-1">Giám sát trạng thái xử lý thời gian thực</p>
            </div>
            <button className="p-2 text-slate-400 hover:text-blue-600 transition-all">
              <MoreHorizontal size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar max-h-[400px]">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white z-10">
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Hồ sơ</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MOCK_OCR_RECORDS.slice(0, 6).map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/50 transition-all">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                          <FileText size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-black text-slate-900 truncate max-w-[120px]">{record.recordName}</p>
                          <p className="text-[10px] text-slate-400 font-bold">{record.recordCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-600 truncate max-w-[120px] block">
                        {record.linkedObject.name}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        record.ocrResult === 'Thành công' ? 'bg-emerald-50 text-emerald-600' :
                        record.ocrResult === 'Cần kiểm tra' ? 'bg-amber-50 text-amber-600' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {record.ocrResult}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold text-slate-400">
                        {new Date(record.createdAt).toLocaleTimeString('vi-VN')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
            <button className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline">Xem tất cả hồ sơ</button>
          </div>
        </div>

        {/* Alerts & Tickets */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Cảnh báo & Ticket cần xử lý</h3>
              <p className="text-xs text-slate-400 font-bold mt-1">Ưu tiên theo thời hạn SLA và mức độ nghiêm trọng</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-1 bg-red-100 text-red-600 text-[10px] font-black rounded-lg">
                {MOCK_TICKETS.filter(t => t.priority === 'Khẩn cấp').length} Khẩn cấp
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar max-h-[400px]">
            <div className="divide-y divide-slate-100">
              {MOCK_TICKETS.slice(0, 6).map((ticket) => (
                <div key={ticket.id} className="p-4 hover:bg-slate-50/50 transition-all group cursor-pointer">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        ticket.priority === 'Khẩn cấp' ? 'bg-red-500' :
                        ticket.priority === 'Cao' ? 'bg-orange-500' :
                        'bg-blue-500'
                      }`} />
                      <span className="text-xs font-black text-slate-900">{ticket.title}</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">{ticket.date}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] text-slate-500 font-bold">{ticket.companyName}</span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${
                        ticket.status === 'Mới' ? 'bg-blue-50 text-blue-600' :
                        ticket.status === 'Đang xử lý' ? 'bg-amber-50 text-amber-600' :
                        'bg-emerald-50 text-emerald-600'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 transition-all text-blue-600">
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
            <button className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline">Xử lý tất cả Ticket</button>
          </div>
        </div>
      </div>

      {/* Drill Down Modal */}
      <AnimatePresence>
        {showDrillDown && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDrillDown(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl bg-white rounded-[3rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Hồ sơ cần rà soát thủ công</h2>
                  <p className="text-sm text-slate-500 font-medium mt-1">Danh sách hồ sơ có độ tin cậy OCR thấp hoặc thiếu thông tin</p>
                </div>
                <button 
                  onClick={() => setShowDrillDown(false)}
                  className="p-3 bg-white border border-slate-200 text-slate-400 hover:text-slate-600 rounded-2xl transition-all shadow-sm"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text"
                      placeholder="Tìm kiếm trong danh sách rà soát..."
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                    />
                  </div>
                  <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm">
                    <Filter size={18} />
                    <span>Lọc</span>
                  </button>
                </div>

                <div className="border border-slate-100 rounded-3xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã hồ sơ</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên hồ sơ</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Lý do rà soát</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {drillDownData.map((record) => (
                        <tr key={record.id} className="hover:bg-slate-50/50 transition-all">
                          <td className="px-6 py-4">
                            <span className="text-xs font-black text-blue-600">{record.recordCode}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center">
                                <FileText size={16} />
                              </div>
                              <span className="text-xs font-black text-slate-900">{record.recordName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-bold text-slate-600">{record.linkedObject.name}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <AlertCircle size={14} className="text-amber-500" />
                              <span className="text-xs font-bold text-amber-600">Độ tin cậy thấp (82%)</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <button className="px-4 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
                              Xử lý ngay
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <p className="text-xs font-bold text-slate-500">Tổng số {drillDownData.length} hồ sơ cần rà soát</p>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setShowDrillDown(false)}
                    className="px-6 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all"
                  >
                    Đóng
                  </button>
                  <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
                    <Download size={18} />
                    <span>Xuất danh sách</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
