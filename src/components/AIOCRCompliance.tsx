import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertTriangle, 
  Ticket, 
  Search, 
  Filter, 
  ChevronRight, 
  MoreVertical, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ShieldAlert,
  ExternalLink,
  Plus,
  History,
  MessageSquare,
  User,
  Building2,
  Calendar,
  ArrowRight,
  FileText,
  AlertCircle,
  Check,
  ChevronDown,
  MapPin,
  Hash
} from 'lucide-react';
import { ComplianceAlert, ComplianceTicket } from '../types';
import { MOCK_COMPLIANCE_ALERTS, MOCK_COMPLIANCE_TICKETS } from '../data/mockData';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';

interface AIOCRComplianceProps {
  alerts: ComplianceAlert[];
  setAlerts: React.Dispatch<React.SetStateAction<ComplianceAlert[]>>;
}

const AIOCRCompliance: React.FC<AIOCRComplianceProps> = ({ alerts: allAlerts, setAlerts }) => {
  const { user, logAudit } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'alerts' | 'tickets'>('alerts');
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [showIgnoreModal, setShowIgnoreModal] = useState<ComplianceAlert | null>(null);
  const [ignoreReason, setIgnoreReason] = useState('');
  const [showTicketModal, setShowTicketModal] = useState<ComplianceAlert | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  // Filter alerts based on dataScope (KCN)
  const filteredAlerts = useMemo(() => {
    let filtered = allAlerts.filter(alert => {
      // Data scope check
      if (user?.dataScope && user.dataScope !== 'all' && user.dataScope !== 'Toàn hệ thống') {
        const allowedScopes = Array.isArray(user.dataScope) ? user.dataScope : [user.dataScope];
        if (!allowedScopes.includes(alert.industrialZoneId)) return false;
      }

      const matchesSearch = 
        alert.enterpriseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.recordName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.recordCode.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;

      return matchesSearch && matchesSeverity && alert.status === 'OPEN';
    });

    // Prioritize CRITICAL alerts
    return filtered.sort((a, b) => {
      const severityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }, [allAlerts, searchQuery, severityFilter, user?.dataScope]);

  const filteredTickets = useMemo(() => {
    return MOCK_COMPLIANCE_TICKETS.filter(ticket => {
      return ticket.enterpriseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
             ticket.title.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [searchQuery]);

  const handleRunScan = () => {
    setIsScanning(true);
    setScanProgress(0);
    
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          toast.success('Đã hoàn tất quét tuân thủ hệ thống. Không phát hiện vi phạm mới.');
          return 100;
        }
        return prev + 5;
      });
    }, 200);

    logAudit('RUN_COMPLIANCE_SCAN', {
      timestamp: new Date().toISOString(),
      triggeredBy: user?.username
    });
  };

  const getSeverityStyles = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-50 text-red-600 border-red-100';
      case 'HIGH':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'MEDIUM':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const handleIgnoreAlert = () => {
    if (!showIgnoreModal) return;

    const isLeader = user?.role === 'Super Admin' || user?.role === 'Lãnh đạo';
    
    // Role-based restriction for CRITICAL alerts
    if (showIgnoreModal.severity === 'CRITICAL' && !isLeader) {
      toast.error('Chỉ Lãnh đạo mới có quyền bỏ qua cảnh báo CRITICAL');
      return;
    }

    if (showIgnoreModal.severity === 'CRITICAL' && !ignoreReason.trim()) {
      toast.error('Bắt buộc nhập lý do bỏ qua cảnh báo CRITICAL');
      return;
    }

    // Update alerts state
    setAlerts(prev => prev.map(a => a.id === showIgnoreModal.id ? { ...a, status: 'RESOLVED' } : a));

    // Log action (Audit Trail)
    logAudit('IGNORE_COMPLIANCE_ALERT', {
      alertId: showIgnoreModal.id,
      recordCode: showIgnoreModal.recordCode,
      severity: showIgnoreModal.severity,
      reason: ignoreReason || 'N/A',
      timestamp: new Date().toISOString(),
      ip: '14.232.x.x' // Mock IP as per requirement
    });

    toast.success('Đã bỏ qua cảnh báo tuân thủ');
    setShowIgnoreModal(null);
    setIgnoreReason('');
  };

  const handleCreateTicket = () => {
    if (!showTicketModal) return;

    // Log action (Audit Trail)
    logAudit('CREATE_COMPLIANCE_TICKET', {
      alertId: showTicketModal.id,
      recordCode: showTicketModal.recordCode,
      enterprise: showTicketModal.enterpriseName,
      severity: showTicketModal.severity,
      timestamp: new Date().toISOString(),
      ip: '14.232.x.x'
    });

    toast.success('Đã tạo ticket xử lý vi phạm (Epic 09)');
    setShowTicketModal(null);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Header & Sub-tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex p-1.5 bg-slate-100/80 backdrop-blur-sm rounded-[20px] w-fit border border-slate-200/50">
          <button
            onClick={() => setActiveSubTab('alerts')}
            className={`px-6 py-3 rounded-[14px] text-xs font-black transition-all flex items-center gap-2.5 ${
              activeSubTab === 'alerts' 
                ? 'bg-white text-blue-600 shadow-lg shadow-blue-500/5' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }`}
          >
            <AlertTriangle size={18} />
            CẢNH BÁO TUÂN THỦ
            {filteredAlerts.length > 0 && (
              <span className="w-6 h-6 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center shadow-md shadow-red-500/20 animate-pulse">
                {filteredAlerts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveSubTab('tickets')}
            className={`px-6 py-3 rounded-[14px] text-xs font-black transition-all flex items-center gap-2.5 ${
              activeSubTab === 'tickets' 
                ? 'bg-white text-blue-600 shadow-lg shadow-blue-500/5' 
                : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
            }`}
          >
            <Ticket size={18} />
            TICKET XỬ LÝ
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {activeSubTab === 'alerts' && (
            <button
              onClick={handleRunScan}
              disabled={isScanning}
              className={`px-6 py-3 rounded-[18px] text-xs font-black uppercase tracking-[0.05em] flex items-center gap-2.5 transition-all shadow-lg ${
                isScanning 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/10 hover:-translate-y-0.5 active:translate-y-0'
              }`}
            >
              <Clock size={18} className={isScanning ? 'animate-spin' : ''} />
              {isScanning ? `Đang quét ${scanProgress}%` : 'Quét tuân thủ'}
            </button>
          )}
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 pr-6 py-3 bg-white border border-slate-200 rounded-[18px] text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 w-64 font-bold transition-all placeholder:text-slate-400"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-[18px] text-xs font-black appearance-none focus:outline-none focus:ring-4 focus:ring-blue-500/5 transition-all cursor-pointer hover:border-slate-300 uppercase tracking-wider"
            >
              <option value="all">TẤT CẢ MỨC ĐỘ</option>
              <option value="CRITICAL">CRITICAL</option>
              <option value="HIGH">HIGH</option>
              <option value="MEDIUM">MEDIUM</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {isScanning && (
        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden shadow-inner">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${scanProgress}%` }}
            className="h-full bg-gradient-to-r from-blue-600 to-indigo-600"
          />
        </div>
      )}

      {/* Content Area */}
      <AnimatePresence mode="wait">
        {activeSubTab === 'alerts' ? (
          <motion.div
            key="alerts-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {filteredAlerts.length > 0 ? (
              filteredAlerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  layout
                  className="group relative bg-white border border-slate-100 rounded-[24px] p-6 shadow-sm hover:shadow-xl hover:shadow-slate-200/30 transition-all duration-300 flex gap-6"
                >
                  {/* Severity Bar */}
                  <div className={`absolute left-0 top-8 bottom-8 w-1.5 rounded-r-full ${
                    alert.severity === 'CRITICAL' ? 'bg-red-500' : 
                    alert.severity === 'HIGH' ? 'bg-amber-500' : 'bg-blue-500'
                  }`} />

                  <div className="flex-1 space-y-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.1em] ${getSeverityStyles(alert.severity)}`}>
                            {alert.severity}
                          </span>
                          <span className="flex items-center gap-1.5 text-slate-400 text-[10px] font-bold bg-slate-50 px-2.5 py-1 rounded-full">
                            <Calendar size={12} />
                            {new Date(alert.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
                          {alert.type}
                        </h3>
                      </div>
                      <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all">
                        <ShieldAlert size={24} />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Building2 size={10} /> Doanh nghiệp
                        </span>
                        <p className="text-sm font-bold text-slate-700 truncate">{alert.enterpriseName}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <FileText size={10} /> Tên hồ sơ
                        </span>
                        <p className="text-sm font-bold text-slate-700 truncate">{alert.recordName}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <MapPin size={10} /> Khu công nghiệp
                        </span>
                        <p className="text-sm font-bold text-slate-700">{alert.industrialZoneId}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Hash size={10} /> Mã hồ sơ
                        </span>
                        <p className="text-sm font-black text-blue-600 tracking-wider">{alert.recordCode}</p>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-50 flex items-center gap-3">
                      <button 
                        onClick={() => setShowTicketModal(alert)}
                        className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-[18px] text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/10 flex items-center justify-center gap-2 group/btn"
                      >
                        <Ticket size={18} className="group-hover/btn:rotate-12 transition-transform" />
                        Tạo Ticket
                      </button>
                      <button 
                        onClick={() => setShowIgnoreModal(alert)}
                        className="px-6 py-3 border border-slate-200 text-slate-500 rounded-[18px] text-xs font-black uppercase tracking-widest hover:bg-slate-50 hover:border-slate-300 transition-all"
                      >
                        Bỏ qua
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-20 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-[32px] border-2 border-dashed border-slate-100">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg mb-6">
                  <CheckCircle2 size={48} className="text-green-500 opacity-20" />
                </div>
                <p className="text-lg font-black text-slate-900 mb-1">Hệ thống an toàn</p>
                <p className="text-sm font-bold text-slate-400">Không có cảnh báo tuân thủ nào cần xử lý lúc này</p>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="tickets-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white border border-slate-100 rounded-[24px] overflow-hidden shadow-md shadow-slate-200/10"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100">
                    <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.1em]">Mã Ticket</th>
                    <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.1em]">Tiêu đề & Doanh nghiệp</th>
                    <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] text-center">Mức độ</th>
                    <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] text-center">Trạng thái</th>
                    <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.1em]">Ngày tạo</th>
                    <th className="px-5 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50/50 transition-all group">
                      <td className="px-5 py-4">
                        <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">{ticket.id}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div>
                          <p className="text-sm font-black text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors">{ticket.title}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{ticket.enterpriseName}</p>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest ${
                          ticket.priority === 'Khẩn cấp' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                        }`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-600 text-[9px] font-black rounded-lg border border-amber-100 shadow-sm">
                          {ticket.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-[11px] font-bold text-slate-500">
                          {new Date(ticket.createdAt).toLocaleDateString('vi-VN')}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-lg rounded-lg transition-all">
                          <ExternalLink size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ignore Alert Modal */}
      {showIgnoreModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.98, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100"
          >
            <div className="p-6">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-[16px] flex items-center justify-center mb-4 shadow-inner">
                <AlertTriangle size={24} />
              </div>
              <h2 className="text-xl font-black text-slate-900 mb-2 tracking-tight">Bỏ qua cảnh báo?</h2>
              <p className="text-xs text-slate-500 font-bold mb-6 leading-relaxed">
                Hành động này sẽ ẩn cảnh báo khỏi danh sách hiện hành. Nhật ký kiểm toán hệ thống sẽ ghi lại chi tiết thao tác này.
              </p>

              {showIgnoreModal.severity === 'CRITICAL' && (
                <div className="mb-6">
                  <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] mb-2">
                    Lý do bỏ qua (Bắt buộc cho CRITICAL)
                  </label>
                  <textarea 
                    value={ignoreReason}
                    onChange={(e) => setIgnoreReason(e.target.value)}
                    placeholder="Nhập lý do chi tiết..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-[14px] text-xs focus:outline-none focus:ring-4 focus:ring-blue-500/5 min-h-[100px] font-bold transition-all"
                  />
                </div>
              )}

              <div className="flex gap-2">
                <button 
                  onClick={() => { setShowIgnoreModal(null); setIgnoreReason(''); }}
                  className="flex-1 py-3 border border-slate-200 text-slate-500 rounded-[14px] text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={handleIgnoreAlert}
                  className="flex-1 py-3 bg-blue-600 text-white rounded-[14px] text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Create Ticket Modal (Simulated) */}
      {showTicketModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.98, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-xl overflow-hidden border border-slate-100"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shadow-inner">
                    <Ticket size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Tạo Ticket xử lý</h2>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-[0.1em] mt-0.5">Epic 09 - Compliance Engine</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowTicketModal(null)}
                  className="p-2 hover:bg-slate-100 rounded-lg transition-all group"
                >
                  <XCircle size={20} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1.5">Doanh nghiệp</label>
                    <div className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-900">
                      {showTicketModal.enterpriseName}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1.5">Mã hồ sơ</label>
                    <div className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-black text-blue-600 tracking-wider">
                      {showTicketModal.recordCode}
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1.5">Loại vi phạm</label>
                    <div className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-red-600">
                      {showTicketModal.type}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1.5">Mức độ ưu tiên</label>
                    <div className="px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-amber-600">
                      {showTicketModal.severity === 'CRITICAL' ? 'Khẩn cấp (P0)' : 'Cao (P1)'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-[0.1em] mb-1.5">Mô tả nội dung</label>
                <textarea 
                  defaultValue={showTicketModal.description}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-4 focus:ring-blue-500/5 min-h-[100px] font-bold transition-all"
                />
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowTicketModal(null)}
                  className="flex-1 py-3 border border-slate-200 text-slate-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={handleCreateTicket}
                  className="flex-[1.5] py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
                >
                  <Plus size={16} />
                  Gửi yêu cầu & Tạo Ticket
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AIOCRCompliance;
