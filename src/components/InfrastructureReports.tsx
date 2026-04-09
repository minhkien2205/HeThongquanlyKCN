import React, { useState, useMemo } from 'react';
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter, 
  ChevronDown, 
  Mail, 
  MessageCircle, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Settings,
  ArrowRight,
  X,
  Plus,
  Trash2,
  Zap,
  Droplets,
  Navigation,
  Wind,
  Wifi,
  Flame,
  Leaf,
  Wrench
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';

// --- Types ---

type ReportFormat = 'PDF' | 'EXCEL';
type Frequency = 'Hàng ngày' | 'Hàng tuần' | 'Hàng tháng' | 'Hàng quý';
type Channel = 'Email' | 'Zalo OA';

interface ReportTemplate {
  id: string;
  title: string;
  description: string;
  formats: ReportFormat[];
  icon: React.ReactNode;
  color: string;
}

interface AutoReportConfig {
  reportIds: string[];
  frequency: Frequency;
  channels: Channel[];
  recipients: string[];
}

// --- Mock Data ---

const REPORT_TEMPLATES: ReportTemplate[] = [
  {
    id: 'traffic',
    title: 'Báo cáo Giao thông',
    description: 'Thống kê lưu lượng, tình trạng hạ tầng đường bộ và chiếu sáng.',
    formats: ['PDF', 'EXCEL'],
    icon: <Navigation size={24} />,
    color: 'bg-blue-50 text-blue-600 border-blue-100'
  },
  {
    id: 'electricity',
    title: 'Báo cáo Hệ thống Điện',
    description: 'Phân tích tiêu thụ điện năng, hiệu suất trạm biến áp và sự cố.',
    formats: ['PDF', 'EXCEL'],
    icon: <Zap size={24} />,
    color: 'bg-amber-50 text-amber-600 border-amber-100'
  },
  {
    id: 'water',
    title: 'Báo cáo Cấp thoát nước',
    description: 'Theo dõi lưu lượng nước sạch và xử lý nước thải định kỳ.',
    formats: ['PDF', 'EXCEL'],
    icon: <Droplets size={24} />,
    color: 'bg-cyan-50 text-cyan-600 border-cyan-100'
  },
  {
    id: 'environment',
    title: 'Báo cáo Môi trường',
    description: 'Chỉ số quan trắc không khí, tiếng ồn và quản lý chất thải.',
    formats: ['PDF', 'EXCEL'],
    icon: <Wind size={24} />,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  },
  {
    id: 'telecom',
    title: 'Báo cáo Viễn thông',
    description: 'Trạng thái hạ tầng cáp quang, trạm thu phát sóng và kết nối.',
    formats: ['PDF', 'EXCEL'],
    icon: <Wifi size={24} />,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-100'
  },
  {
    id: 'firefighting',
    title: 'Báo cáo PCCC',
    description: 'Kiểm tra định kỳ trụ nước, hệ thống báo cháy và thiết bị.',
    formats: ['PDF', 'EXCEL'],
    icon: <Flame size={24} />,
    color: 'bg-red-50 text-red-600 border-red-100'
  },
  {
    id: 'greenery',
    title: 'Báo cáo Cây xanh',
    description: 'Diện tích phủ xanh, kế hoạch chăm sóc và cắt tỉa cây xanh.',
    formats: ['PDF', 'EXCEL'],
    icon: <Leaf size={24} />,
    color: 'bg-green-50 text-green-600 border-green-100'
  },
  {
    id: 'maintenance',
    title: 'Báo cáo Bảo trì',
    description: 'Tổng hợp các lệnh bảo trì, sửa chữa và chi phí vận hành.',
    formats: ['PDF', 'EXCEL'],
    icon: <Wrench size={24} />,
    color: 'bg-slate-50 text-slate-600 border-slate-100'
  }
];

// --- Components ---

export const InfrastructureReports: React.FC = () => {
  const { user } = useAuth();
  const [timePeriod, setTimePeriod] = useState('Tháng này');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [isAutoReportOpen, setIsAutoReportOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isExporting, setIsExporting] = useState<string | null>(null);
  
  // Advanced Filters State
  const [filters, setFilters] = useState({
    zones: Array.isArray(user?.dataScope) ? user.dataScope : (user?.dataScope ? [user.dataScope] : ['KCN Yên Phong']),
    infraGroup: 'Tất cả'
  });
  const [appliedFilters, setAppliedFilters] = useState(filters);

  // Auto Report State
  const [autoConfig, setAutoConfig] = useState<AutoReportConfig>({
    reportIds: [],
    frequency: 'Hàng tuần',
    channels: ['Email'],
    recipients: ['']
  });

  const isSuperAdmin = user?.role === 'SuperAdmin';
  const currentZone = Array.isArray(user?.dataScope) ? user.dataScope[0] : 'KCN Yên Phong';

  const handleApplyFilters = () => {
    setAppliedFilters(filters);
    setIsFilterDrawerOpen(false);
    toast.success('Đã áp dụng bộ lọc nâng cao!');
  };

  const handleDownload = (report: ReportTemplate, format: ReportFormat) => {
    // 1. Empty Report Guard (No data in period)
    // Simulation: Assume "Tháng trước" for "Báo cáo PCCC" is empty
    if (timePeriod === 'Tháng trước' && report.id === 'firefighting') {
      toast.error('Không có dữ liệu phát sinh trong khoảng thời gian đã chọn. Vui lòng thay đổi bộ lọc thời gian.', {
        icon: <AlertCircle className="text-red-500" />,
        duration: 4000
      });
      return;
    }

    // 2. Filter Mismatch Guard (No data matching filters)
    // Simulation: If infraGroup filter is set and doesn't match the report category
    const infraGroupMap: Record<string, string> = {
      'traffic': 'Giao thông',
      'electricity': 'Điện',
      'water': 'Nước',
      'environment': 'Môi trường',
      'telecom': 'Viễn thông',
      'firefighting': 'PCCC',
      'greenery': 'Cây xanh',
      'maintenance': 'Bảo trì'
    };

    if (appliedFilters.infraGroup !== 'Tất cả' && infraGroupMap[report.id] !== appliedFilters.infraGroup) {
      toast.warning('Không tìm thấy dữ liệu phù hợp với điều kiện lọc. Vui lòng điều chỉnh lại thời gian hoặc nhóm hạ tầng và thử lại.', {
        icon: <AlertCircle className="text-amber-500" />,
        duration: 5000
      });
      return;
    }

    // 3. Large Data Guard Simulation
    // Assume "Năm nay" or "Tuỳ chọn" triggers background job
    const isLargeData = timePeriod === 'Năm nay' || timePeriod === 'Tuỳ chọn';

    setIsExporting(report.id);

    // Simulate Audit Log
    const simulatedIP = `192.168.1.${Math.floor(Math.random() * 255)}`;
    console.log(`[AUDIT LOG] User: ${user?.name}, Action: Export ${report.title}, Format: ${format}, Time: ${new Date().toISOString()}, IP: ${simulatedIP}, Filters: ${JSON.stringify(appliedFilters)}`);

    setTimeout(() => {
      setIsExporting(null);
      if (isLargeData) {
        toast.info('Báo cáo có khối lượng dữ liệu lớn đang được trích xuất ngầm. Hệ thống sẽ gửi thông báo (kèm link tải) cho bạn khi hoàn tất.', {
          duration: 5000
        });
      } else {
        toast.success(`Đã trích xuất ${report.title} (${format}) thành công!`);
      }
    }, 1500);
  };

  const handleSaveAutoConfig = () => {
    if (autoConfig.reportIds.length === 0) {
      toast.error('Vui lòng chọn ít nhất một loại báo cáo.');
      return;
    }
    
    // Simulate Backend Cronjob Save
    console.log('[CRONJOB] Saving configuration:', autoConfig);
    
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1000)),
      {
        loading: 'Đang thiết lập tiến trình chạy ngầm...',
        success: 'Đã lưu cấu hình báo cáo tự động thành công!',
        error: 'Lỗi khi lưu cấu hình.'
      }
    );
    
    setIsAutoReportOpen(false);

    // Simulate a potential error in the future (Audit Log)
    setTimeout(() => {
      const errorOccurred = Math.random() > 0.8;
      if (errorOccurred) {
        console.error(`[AUDIT LOG - ERROR] Lỗi gửi báo cáo tự động ${REPORT_TEMPLATES.find(r => r.id === autoConfig.reportIds[0])?.title} cho ${autoConfig.recipients[0]} - Nguyên nhân: Mất kết nối máy chủ gửi thư (SMTP)`);
      }
    }, 5000);
  };

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-full">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Không gian Báo cáo</h2>
          <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-1">
            {currentZone} • Dữ liệu hạ tầng kỹ thuật
          </p>
        </div>

        <div className="flex items-center gap-3">
          {timePeriod === 'Tuỳ chọn' && (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-4">
              <input 
                type="date" 
                value={customRange.start}
                onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-slate-400 text-xs font-bold">đến</span>
              <input 
                type="date" 
                value={customRange.end}
                onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div className="relative">
            <select 
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="appearance-none pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer shadow-sm"
            >
              <option>Tháng này</option>
              <option>Tháng trước</option>
              <option>Quý này</option>
              <option>Năm nay</option>
              <option>Tuỳ chọn</option>
            </select>
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
          </div>

          <button 
            onClick={() => setIsFilterDrawerOpen(true)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black transition-all shadow-sm border ${
              isFilterDrawerOpen ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Filter size={16} /> LỌC NÂNG CAO
          </button>
        </div>
      </div>

      {/* Advanced Filter Drawer */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[1000]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[1001] flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <Filter size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Bộ lọc Nâng cao</h3>
                </div>
                <button 
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                {/* Zone Selection */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Khu công nghiệp / Cụm công nghiệp</label>
                  {isSuperAdmin ? (
                    <div className="grid grid-cols-1 gap-2">
                      {['KCN Yên Phong', 'KCN Quế Võ', 'KCN Tiên Sơn', 'KCN Đại Đồng'].map(zone => (
                        <button
                          key={zone}
                          onClick={() => {
                            const exists = filters.zones.includes(zone);
                            setFilters({
                              ...filters,
                              zones: exists 
                                ? filters.zones.filter(z => z !== zone)
                                : [...filters.zones, zone]
                            });
                          }}
                          className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                            filters.zones.includes(zone)
                              ? 'bg-blue-50 border-blue-200 text-blue-700'
                              : 'bg-white border-slate-100 text-slate-600 hover:border-blue-100'
                          }`}
                        >
                          <span className="text-xs font-bold">{zone}</span>
                          {filters.zones.includes(zone) && <CheckCircle2 size={16} />}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-400 flex items-center justify-between cursor-not-allowed">
                      <span className="text-xs font-bold">{currentZone}</span>
                      <AlertCircle size={16} />
                    </div>
                  )}
                  {!isSuperAdmin && (
                    <p className="text-[10px] text-slate-400 italic">
                      * Tài khoản chuyên viên bị giới hạn dữ liệu trong phạm vi KCN quản lý.
                    </p>
                  )}
                </section>

                {/* Infra Group Selection */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhóm hạ tầng cụ thể</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Tất cả', 'Điện', 'Nước', 'Giao thông', 'Môi trường', 'Viễn thông', 'PCCC', 'Cây xanh', 'Bảo trì'].map(group => (
                      <button
                        key={group}
                        onClick={() => setFilters({ ...filters, infraGroup: group })}
                        className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                          filters.infraGroup === group
                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20'
                            : 'bg-white border-slate-100 text-slate-600 hover:border-blue-100'
                        }`}
                      >
                        {group}
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex gap-3">
                <button 
                  onClick={() => {
                    const defaultZones = Array.isArray(user?.dataScope) 
                      ? user.dataScope 
                      : (user?.dataScope ? [user.dataScope] : ['KCN Yên Phong']);
                    setFilters({ zones: defaultZones, infraGroup: 'Tất cả' });
                  }}
                  className="flex-1 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-black hover:bg-slate-50 transition-all"
                >
                  ĐẶT LẠI
                </button>
                <button 
                  onClick={handleApplyFilters}
                  className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl text-sm font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  ÁP DỤNG
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Report Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {REPORT_TEMPLATES.map((report) => (
          <motion.div 
            key={report.id}
            whileHover={{ y: -4 }}
            className="bg-white rounded-[32px] border border-slate-100 p-6 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 border ${report.color}`}>
              {report.icon}
            </div>
            
            <h3 className="text-lg font-black text-slate-900 tracking-tight mb-2 group-hover:text-blue-600 transition-colors">
              {report.title}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-6 line-clamp-2">
              {report.description}
            </p>

            <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
              <div className="flex gap-1.5">
                {report.formats.map(f => (
                  <span key={f} className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-black tracking-widest">
                    {f}
                  </span>
                ))}
              </div>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => handleDownload(report, 'PDF')}
                  disabled={isExporting !== null}
                  className="p-2 bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                  title="Tải PDF"
                >
                  <FileText size={18} />
                </button>
                <button 
                  onClick={() => handleDownload(report, 'EXCEL')}
                  disabled={isExporting !== null}
                  className="p-2 bg-slate-50 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                  title="Tải Excel"
                >
                  <Download size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Auto Report Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-[40px] p-8 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl shadow-blue-600/20"
      >
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/20">
            <Clock size={32} />
          </div>
          <div>
            <h3 className="text-xl font-black tracking-tight mb-1">Đăng ký Báo cáo tự động</h3>
            <p className="text-blue-100 text-sm font-medium opacity-80">
              Tiết kiệm thời gian vận hành bằng cách nhận báo cáo định kỳ qua Email hoặc Zalo.
            </p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsAutoReportOpen(true)}
          className="flex items-center gap-3 px-8 py-4 bg-white text-blue-600 rounded-2xl text-sm font-black hover:bg-blue-50 transition-all shadow-lg shadow-black/10 group"
        >
          THIẾT LẬP NGAY
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>

      {/* Auto Report Drawer */}
      <AnimatePresence>
        {isAutoReportOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAutoReportOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[1000]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[1001] flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <Settings size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Cấu hình Báo cáo</h3>
                </div>
                <button 
                  onClick={() => setIsAutoReportOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                {/* Select Reports */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại báo cáo (Chọn nhiều)</label>
                  <div className="grid grid-cols-1 gap-2">
                    {REPORT_TEMPLATES.map(r => (
                      <button
                        key={r.id}
                        onClick={() => {
                          const exists = autoConfig.reportIds.includes(r.id);
                          setAutoConfig({
                            ...autoConfig,
                            reportIds: exists 
                              ? autoConfig.reportIds.filter(id => id !== r.id)
                              : [...autoConfig.reportIds, r.id]
                          });
                        }}
                        className={`flex items-center gap-3 p-3 rounded-2xl border transition-all text-left ${
                          autoConfig.reportIds.includes(r.id)
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-white border-slate-100 text-slate-600 hover:border-blue-100'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          autoConfig.reportIds.includes(r.id) ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {autoConfig.reportIds.includes(r.id) ? <CheckCircle2 size={16} /> : <Plus size={16} />}
                        </div>
                        <span className="text-xs font-bold">{r.title}</span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Frequency */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chu kỳ gửi</label>
                  <div className="flex flex-wrap gap-2">
                    {['Hàng ngày', 'Hàng tuần', 'Hàng tháng', 'Hàng quý'].map(f => (
                      <button
                        key={f}
                        onClick={() => setAutoConfig({ ...autoConfig, frequency: f as Frequency })}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                          autoConfig.frequency === f
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Channels */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kênh nhận báo cáo</label>
                  <div className="flex gap-3">
                    {[
                      { id: 'Email', icon: <Mail size={16} /> },
                      { id: 'Zalo OA', icon: <MessageCircle size={16} /> }
                    ].map(c => (
                      <button
                        key={c.id}
                        onClick={() => {
                          const exists = autoConfig.channels.includes(c.id as Channel);
                          setAutoConfig({
                            ...autoConfig,
                            channels: exists 
                              ? autoConfig.channels.filter(ch => ch !== c.id)
                              : [...autoConfig.channels, c.id as Channel]
                          });
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-2xl border transition-all ${
                          autoConfig.channels.includes(c.id as Channel)
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-white border-slate-100 text-slate-500 hover:border-blue-100'
                        }`}
                      >
                        {c.icon}
                        <span className="text-xs font-bold">{c.id}</span>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Recipients */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh sách người nhận</label>
                    <button 
                      onClick={() => setAutoConfig({ ...autoConfig, recipients: [...autoConfig.recipients, ''] })}
                      className="text-[10px] font-black text-blue-600 uppercase hover:underline"
                    >
                      Thêm người
                    </button>
                  </div>
                  <div className="space-y-2">
                    {autoConfig.recipients.map((email, idx) => (
                      <div key={idx} className="flex gap-2">
                        <input 
                          type="text"
                          placeholder="Email hoặc Số điện thoại Zalo..."
                          value={email}
                          onChange={(e) => {
                            const newRecipients = [...autoConfig.recipients];
                            newRecipients[idx] = e.target.value;
                            setAutoConfig({ ...autoConfig, recipients: newRecipients });
                          }}
                          className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        />
                        {autoConfig.recipients.length > 1 && (
                          <button 
                            onClick={() => setAutoConfig({ ...autoConfig, recipients: autoConfig.recipients.filter((_, i) => i !== idx) })}
                            className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="p-8 border-t border-slate-100 bg-slate-50/50">
                <button 
                  onClick={handleSaveAutoConfig}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl text-sm font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  LƯU THIẾT LẬP
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
