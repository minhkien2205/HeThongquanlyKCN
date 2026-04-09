import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Download, 
  Clock, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  BarChart3, 
  Settings2, 
  Mail, 
  History, 
  Search, 
  Filter, 
  ChevronRight, 
  Loader2, 
  Lock, 
  Eye, 
  FileSpreadsheet, 
  FilePieChart,
  Calendar,
  Bell,
  Trash2,
  RefreshCw,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface AuditLog {
  id: string;
  user: string;
  reportName: string;
  timestamp: string;
  ip: string;
  filters: string;
  status: 'SUCCESS' | 'FAILED';
}

interface ExportTask {
  id: string;
  name: string;
  progress: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  type: 'PDF' | 'EXCEL';
  downloadUrl?: string;
}

interface AIPerformance {
  accuracy: number;
  targetKpi: number;
  totalProcessed: number;
  topErrors: { field: string; count: number; rate: string }[];
}

const AIOCRAudit: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'logs' | 'settings'>('catalog');
  const [exportTasks, setExportTasks] = useState<ExportTask[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Mock Data
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { id: 'LOG-001', user: 'Nguyễn Minh Kiên', reportName: 'Báo cáo Tuân thủ Pháp lý Q1/2026', timestamp: '2026-03-31 09:45:12', ip: '113.161.x.x', filters: 'KCN VSIP 1, All Enterprises', status: 'SUCCESS' },
    { id: 'LOG-002', user: 'Trần Thị B', reportName: 'Hiệu suất AI OCR - Tháng 03', timestamp: '2026-03-31 08:30:05', ip: '113.161.x.x', filters: 'All Records', status: 'SUCCESS' },
    { id: 'LOG-003', user: 'Nguyễn Minh Kiên', reportName: 'Nhật ký vận hành hệ thống', timestamp: '2026-03-30 16:20:00', ip: '113.161.x.x', filters: 'System Logs', status: 'SUCCESS' },
  ]);

  const aiPerformance: AIPerformance = {
    accuracy: 94.2, // Below 95% to trigger warning
    targetKpi: 95.0,
    totalProcessed: 12450,
    topErrors: [
      { field: 'Ngày cấp phép', count: 452, rate: '3.6%' },
      { field: 'Mã số thuế', count: 312, rate: '2.5%' },
      { field: 'Đại diện pháp luật', count: 285, rate: '2.3%' },
    ]
  };

  const handleExport = (name: string, type: 'PDF' | 'EXCEL') => {
    const taskId = `TASK-${Math.floor(Math.random() * 1000)}`;
    const newTask: ExportTask = { id: taskId, name, progress: 0, status: 'PENDING', type };
    
    setExportTasks(prev => [newTask, ...prev]);
    toast.info(`Đang khởi tạo lệnh xuất ${type}: ${name}. Vui lòng chờ...`);

    // Simulate Async Message Queue Processing
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setExportTasks(prev => prev.map(t => t.id === taskId ? { ...t, progress: 100, status: 'COMPLETED', downloadUrl: '#' } : t));
        
        // Add to audit logs
        setAuditLogs(prev => [{
          id: `LOG-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
          user: 'Nguyễn Minh Kiên',
          reportName: name,
          timestamp: new Date().toLocaleString('vi-VN'),
          ip: '113.161.x.x',
          filters: 'KCN VSIP 1, All Enterprises',
          status: 'SUCCESS'
        }, ...prev]);

        toast.success(`Báo cáo "${name}" đã sẵn sàng để tải về.`, {
          description: 'File đã được đóng dấu chìm bảo mật (Watermark).',
          action: {
            label: 'Tải về',
            onClick: () => window.open('#', '_blank')
          }
        });
      } else {
        setExportTasks(prev => prev.map(t => t.id === taskId ? { ...t, progress, status: 'PROCESSING' } : t));
      }
    }, 800);
  };

  return (
    <div className="flex flex-col gap-6 h-full">
      {/* Sub-navigation */}
      <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 w-fit shadow-sm">
        {[
          { id: 'catalog', label: 'Danh mục báo cáo', icon: FilePieChart },
          { id: 'logs', label: 'Nhật ký kiểm toán', icon: History },
          { id: 'settings', label: 'Cấu hình tự động', icon: Settings2 },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeSubTab === tab.id 
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" 
                : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <tab.icon size={16} />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeSubTab === 'catalog' && (
            <motion.div
              key="catalog"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full overflow-y-auto pr-2"
            >
              {/* Report Cards */}
              <div className="lg:col-span-2 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Compliance Report Card */}
                  <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <ShieldCheck size={24} />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-2 tracking-tight">Báo cáo Tuân thủ Pháp lý</h3>
                    <p className="text-xs text-slate-500 font-bold mb-6 leading-relaxed">
                      Thống kê tình trạng pháp lý, giấy phép và các sai phạm của doanh nghiệp trong KCN được phân quyền.
                    </p>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleExport('Báo cáo Tuân thủ Pháp lý', 'PDF')}
                        className="flex-1 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
                      >
                        <Download size={14} /> PDF
                      </button>
                      <button 
                        onClick={() => handleExport('Báo cáo Tuân thủ Pháp lý', 'EXCEL')}
                        className="flex-1 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
                      >
                        <FileSpreadsheet size={14} /> EXCEL
                      </button>
                    </div>
                  </div>

                  {/* AI Performance Card */}
                  <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <BarChart3 size={24} />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-2 tracking-tight">Hiệu suất AI OCR</h3>
                    <p className="text-xs text-slate-500 font-bold mb-6 leading-relaxed">
                      Phân tích tỷ lệ chính xác, các trường dữ liệu hay sai lệch và đề xuất huấn luyện lại mô hình.
                    </p>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleExport('Báo cáo Hiệu suất AI OCR', 'PDF')}
                        className="flex-1 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
                      >
                        <Download size={14} /> PDF
                      </button>
                      <button 
                        onClick={() => handleExport('Báo cáo Hiệu suất AI OCR', 'EXCEL')}
                        className="flex-1 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
                      >
                        <FileSpreadsheet size={14} /> EXCEL
                      </button>
                    </div>
                  </div>

                  {/* Operational Log Card */}
                  <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <History size={24} />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-2 tracking-tight">Nhật ký Vận hành AI</h3>
                    <p className="text-xs text-slate-500 font-bold mb-6 leading-relaxed">
                      Truy vết toàn bộ lịch sử bóc tách, xác thực và các thao tác của người dùng trên hệ thống.
                    </p>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleExport('Nhật ký Vận hành AI', 'PDF')}
                        className="flex-1 bg-slate-900 text-white px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
                      >
                        <Download size={14} /> PDF
                      </button>
                      <button 
                        onClick={() => handleExport('Nhật ký Vận hành AI', 'EXCEL')}
                        className="flex-1 border border-slate-200 text-slate-600 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
                      >
                        <FileSpreadsheet size={14} /> EXCEL
                      </button>
                    </div>
                  </div>

                  {/* Data Leakage Prevention Info */}
                  <div className="bg-slate-900 p-6 rounded-[24px] text-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-blue-400 mb-4">
                        <Lock size={18} />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Security Protocol</span>
                      </div>
                      <h3 className="text-lg font-black mb-2 tracking-tight">Bảo mật Trích xuất</h3>
                      <p className="text-xs text-slate-400 font-bold leading-relaxed">
                        Mọi file PDF xuất ra đều được đóng dấu chìm (Watermark) định danh người tải, IP và thời gian thực. 
                        Hệ thống tự động dọn dẹp file tạm sau 24h để bảo mật dữ liệu.
                      </p>
                    </div>
                    <div className="mt-6 flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-green-500" /> Audit Log</span>
                      <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-green-500" /> Watermark</span>
                      <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-green-500" /> GC Active</span>
                    </div>
                  </div>
                </div>

                {/* AI Performance Insight (KPI Constraint) */}
                <div className={cn(
                  "p-8 rounded-[32px] border-2 transition-all",
                  aiPerformance.accuracy < aiPerformance.targetKpi 
                    ? "bg-red-50 border-red-100" 
                    : "bg-green-50 border-green-100"
                )}>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg",
                        aiPerformance.accuracy < aiPerformance.targetKpi ? "bg-red-600 text-white" : "bg-green-600 text-white"
                      )}>
                        <BarChart3 size={28} />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">Chỉ số Hiệu suất AI OCR</h3>
                        <p className="text-xs text-slate-500 font-bold">Đối chiếu KPI mục tiêu: {aiPerformance.targetKpi}%</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-3xl font-black tracking-tighter",
                        aiPerformance.accuracy < aiPerformance.targetKpi ? "text-red-600" : "text-green-600"
                      )}>{aiPerformance.accuracy}%</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Độ chính xác thực tế</p>
                    </div>
                  </div>

                  {aiPerformance.accuracy < aiPerformance.targetKpi && (
                    <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-red-200">
                      <div className="flex items-center gap-2 text-red-600 mb-4">
                        <AlertCircle size={18} />
                        <span className="text-xs font-black uppercase tracking-widest">Cảnh báo: Hiệu suất dưới ngưỡng KPI</span>
                      </div>
                      <p className="text-xs text-slate-600 font-bold mb-6">
                        Tỷ lệ nhận diện đúng hiện đang thấp hơn mức yêu cầu (95%). Cần rà soát các trường dữ liệu sau để cải thiện mô hình:
                      </p>
                      <div className="grid grid-cols-3 gap-4">
                        {aiPerformance.topErrors.map((err, idx) => (
                          <div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">{err.field}</p>
                            <div className="flex items-end justify-between">
                              <span className="text-lg font-black text-slate-900">{err.count}</span>
                              <span className="text-[10px] font-black text-red-500 bg-red-50 px-2 py-0.5 rounded-md">+{err.rate}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Export Queue Sidebar */}
              <div className="space-y-6">
                <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
                      <RefreshCw size={16} className="text-blue-600" /> Hàng đợi trích xuất
                    </h3>
                    <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-2 py-1 rounded-md">Async</span>
                  </div>
                  <div className="p-6 space-y-4 max-h-[400px] overflow-y-auto">
                    {exportTasks.length > 0 ? (
                      exportTasks.map(task => (
                        <div key={task.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {task.type === 'PDF' ? <FileText size={14} className="text-red-500" /> : <FileSpreadsheet size={14} className="text-green-500" />}
                              <span className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{task.name}</span>
                            </div>
                            <span className={cn(
                              "text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-widest",
                              task.status === 'COMPLETED' ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                            )}>
                              {task.status}
                            </span>
                          </div>
                          
                          {task.status === 'PROCESSING' && (
                            <div className="space-y-1.5">
                              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                <motion.div 
                                  className="h-full bg-blue-600"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${task.progress}%` }}
                                />
                              </div>
                              <div className="flex justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                <span>Đang tổng hợp dữ liệu...</span>
                                <span>{Math.round(task.progress)}%</span>
                              </div>
                            </div>
                          )}

                          {task.status === 'COMPLETED' && (
                            <button className="w-full bg-white border border-slate-200 text-slate-700 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all shadow-sm">
                              <Download size={14} /> Tải xuống ngay
                            </button>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="py-12 flex flex-col items-center justify-center text-slate-300">
                        <Loader2 size={32} className="opacity-20 mb-4" />
                        <p className="text-[10px] font-black uppercase tracking-widest">Chưa có lệnh xuất nào</p>
                      </div>
                    )}
                  </div>
                  <div className="p-4 bg-slate-50/50 border-t border-slate-100">
                    <div className="flex items-start gap-2 text-[9px] text-slate-400 font-bold leading-relaxed">
                      <Info size={12} className="mt-0.5 shrink-0" />
                      <span>Hệ thống tự động dọn dẹp các file báo cáo sau 24 giờ để đảm bảo dung lượng lưu trữ.</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'logs' && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm h-full flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100">
                    <History size={20} className="text-slate-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Nhật ký Kiểm toán Xuất dữ liệu</h3>
                    <p className="text-[10px] text-slate-400 font-bold">Lưu vết vĩnh viễn mọi giao dịch truyền tải báo cáo</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input 
                      type="text" 
                      placeholder="Tìm kiếm nhật ký..."
                      className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-4 focus:ring-blue-500/5 w-64"
                    />
                  </div>
                  <button className="p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-600 transition-all">
                    <Filter size={18} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/30 border-b border-slate-100">
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Mã Log</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Người thực hiện</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Tên báo cáo</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Địa chỉ IP</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                      <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {auditLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md">{log.id}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                              {log.user.charAt(0)}
                            </div>
                            <span className="text-xs font-bold text-slate-700">{log.user}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-xs font-black text-slate-900">{log.reportName}</p>
                            <p className="text-[9px] text-slate-400 font-bold mt-0.5">Filter: {log.filters}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[10px] font-mono font-bold text-slate-500">{log.ip}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-[10px] font-bold text-slate-500">{log.timestamp}</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-[9px] font-black text-green-600 bg-green-50 px-2 py-1 rounded-md uppercase tracking-widest">
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-6"
            >
              <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">Cấu hình Gửi báo cáo Tự động</h3>
                    <p className="text-xs text-slate-500 font-bold">Thiết lập chu kỳ gửi báo cáo qua Email cho Lãnh đạo</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại báo cáo</label>
                      <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold">
                        <option>Báo cáo Tuân thủ Pháp lý</option>
                        <option>Hiệu suất AI OCR</option>
                        <option>Nhật ký Vận hành</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Chu kỳ gửi</label>
                      <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold">
                        <option>Hàng ngày (08:00 AM)</option>
                        <option>Hàng tuần (Thứ Hai)</option>
                        <option>Hàng tháng (Ngày 01)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh sách Email nhận (Phân cách bằng dấu phẩy)</label>
                    <textarea 
                      placeholder="ceo@kcn.vn, manager@kcn.vn..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold min-h-[80px]"
                    />
                  </div>

                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                    <AlertCircle size={16} className="text-amber-600 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <p className="text-[10px] text-amber-800 font-black uppercase tracking-widest">SMTP Fallback Active</p>
                      <p className="text-[10px] text-amber-700 font-bold leading-relaxed">
                        Hệ thống đã kích hoạt cơ chế Retry Queue. Nếu máy chủ Mail gặp sự cố, báo cáo sẽ được đưa vào hàng đợi thử lại thay vì hủy bỏ tác vụ.
                      </p>
                    </div>
                  </div>

                  <button className="w-full bg-blue-600 text-white py-4 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
                    Lưu cấu hình tự động
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 p-8 rounded-[32px] text-white space-y-8">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/10 text-blue-400 rounded-2xl flex items-center justify-center">
                    <Bell size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight">Thông báo & Cảnh báo</h3>
                    <p className="text-xs text-slate-400 font-bold">Giám sát trạng thái gửi báo cáo tự động</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { time: '10 phút trước', msg: 'Đã gửi thành công Báo cáo Tuân thủ Hàng ngày cho 3 lãnh đạo.', status: 'SUCCESS' },
                    { time: '08:00 AM', msg: 'Lỗi kết nối SMTP Server. Đã đẩy tác vụ vào Retry Queue (Lần 1).', status: 'RETRY' },
                    { time: 'Hôm qua', msg: 'Đã dọn dẹp 12 file báo cáo tạm (Tổng dung lượng: 45MB).', status: 'CLEANUP' },
                  ].map((item, idx) => (
                    <div key={idx} className="p-4 bg-white/5 rounded-2xl border border-white/10 flex items-start gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full mt-1.5 shrink-0",
                        item.status === 'SUCCESS' ? "bg-green-500" : item.status === 'RETRY' ? "bg-amber-500" : "bg-blue-500"
                      )} />
                      <div>
                        <p className="text-xs font-bold leading-relaxed">{item.msg}</p>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AIOCRAudit;
