import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Download, 
  Calendar, 
  Filter, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Mail, 
  MessageSquare, 
  Plus, 
  MoreVertical,
  Search,
  FileSpreadsheet,
  History,
  User,
  Globe,
  Zap,
  ArrowRight,
  X,
  Settings,
  Bell
} from 'lucide-react';
import { SafetyReport, ReportSchedule, ReportAuditLog, User as UserType } from '../types';
import { MOCK_REPORTS, MOCK_REPORT_SCHEDULES, MOCK_REPORT_AUDIT_LOGS } from '../data/monitoringData';
import { toast } from 'sonner';

interface SafetyReportsProps {
  user: UserType | null;
}

export const SafetyReports: React.FC<SafetyReportsProps> = ({ user }) => {
  const [activeSubTab, setActiveSubTab] = useState<'templates' | 'history' | 'schedules' | 'audit'>('templates');
  const [reports, setReports] = useState<SafetyReport[]>(MOCK_REPORTS);
  const [schedules, setSchedules] = useState<ReportSchedule[]>(MOCK_REPORT_SCHEDULES);
  const [auditLogs, setAuditLogs] = useState<ReportAuditLog[]>(MOCK_REPORT_AUDIT_LOGS);
  
  const [selectedTemplate, setSelectedTemplate] = useState<SafetyReport['type'] | null>(null);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'excel'>('pdf');
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ReportSchedule | null>(null);

  const isEnterprise = user?.role === 'enterprise_user';
  const isAdmin = user?.role === 'admin' || user?.role === 'can_bo' || user?.role === 'lanh_dao';

  // Massive Query Guard: Limit to 90 days
  const isRangeTooLarge = useMemo(() => {
    if (!dateRange.start || !dateRange.end) return false;
    const start = new Date(dateRange.start);
    const end = new Date(dateRange.end);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 90;
  }, [dateRange]);

  const handleExport = () => {
    if (!selectedTemplate || !dateRange.start || !dateRange.end) {
      toast.error("Thiếu thông tin", { description: "Vui lòng chọn mẫu báo cáo và khoảng thời gian." });
      return;
    }

    if (isRangeTooLarge) {
      toast.error("Massive Query Guard", { 
        description: "Khoảng thời gian vượt quá 90 ngày. Vui lòng rút ngắn để đảm bảo hiệu năng hệ thống." 
      });
      return;
    }

    setIsExporting(true);
    
    // 1. Immediate Audit Log Entry (Immutable)
    const newAuditLog: ReportAuditLog = {
      id: `alog-${Date.now()}`,
      userId: user?.id || 'unknown',
      userName: user?.fullName || 'Unknown',
      ipAddress: '192.168.1.45', // Simulated IP
      timestamp: new Date().toISOString(),
      action: 'export',
      reportName: `Báo cáo ${selectedTemplate}`,
      parameters: `startDate=${dateRange.start}, endDate=${dateRange.end}, format=${exportFormat}`,
      fileName: `Bao_cao_${selectedTemplate}_${Date.now()}.${exportFormat}`
    };
    setAuditLogs(prev => [newAuditLog, ...prev]);

    toast.info("Yêu cầu đã được tiếp nhận", {
      description: "Hệ thống đang tổng hợp dữ liệu bất đồng bộ. Bạn sẽ nhận được thông báo khi file sẵn sàng."
    });

    // 2. Simulate Async Processing
    setTimeout(() => {
      const newReport: SafetyReport = {
        id: `rep-${Date.now()}`,
        title: `Báo cáo ${selectedTemplate === 'incident' ? 'Sự cố' : selectedTemplate === 'prevention' ? 'Phòng ngừa' : 'Tuân thủ'} - ${new Date().toLocaleDateString('vi-VN')}`,
        type: selectedTemplate,
        format: exportFormat,
        createdAt: new Date().toISOString(),
        createdBy: user?.fullName || 'Unknown',
        enterpriseId: isEnterprise ? user?.enterpriseId : undefined,
        url: '#',
        filters: { startDate: dateRange.start, endDate: dateRange.end },
        status: 'ready',
        watermark: `Dữ liệu trích xuất bởi ${user?.fullName} - IP: 192.168.1.45 - ${new Date().toLocaleString('vi-VN')}`
      };

      setReports(prev => [newReport, ...prev]);
      setIsExporting(false);
      setSelectedTemplate(null);
      
      toast.success("Báo cáo đã sẵn sàng", {
        description: `File ${newReport.title} đã được lưu vào kho lưu trữ.`,
        action: {
          label: "Tải xuống",
          onClick: () => handleDownload(newReport)
        }
      });
    }, 4000);
  };

  const handleToggleScheduleStatus = (id: string) => {
    setSchedules(prev => prev.map(sch => {
      if (sch.id === id) {
        const newStatus = sch.status === 'active' ? 'paused' : 'active';
        toast.success(newStatus === 'active' ? "Đã kích hoạt lại lịch" : "Đã tạm dừng lịch", {
          description: `Lịch "${sch.title}" đã được ${newStatus === 'active' ? 'kích hoạt' : 'tạm dừng'}.`
        });
        
        // Log to audit trail
        const newAuditLog: ReportAuditLog = {
          id: `alog-${Date.now()}`,
          userId: user?.id || 'unknown',
          userName: user?.fullName || 'Unknown',
          ipAddress: '192.168.1.45',
          timestamp: new Date().toISOString(),
          action: 'export',
          reportName: `Cập nhật lịch: ${sch.title}`,
          parameters: `status=${newStatus}`,
          fileName: 'N/A'
        };
        setAuditLogs(logs => [newAuditLog, ...logs]);
        
        return { ...sch, status: newStatus };
      }
      return sch;
    }));
  };

  const handleDeleteSchedule = (id: string) => {
    const sch = schedules.find(s => s.id === id);
    if (!sch) return;

    setSchedules(prev => prev.filter(s => s.id !== id));
    toast.success("Đã xóa lịch gửi", { description: `Lịch "${sch.title}" đã được gỡ bỏ khỏi hệ thống.` });

    // Log to audit trail
    const newAuditLog: ReportAuditLog = {
      id: `alog-${Date.now()}`,
      userId: user?.id || 'unknown',
      userName: user?.fullName || 'Unknown',
      ipAddress: '192.168.1.45',
      timestamp: new Date().toISOString(),
      action: 'export',
      reportName: `Xóa lịch: ${sch.title}`,
      parameters: 'action=delete',
      fileName: 'N/A'
    };
    setAuditLogs(logs => [newAuditLog, ...logs]);
  };

  const handleSaveSchedule = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const title = formData.get('title') as string;
    const reportType = formData.get('reportType') as SafetyReport['type'];
    const frequency = formData.get('frequency') as 'weekly' | 'monthly';
    const format = formData.get('format') as 'pdf' | 'excel';
    const email = formData.get('email') as string;

    if (editingSchedule) {
      setSchedules(prev => prev.map(sch => {
        if (sch.id === editingSchedule.id) {
          return {
            ...sch,
            title,
            reportType,
            frequency,
            format,
            recipients: [{ type: 'email', address: email }]
          };
        }
        return sch;
      }));
      toast.success("Đã cập nhật lịch gửi");
    } else {
      const newSch: ReportSchedule = {
        id: `sch-${Date.now()}`,
        title,
        reportType,
        frequency,
        format,
        recipients: [{ type: 'email', address: email }],
        status: 'active',
        nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        retryCount: 0
      };
      setSchedules(prev => [...prev, newSch]);
      toast.success("Đã tạo lịch gửi mới");
    }

    setIsScheduleModalOpen(false);
    setEditingSchedule(null);
  };

  const renderScheduleModal = () => (
    <AnimatePresence>
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsScheduleModalOpen(false)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" 
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                {editingSchedule ? 'Chỉnh sửa lịch gửi' : 'Tạo lịch gửi mới'}
              </h3>
              <button 
                onClick={() => setIsScheduleModalOpen(false)}
                className="p-2 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <X size={20} className="text-slate-500" />
              </button>
            </div>
            
            <form onSubmit={handleSaveSchedule} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiêu đề lịch</label>
                <input 
                  name="title"
                  defaultValue={editingSchedule?.title || ''}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="VD: Báo cáo sự cố hàng tuần"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại báo cáo</label>
                <select 
                  name="reportType"
                  defaultValue={editingSchedule?.reportType || 'incident'}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="incident">Báo cáo Sự cố</option>
                  <option value="prevention">Báo cáo Phòng ngừa</option>
                  <option value="training">Báo cáo Huấn luyện</option>
                  <option value="compliance">Báo cáo Tuân thủ</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tần suất</label>
                  <select 
                    name="frequency"
                    defaultValue={editingSchedule?.frequency || 'weekly'}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  >
                    <option value="weekly">Hàng tuần</option>
                    <option value="monthly">Hàng tháng</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Định dạng</label>
                  <select 
                    name="format"
                    defaultValue={editingSchedule?.format || 'pdf'}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  >
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email người nhận</label>
                <input 
                  name="email"
                  type="email"
                  defaultValue={editingSchedule?.recipients[0]?.address || ''}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="example@company.com"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsScheduleModalOpen(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                >
                  Lưu cấu hình
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  const handleDownload = (report: SafetyReport) => {
    // Audit log for download
    const downloadLog: ReportAuditLog = {
      id: `alog-${Date.now()}`,
      userId: user?.id || 'unknown',
      userName: user?.fullName || 'Unknown',
      ipAddress: '192.168.1.45',
      timestamp: new Date().toISOString(),
      action: 'download',
      reportName: report.title,
      parameters: `id=${report.id}`,
      fileName: report.title + (report.format === 'pdf' ? '.pdf' : '.xlsx')
    };
    setAuditLogs(prev => [downloadLog, ...prev]);
    toast.success("Đang bắt đầu tải xuống...");
  };

  const templates = [
    { id: 'incident', title: 'Báo cáo Tổng hợp Sự cố', icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-50' },
    { id: 'prevention', title: 'Báo cáo Kiểm định & Phòng ngừa', icon: ShieldCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { id: 'training', title: 'Báo cáo Huấn luyện & Chứng chỉ', icon: CheckCircle2, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'compliance', title: 'Báo cáo Tuân thủ & Pháp lý', icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Sub-tabs Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveSubTab('templates')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'templates' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <FileText size={14} />
            MẪU BÁO CÁO & TRÍCH XUẤT
          </button>
          <button 
            onClick={() => setActiveSubTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'history' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Clock size={14} />
            LỊCH SỬ XUẤT FILE
          </button>
          <button 
            onClick={() => setActiveSubTab('schedules')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'schedules' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Calendar size={14} />
            LỊCH GỬI TỰ ĐỘNG
          </button>
          {isAdmin && (
            <button 
              onClick={() => setActiveSubTab('audit')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'audit' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <History size={14} />
              NHẬT KÝ KIỂM TOÁN
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeSubTab === 'templates' && (
            <motion.div 
              key="templates"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full"
            >
              {/* Template Selection */}
              <div className="lg:col-span-2 space-y-6 overflow-y-auto pr-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {templates.map(tmp => (
                    <button
                      key={tmp.id}
                      onClick={() => setSelectedTemplate(tmp.id as any)}
                      className={`p-6 rounded-2xl border-2 text-left transition-all group ${selectedTemplate === tmp.id ? 'border-blue-600 bg-blue-50/30' : 'border-slate-100 bg-white hover:border-blue-200'}`}
                    >
                      <div className={`p-3 rounded-xl ${tmp.bg} ${tmp.color} w-fit mb-4 group-hover:scale-110 transition-transform`}>
                        <tmp.icon size={24} />
                      </div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight mb-2">{tmp.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Tổng hợp dữ liệu {tmp.title.toLowerCase()} theo biểu mẫu chuẩn của Ban quản lý KCN.
                      </p>
                    </button>
                  ))}
                </div>

                {selectedTemplate && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">Cấu hình bộ lọc trích xuất</h3>
                      <span className="text-[10px] font-black text-blue-600 bg-blue-100 px-2 py-0.5 rounded uppercase">
                        {isEnterprise ? 'Dữ liệu Doanh nghiệp' : 'Dữ liệu Toàn khu'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Từ ngày</label>
                        <input 
                          type="date" 
                          value={dateRange.start}
                          onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Đến ngày</label>
                        <input 
                          type="date" 
                          value={dateRange.end}
                          onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                          className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>

                    {isRangeTooLarge && (
                      <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="text-red-600 mt-0.5" size={18} />
                        <div className="text-xs text-red-800 leading-relaxed">
                          <p className="font-bold mb-1 uppercase tracking-tight">Massive Query Guard Active</p>
                          Khoảng thời gian vượt quá 90 ngày. Để đảm bảo hiệu năng hệ thống và tránh timeout, vui lòng rút ngắn khoảng thời gian hoặc liên hệ quản trị viên để xuất dữ liệu lớn.
                        </div>
                      </div>
                    )}

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Định dạng file</label>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => setExportFormat('pdf')}
                          className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${exportFormat === 'pdf' ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-100 bg-white text-slate-500'}`}
                        >
                          <FileText size={18} />
                          <span className="text-xs font-black uppercase">PDF (Có Watermark)</span>
                        </button>
                        <button 
                          onClick={() => setExportFormat('excel')}
                          className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${exportFormat === 'excel' ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-slate-100 bg-white text-slate-500'}`}
                        >
                          <FileSpreadsheet size={18} />
                          <span className="text-xs font-black uppercase">Excel (Dữ liệu thô)</span>
                        </button>
                      </div>
                    </div>

                    <div className="pt-4 flex items-center justify-end gap-3">
                      <button 
                        onClick={() => setSelectedTemplate(null)}
                        className="px-6 py-3 text-xs font-black text-slate-500 hover:text-slate-700"
                      >
                        HỦY BỎ
                      </button>
                      <button 
                        onClick={handleExport}
                        disabled={isExporting || isRangeTooLarge}
                        className={`flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-black text-white transition-all shadow-lg ${isExporting || isRangeTooLarge ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-100'}`}
                      >
                        {isExporting ? (
                          <RotateCcw className="animate-spin" size={16} />
                        ) : (
                          <Download size={16} />
                        )}
                        {isExporting ? 'ĐANG XỬ LÝ...' : 'XUẤT BÁO CÁO'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Quick Stats / Info */}
              <div className="space-y-6">
                <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group">
                  <Globe className="absolute -right-4 -bottom-4 text-white/10 w-32 h-32 group-hover:scale-110 transition-transform" />
                  <h4 className="text-xs font-black mb-4 uppercase tracking-widest text-blue-400">Quy định trích xuất</h4>
                  <ul className="space-y-4 relative z-10">
                    <li className="flex items-start gap-3">
                      <div className="p-1.5 bg-blue-500/20 rounded-lg text-blue-400">
                        <ShieldCheck size={14} />
                      </div>
                      <p className="text-[10px] leading-relaxed opacity-80">Mọi hành vi xuất file đều được ghi vết kiểm toán (Audit Trail) bất biến phục vụ đối soát.</p>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="p-1.5 bg-emerald-500/20 rounded-lg text-emerald-400">
                        <Zap size={14} />
                      </div>
                      <p className="text-[10px] leading-relaxed opacity-80">Báo cáo PDF tự động đóng dấu Watermark định danh người xuất để ràng buộc trách nhiệm.</p>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="p-1.5 bg-orange-500/20 rounded-lg text-orange-400">
                        <AlertTriangle size={14} />
                      </div>
                      <p className="text-[10px] leading-relaxed opacity-80">Dữ liệu trích xuất tuân thủ nghiêm ngặt phân quyền (RBAC) của doanh nghiệp.</p>
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Hoạt động gần đây</h4>
                  <div className="space-y-4">
                    {auditLogs.slice(0, 3).map(log => (
                      <div key={log.id} className="flex items-start gap-3">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                          <User size={14} />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-slate-900">{log.userName}</p>
                          <p className="text-[10px] text-slate-500">{log.action === 'export' ? 'Đã xuất' : 'Đã tải'} {log.reportName}</p>
                          <p className="text-[9px] text-slate-400 mt-0.5">{new Date(log.timestamp).toLocaleString('vi-VN')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => setActiveSubTab('audit')}
                    className="w-full mt-4 py-2 text-[10px] font-black text-blue-600 hover:bg-blue-50 rounded-xl transition-all uppercase tracking-widest"
                  >
                    Xem tất cả nhật ký
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full"
            >
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Kho lưu trữ báo cáo đã xuất</h3>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">{reports.length} files</span>
              </div>
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white z-10">
                    <tr className="border-b border-slate-100">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Tên báo cáo</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Định dạng</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Người xuất</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Thời gian</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {reports.map(report => (
                      <tr key={report.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${report.format === 'pdf' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                              {report.format === 'pdf' ? <FileText size={16} /> : <FileSpreadsheet size={16} />}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900">{report.title}</p>
                              <p className="text-[10px] text-slate-400 font-medium">Bộ lọc: {report.filters.startDate} - {report.filters.endDate}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${report.format === 'pdf' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {report.format}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2 text-slate-600">
                            <User size={14} className="text-slate-400" />
                            <span className="text-xs font-medium">{report.createdBy}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500">
                          {new Date(report.createdAt).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => handleDownload(report)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          >
                            <Download size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'schedules' && (
            <motion.div 
              key="schedules"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full"
            >
              {/* Khung trái: Danh sách Lịch */}
              <div className="lg:col-span-8 space-y-4 overflow-y-auto pr-2">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Danh sách lịch đã cấu hình</h3>
                  <span className="text-[10px] font-bold text-slate-400">{schedules.length} lịch đang chạy</span>
                </div>
                {schedules.map(sch => (
                  <div key={sch.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-blue-200 transition-all group relative overflow-hidden">
                    {sch.status === 'active' && (
                      <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />
                    )}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${sch.status === 'active' ? 'bg-blue-50 text-blue-600' : sch.status === 'retry_dlq' ? 'bg-orange-50 text-orange-600' : 'bg-slate-100 text-slate-400'}`}>
                          <Calendar size={24} />
                        </div>
                        <div>
                          <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">{sch.title}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                              <Clock size={12} />
                              Tần suất: {sch.frequency === 'weekly' ? 'Hàng tuần' : 'Hàng tháng'}
                            </span>
                            <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1 uppercase">
                              <FileText size={12} />
                              Định dạng: {sch.format}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {sch.status === 'retry_dlq' && (
                          <div className="flex items-center gap-1.5 px-2 py-1 bg-orange-100 text-orange-600 rounded-lg text-[10px] font-black animate-pulse">
                            <RotateCcw size={12} />
                            RETRY DLQ (Lần {sch.retryCount})
                          </div>
                        )}
                        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-black ${sch.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${sch.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                          {sch.status === 'active' ? 'ĐANG HOẠT ĐỘNG' : 'TẠM DỪNG'}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-2 tracking-widest">Danh sách người nhận</p>
                        <div className="flex flex-wrap gap-2">
                          {sch.recipients.map((rec, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 shadow-sm">
                              {rec.type === 'email' ? <Mail size={10} className="text-blue-500" /> : <MessageSquare size={10} className="text-emerald-500" />}
                              {rec.address}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col justify-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Lần chạy tiếp theo</p>
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-blue-600" />
                          <p className="text-xs font-black text-slate-700">{new Date(sch.nextRun).toLocaleString('vi-VN')}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-50">
                      <button 
                        onClick={() => handleToggleScheduleStatus(sch.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black transition-all uppercase tracking-widest ${
                          sch.status === 'active' ? 'bg-orange-50 text-orange-600 hover:bg-orange-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                        }`}
                      >
                        <Zap size={12} />
                        {sch.status === 'active' ? 'Tạm dừng' : 'Kích hoạt'}
                      </button>
                      <button 
                        onClick={() => {
                          setEditingSchedule(sch);
                          setIsScheduleModalOpen(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 uppercase tracking-widest"
                      >
                        <Settings size={12} />
                        Chỉnh sửa
                      </button>
                      <button 
                        onClick={() => handleDeleteSchedule(sch.id)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black hover:bg-red-50 hover:text-red-600 transition-all uppercase tracking-widest"
                      >
                        <X size={12} />
                        Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Khung phải: Tạo mới & Thông tin */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight mb-4">Quản lý lịch gửi</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mb-6">
                    Thiết lập lịch gửi báo cáo tự động giúp tiết kiệm thời gian tổng hợp thủ công và đảm bảo tính kịp thời trong báo cáo thanh tra.
                  </p>
                  <button 
                    onClick={() => {
                      setEditingSchedule(null);
                      setIsScheduleModalOpen(true);
                    }}
                    className="w-full py-4 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2"
                  >
                    <Plus size={18} />
                    Tạo lịch gửi tự động
                  </button>
                </div>

                <div className="p-6 bg-orange-50 border border-orange-100 rounded-2xl relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 text-orange-200/50">
                    <RotateCcw size={80} />
                  </div>
                  <div className="flex items-center gap-2 text-orange-700 mb-3 relative z-10">
                    <Bell size={18} />
                    <span className="text-xs font-black uppercase tracking-widest">CƠ CHẾ RETRY & DLQ</span>
                  </div>
                  <div className="space-y-3 relative z-10">
                    <p className="text-[11px] text-orange-900 font-bold leading-relaxed">
                      Hệ thống đảm bảo tính tin cậy tuyệt đối trong việc gửi báo cáo:
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2 text-[10px] text-orange-800 opacity-90">
                        <div className="w-1 h-1 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                        Nếu API đối tác (Zalo/SendGrid) không phản hồi, hệ thống sẽ tự động thử lại (Retry) sau mỗi 15 phút.
                      </li>
                      <li className="flex items-start gap-2 text-[10px] text-orange-800 opacity-90">
                        <div className="w-1 h-1 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                        Sau 3 lần thử thất bại, tác vụ sẽ được đẩy vào Hàng đợi lỗi (Dead Letter Queue - DLQ).
                      </li>
                      <li className="flex items-start gap-2 text-[10px] text-orange-800 opacity-90">
                        <div className="w-1 h-1 rounded-full bg-orange-400 mt-1.5 shrink-0" />
                        Hệ thống sẽ bắn cảnh báo khẩn cấp lên Web Admin cho người quản trị xử lý thủ công.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'audit' && (
            <motion.div 
              key="audit"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full"
            >
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <History className="text-blue-600" size={18} />
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Nhật ký kiểm toán báo cáo (Immutable Audit Trail)</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                    <Filter size={16} />
                  </button>
                  <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                    <Download size={16} />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white z-10">
                    <tr className="border-b border-slate-100">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Thời gian</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Người thực hiện</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Hành động</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Đối tượng / File</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">IP Address</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {auditLogs.map(log => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-xs text-slate-500 font-medium">
                          {new Date(log.timestamp).toLocaleString('vi-VN')}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                              <User size={12} />
                            </div>
                            <span className="text-xs font-bold text-slate-900">{log.userName}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${log.action === 'export' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                            {log.action === 'export' ? 'XUẤT FILE' : 'TẢI FILE'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-xs font-bold text-slate-700">{log.reportName}</p>
                            <p className="text-[10px] text-slate-400 font-mono truncate max-w-xs">{log.fileName}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-400 font-mono">
                          {log.ipAddress}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {renderScheduleModal()}
    </div>
  );
};

const RotateCcw = ({ size, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
);
