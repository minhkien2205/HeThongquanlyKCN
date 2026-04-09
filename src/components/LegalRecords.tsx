import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileWarning,
  X,
  Upload,
  Eye,
  MoreVertical,
  Trash2,
  ChevronDown,
  Building2,
  Calendar,
  ShieldCheck,
  Zap,
  Maximize2,
  AlertCircle,
  Paperclip,
  Send,
  History,
  Image,
  Paperclip as PaperclipIcon
} from 'lucide-react';
import { LegalRecord, ComplianceRecord, ComplianceHistoryItem, Enterprise, IndustrialZone } from '../types';
import { MOCK_LEGAL_RECORDS, MOCK_COMPLIANCE_RECORDS, MOCK_ENTERPRISES, MOCK_ZONES } from '../data/mockData';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

const LICENSE_TYPES = [
  { code: 'IRC', name: 'Giấy chứng nhận đăng ký đầu tư', unique: true },
  { code: 'ERC', name: 'Giấy chứng nhận đăng ký doanh nghiệp', unique: true },
  { code: 'GPXD', name: 'Giấy phép Xây dựng', unique: false },
  { code: 'PCCC', name: 'Giấy phép Phòng cháy chữa cháy', unique: false },
  { code: 'ĐTM', name: 'Đánh giá tác động môi trường', unique: false },
  { code: 'GPX', name: 'Giấy phép Xả thải', unique: false },
];

export const LegalRecords: React.FC = () => {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<'licenses' | 'compliance'>('licenses');
  const [records, setRecords] = useState<LegalRecord[]>(MOCK_LEGAL_RECORDS);
  const [complianceRecords, setComplianceRecords] = useState<ComplianceRecord[]>(MOCK_COMPLIANCE_RECORDS);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    zone: 'all'
  });
  const [complianceSearchTerm, setComplianceSearchTerm] = useState('');
  const [complianceFilters, setComplianceFilters] = useState({
    status: 'all',
    type: 'all',
    severity: 'all'
  });
  const [showComplianceFilters, setShowComplianceFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedComplianceRecord, setSelectedComplianceRecord] = useState<ComplianceRecord | null>(null);
  const [showComplianceDrawer, setShowComplianceDrawer] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string, type: 'legal' | 'compliance', name: string } | null>(null);

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;

    if (deleteConfirm.type === 'legal') {
      setRecords(prev => prev.filter(r => r.id !== deleteConfirm.id));
      toast.success('Đã xóa hồ sơ pháp lý thành công');
    } else {
      setComplianceRecords(prev => prev.filter(r => r.id !== deleteConfirm.id));
      toast.success('Đã xóa báo cáo tuân thủ thành công');
    }
    setDeleteConfirm(null);
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = records.length;
    const expiring = records.filter(r => r.status === 'expiring').length;
    const expired = records.filter(r => r.status === 'expired').length;
    const valid = records.filter(r => r.status === 'valid').length;
    const complianceRate = total > 0 ? Math.round((valid / total) * 100) : 0;

    return {
      total,
      expiring,
      expired,
      complianceRate
    };
  }, [records]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return records.filter(record => {
      const matchesSearch = 
        record.enterpriseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.industrialZoneName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.number.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filters.status === 'all' || record.status === filters.status;
      const matchesType = filters.type === 'all' || record.type === filters.type;
      const matchesZone = filters.zone === 'all' || record.industrialZoneId === filters.zone;

      return matchesSearch && matchesStatus && matchesType && matchesZone;
    });
  }, [records, searchTerm, filters]);

  // Filtered compliance records
  const filteredComplianceRecords = useMemo(() => {
    return complianceRecords.filter(record => {
      const matchesSearch = 
        record.enterpriseName.toLowerCase().includes(complianceSearchTerm.toLowerCase()) ||
        record.industrialZoneName.toLowerCase().includes(complianceSearchTerm.toLowerCase()) ||
        record.reportName.toLowerCase().includes(complianceSearchTerm.toLowerCase()) ||
        (record.content && record.content.toLowerCase().includes(complianceSearchTerm.toLowerCase()));
      
      const matchesStatus = complianceFilters.status === 'all' || record.status === complianceFilters.status;
      const matchesType = complianceFilters.type === 'all' || record.reportType === complianceFilters.type;
      const matchesSeverity = complianceFilters.severity === 'all' || record.severity === complianceFilters.severity;

      return matchesSearch && matchesStatus && matchesType && matchesSeverity;
    });
  }, [complianceRecords, complianceSearchTerm, complianceFilters]);

  const handleUpdateComplianceStatus = (id: string, newStatus: ComplianceRecord['status'], reason?: string) => {
    const record = complianceRecords.find(r => r.id === id);
    if (!record) return;

    const oldStatus = record.status;
    const historyItem: ComplianceHistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      action: `Thay đổi trạng thái: ${newStatus}`,
      userName: user?.name || 'Hệ thống',
      userRole: user?.role || 'Hệ thống',
      content: reason || `Trạng thái hồ sơ được cập nhật thành ${newStatus}`,
      type: 'status_change'
    };

    setComplianceRecords(prev => prev.map(r => r.id === id ? { 
      ...r, 
      status: newStatus, 
      updatedAt: new Date().toISOString(),
      history: [...(r.history || []), historyItem]
    } : r));
    
    toast.success(`Đã cập nhật trạng thái hồ sơ sang: ${newStatus === 'closed' ? 'Đã đóng' : newStatus}`);

    // Audit Log
    console.log('Audit Log:', {
      user: user?.username,
      action: `Cập nhật trạng thái hồ sơ tuân thủ ${id}`,
      timestamp: new Date().toISOString(),
      oldData: { status: oldStatus },
      newData: { status: newStatus, reason },
      ipAddress: '192.168.1.1', // Simulated
      recordId: id,
      module: 'LegalRecords'
    });
  };

  const handleAddComplianceHistory = (id: string, content: string) => {
    const historyItem: ComplianceHistoryItem = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      action: 'Cập nhật tiến độ',
      userName: user?.name || 'Hệ thống',
      userRole: user?.role || 'Hệ thống',
      content,
      type: 'update'
    };

    setComplianceRecords(prev => prev.map(r => r.id === id ? { 
      ...r, 
      updatedAt: new Date().toISOString(),
      history: [...(r.history || []), historyItem]
    } : r));

    // Audit Log
    console.log('Audit Log:', {
      user: user?.username,
      action: `Cập nhật tiến độ hồ sơ tuân thủ ${id}`,
      timestamp: new Date().toISOString(),
      details: content,
      ipAddress: '192.168.1.1', // Simulated
      recordId: id,
      module: 'LegalRecords'
    });
  };

  const canUpdateCompliance = useMemo(() => {
    if (!user) return false;
    const allowedRoles = ['Lãnh đạo', 'Thanh tra/kiểm tra', 'Super Admin'];
    const isSpecialist = user.role === 'Chuyên viên chuyên ngành' && (user.position?.includes('Môi trường') || user.position?.includes('Thanh tra'));
    return allowedRoles.includes(user.role) || !!isSpecialist;
  }, [user]);

  const handleExport = async () => {
    setIsExporting(true);
    toast.info('Đang chuẩn bị dữ liệu báo cáo...');
    
    // Simulate large data processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    if (filteredRecords.length > 100) { // Simulate "large" for demo
      toast.success('Báo cáo đang được trích xuất ngầm. Hệ thống sẽ gửi file qua Notification/Email khi hoàn tất.');
    } else {
      toast.success('Đã xuất báo cáo thành công (Excel)');
    }
    
    // Audit Log simulation
    console.log('Audit Log:', {
      user: user?.username,
      action: 'Xuất danh sách hồ sơ pháp lý',
      timestamp: new Date().toISOString(),
      recordCount: filteredRecords.length
    });
    
    setIsExporting(false);
  };

  const handleDeleteLegalRecord = (id: string, name: string) => {
    setDeleteConfirm({ id, type: 'legal', name });
  };

  const handleDeleteComplianceRecord = (id: string, name: string) => {
    setDeleteConfirm({ id, type: 'compliance', name });
  };

  const handleDownload = (record: LegalRecord) => {
    toast.success(`Đang tải tệp: ${record.number || record.type}`);
    // Audit Log simulation
    console.log('Audit Log:', {
      user: user?.username,
      action: 'Tải tệp đính kèm hồ sơ pháp lý',
      recordId: record.id,
      fileName: record.fileUrl,
      timestamp: new Date().toISOString()
    });
  };

  return (
    <div className="space-y-6 pb-10 px-4 md:px-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-slate-900 tracking-tighter font-verdana not-italic">Hồ sơ Pháp lý</h1>
          <p className="text-slate-500 text-sm font-medium">Quản lý kho giấy phép và hồ sơ tuân thủ toàn Khu công nghiệp</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all font-bold text-xs shadow-sm hover:shadow-md"
          >
            <Download size={16} />
            <span>Xuất báo cáo</span>
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 font-bold text-xs"
          >
            <Plus size={16} />
            <span>Thêm hồ sơ</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100/80 backdrop-blur-sm rounded-2xl w-fit border border-slate-200 shadow-inner mt-2">
        <button
          onClick={() => setActiveSubTab('licenses')}
          className={`flex items-center gap-3 px-6 py-2 rounded-xl text-xs font-black transition-all ${
            activeSubTab === 'licenses' 
              ? 'bg-white text-blue-600 shadow-sm scale-[1.01]' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
          }`}
        >
          <FileText size={16} />
          Giấy phép
        </button>
        <button
          onClick={() => setActiveSubTab('compliance')}
          className={`flex items-center gap-3 px-6 py-2 rounded-xl text-xs font-black transition-all ${
            activeSubTab === 'compliance' 
              ? 'bg-white text-blue-600 shadow-sm scale-[1.01]' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
          }`}
        >
          <ShieldCheck size={16} />
          Hồ sơ tuân thủ
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'licenses' ? (
          <motion.div
            key="licenses-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard 
                title="Tổng số giấy phép" 
                value={stats.total} 
                icon={<FileText className="text-blue-600" />} 
                color="blue"
              />
              <StatCard 
                title="Sắp hết hạn" 
                value={stats.expiring} 
                icon={<Clock className="text-amber-600" />} 
                color="amber"
                subtitle="Trong 30 ngày tới"
              />
              <StatCard 
                title="Vi phạm chưa xử lý" 
                value={stats.expired} 
                icon={<AlertTriangle className="text-red-600" />} 
                color="red"
                subtitle="Cần rà soát ngay"
              />
              <StatCard 
                title="Tỷ lệ tuân thủ" 
                value={`${stats.complianceRate}%`} 
                icon={<ShieldCheck className="text-emerald-600" />} 
                color="emerald"
              />
            </div>

            {/* Search & Filters */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text"
                    placeholder="Tìm kiếm Tên Doanh nghiệp, KCN, Số hiệu..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  />
                </div>
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl transition-all font-black text-xs ${showFilters ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <Filter size={16} />
                  <span>Bộ lọc nâng cao</span>
                  <ChevronDown size={14} className={`transition-transform duration-300 ${showFilters ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <AnimatePresence>
                {showFilters && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trạng thái</label>
                        <select 
                          value={filters.status}
                          onChange={(e) => setFilters({...filters, status: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                        >
                          <option value="all">Tất cả trạng thái</option>
                          <option value="valid">Hiệu lực</option>
                          <option value="expiring">Sắp hết hạn</option>
                          <option value="expired">Hết hạn</option>
                          <option value="missing">Thiếu</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loại giấy phép</label>
                        <select 
                          value={filters.type}
                          onChange={(e) => setFilters({...filters, type: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                        >
                          <option value="all">Tất cả loại</option>
                          {LICENSE_TYPES.map(t => (
                            <option key={t.code} value={t.code}>{t.code} - {t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Khu công nghiệp</label>
                        <select 
                          value={filters.zone}
                          onChange={(e) => setFilters({...filters, zone: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                        >
                          <option value="all">Tất cả KCN</option>
                          {MOCK_ZONES.map(z => (
                            <option key={z.id} value={z.id}>{z.ten_kcn}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-200">
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại giấy phép</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khu công nghiệp</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Ngày cấp</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Trạng thái</th>
                      <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRecords.length > 0 ? (
                      filteredRecords.map((record) => (
                        <tr key={record.id} className="hover:bg-slate-50/80 transition-all group">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-5">
                              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xs shadow-sm transition-transform group-hover:scale-110 duration-300 ${getTypeStyles(record.type)}`}>
                                {record.type}
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-900 leading-tight">{record.typeName}</p>
                                <p className="text-[11px] text-slate-400 font-bold mt-1 uppercase tracking-wider">{record.number || 'Chưa cập nhật'}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                                <Building2 size={18} />
                              </div>
                              <span className="text-sm text-slate-700 font-black">{record.enterpriseName}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-sm text-slate-500 font-bold">{record.industrialZoneName}</span>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <span className="text-sm text-slate-500 font-black">{record.issueDate ? formatDate(record.issueDate) : '-'}</span>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <StatusBadge status={record.status} />
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex items-center justify-end gap-2">
                              {record.fileUrl && (
                                <button 
                                  onClick={() => handleDownload(record)}
                                  className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all shadow-sm hover:shadow-md"
                                  title="Tải tệp đính kèm"
                                >
                                  <Download size={20} />
                                </button>
                              )}
                              <button 
                                onClick={() => handleDeleteLegalRecord(record.id, record.type)}
                                className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all shadow-sm hover:shadow-md"
                                title="Xóa hồ sơ"
                              >
                                <Trash2 size={20} />
                              </button>
                              <button className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-all">
                                <MoreVertical size={20} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-8 py-24 text-center">
                          <div className="flex flex-col items-center gap-6">
                            <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200">
                              <Search size={48} />
                            </div>
                            <div className="space-y-2">
                              <p className="text-slate-900 font-black text-2xl tracking-tighter">Không tìm thấy thông tin</p>
                              <p className="text-slate-400 text-base font-medium">Vui lòng thử lại với từ khóa hoặc bộ lọc khác</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="compliance-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* Compliance Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard 
                title="Báo cáo đã nộp" 
                value={complianceRecords.filter(r => r.status === 'submitted').length} 
                icon={<CheckCircle2 className="text-emerald-600" />} 
                color="emerald"
              />
              <StatCard 
                title="Chưa khắc phục" 
                value={complianceRecords.filter(r => r.status === 'pending').length} 
                icon={<Clock className="text-blue-600" />} 
                color="blue"
              />
              <StatCard 
                title="Quá hạn nộp" 
                value={complianceRecords.filter(r => r.status === 'overdue').length} 
                icon={<AlertTriangle className="text-red-600" />} 
                color="red"
                subtitle="Cần đôn đốc ngay"
              />
              <StatCard 
                title="Yêu cầu sửa đổi" 
                value={complianceRecords.filter(r => r.status === 'rejected').length} 
                icon={<FileWarning className="text-amber-600" />} 
                color="amber"
              />
            </div>

            {/* Compliance Search & Filters */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text"
                    placeholder="Tìm kiếm Tên Doanh nghiệp, Nội dung vi phạm..."
                    value={complianceSearchTerm}
                    onChange={(e) => setComplianceSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  />
                </div>
                <button 
                  onClick={() => setShowComplianceFilters(!showComplianceFilters)}
                  className={`flex items-center gap-2 px-4 py-2.5 border rounded-xl transition-all font-black text-xs ${showComplianceFilters ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  <Filter size={16} />
                  <span>Bộ lọc nâng cao</span>
                  <ChevronDown size={14} className={`transition-transform duration-300 ${showComplianceFilters ? 'rotate-180' : ''}`} />
                </button>
              </div>

              <AnimatePresence>
                {showComplianceFilters && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-6 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Trạng thái</label>
                        <select 
                          value={complianceFilters.status}
                          onChange={(e) => setComplianceFilters({...complianceFilters, status: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                        >
                          <option value="all">Tất cả trạng thái</option>
                          <option value="pending">Chưa khắc phục</option>
                          <option value="remedied">Khắc phục xong</option>
                          <option value="closed">Đã đóng</option>
                          <option value="overdue">Quá hạn</option>
                          <option value="submitted">Đã nộp</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loại hồ sơ</label>
                        <select 
                          value={complianceFilters.type}
                          onChange={(e) => setComplianceFilters({...complianceFilters, type: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                        >
                          <option value="all">Tất cả loại</option>
                          <option value="environment">Môi trường</option>
                          <option value="labor">Lao động</option>
                          <option value="fire_safety">PCCC</option>
                          <option value="investment">Đầu tư</option>
                          <option value="violation">Vi phạm</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mức độ</label>
                        <select 
                          value={complianceFilters.severity}
                          onChange={(e) => setComplianceFilters({...complianceFilters, severity: e.target.value})}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
                        >
                          <option value="all">Tất cả mức độ</option>
                          <option value="low">Thấp</option>
                          <option value="medium">Trung bình</option>
                          <option value="high">Nghiêm trọng</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Compliance Grid */}
            {filteredComplianceRecords.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredComplianceRecords.map((record) => (
                  <ComplianceCard 
                    key={record.id} 
                    record={record} 
                    onDelete={handleDeleteComplianceRecord}
                    onUpdateStatus={handleUpdateComplianceStatus}
                    onViewDetails={(rec) => {
                      setSelectedComplianceRecord(rec);
                      setShowComplianceDrawer(true);
                    }}
                    canUpdateStatus={canUpdateCompliance}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-[2.5rem] border border-slate-200 p-24 text-center">
                <div className="flex flex-col items-center gap-6">
                  <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center text-slate-200">
                    <ShieldCheck size={48} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-slate-900 font-black text-2xl tracking-tighter">Hiện tại toàn khu không có hồ sơ vi phạm nào cần xử lý.</p>
                    <p className="text-slate-400 text-base font-medium">Hệ thống sẽ tự động cập nhật khi có dữ liệu mới từ Cronjob hoặc Thanh tra.</p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

      </AnimatePresence>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <AddRecordModal 
            onClose={() => setShowAddModal(false)} 
            onSave={(newRecord) => {
              setRecords([newRecord, ...records]);
              setShowAddModal(false);
              toast.success('Đã tạo hồ sơ mới thành công');
            }}
            existingRecords={records}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-3 tracking-tight">
                  <AlertTriangle size={20} className="text-red-500" />
                  Xác nhận xóa
                </h3>
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-900"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                  <Trash2 size={32} className="text-red-500" />
                </div>
                <div className="space-y-2">
                  <p className="text-slate-500 font-medium text-sm">
                    Bạn có chắc chắn muốn xóa {deleteConfirm.type === 'legal' ? 'hồ sơ pháp lý' : 'báo cáo tuân thủ'}:
                  </p>
                  <p className="font-black text-slate-900 text-lg tracking-tight leading-tight">
                    {deleteConfirm.name}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                    Hành động này không thể hoàn tác
                  </p>
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-black hover:bg-slate-50 transition-all active:scale-95"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={handleConfirmDelete}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-black hover:bg-red-700 shadow-xl shadow-red-200 transition-all active:scale-95"
                >
                  Đồng ý xóa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Compliance Detail Drawer */}
      <ComplianceDetailDrawer 
        record={selectedComplianceRecord}
        isOpen={showComplianceDrawer}
        onClose={() => setShowComplianceDrawer(false)}
        onUpdateStatus={handleUpdateComplianceStatus}
        onAddHistory={handleAddComplianceHistory}
        canUpdate={canUpdateCompliance}
      />
    </div>
  );
};

const ComplianceCard: React.FC<{ 
  record: ComplianceRecord, 
  onDelete: (id: string, name: string) => void,
  onUpdateStatus: (id: string, newStatus: ComplianceRecord['status']) => void,
  onViewDetails: (record: ComplianceRecord) => void,
  canUpdateStatus: boolean
}> = ({ 
  record, 
  onDelete, 
  onUpdateStatus,
  onViewDetails,
  canUpdateStatus 
}) => {
  const severityColors = {
    low: 'bg-blue-50 text-blue-600 border-blue-100',
    medium: 'bg-amber-50 text-amber-600 border-amber-100',
    high: 'bg-red-50 text-red-600 border-red-100',
  };

  return (
    <motion.div 
      layout
      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group"
    >
      {/* Header */}
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${getComplianceTypeStyles(record.reportType)}`}>
            {getComplianceIcon(record.reportType)}
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-900 leading-tight line-clamp-1">{record.reportName}</h4>
            <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase tracking-wider">
              {record.period || formatDate(record.createdAt)}
            </p>
          </div>
        </div>
        <ComplianceStatusBadge status={record.status} />
      </div>

      {/* Content */}
      <div className="px-4 pb-4 flex-1 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
            <Building2 size={14} />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-700 font-black leading-tight">{record.enterpriseName}</span>
            <span className="text-[10px] text-slate-400 font-medium">{record.industrialZoneName}</span>
          </div>
        </div>

        {record.content && (
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs text-slate-600 font-medium leading-relaxed line-clamp-2 italic">
              "{record.content}"
            </p>
          </div>
        )}

        {record.severity && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mức độ:</span>
            <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${severityColors[record.severity]}`}>
              {record.severity === 'high' ? 'Nghiêm trọng' : record.severity === 'medium' ? 'Trung bình' : 'Thấp'}
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Hạn khắc phục</span>
          <span className={`text-xs font-black ${record.status === 'overdue' ? 'text-red-600' : 'text-slate-700'}`}>
            {record.remediationDeadline ? formatDate(record.remediationDeadline) : (record.deadline ? formatDate(record.deadline) : 'N/A')}
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          {canUpdateStatus && record.status === 'pending' && (
            <button 
              onClick={() => onUpdateStatus(record.id, 'closed')}
              className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
              title="Đóng hồ sơ / Khắc phục xong"
            >
              <CheckCircle2 size={16} />
            </button>
          )}
          <button 
            onClick={() => onViewDetails(record)}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            title="Xem chi tiết"
          >
            <Eye size={16} />
          </button>
          <button 
            onClick={() => onDelete(record.id, record.reportName)}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const ComplianceDetailDrawer: React.FC<{
  record: ComplianceRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: ComplianceRecord['status'], reason: string) => void;
  onAddHistory: (id: string, content: string, files?: File[]) => void;
  canUpdate: boolean;
}> = ({ record, isOpen, onClose, onUpdateStatus, onAddHistory, canUpdate }) => {
  const [updateContent, setUpdateContent] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [closeReason, setCloseReason] = useState('');
  const [showLightbox, setShowLightbox] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);

  if (!record) return null;

  const isOverdue = record.remediationDeadline && new Date(record.remediationDeadline) < new Date() && record.status !== 'closed';

  const handleSendUpdate = () => {
    if (!updateContent.trim()) return;
    onAddHistory(record.id, updateContent);
    setUpdateContent('');
    toast.success('Đã gửi cập nhật tiến độ');
  };

  const handleCloseRecord = async () => {
    if (!closeReason.trim()) {
      toast.error('Vui lòng nhập lý do/kết luận trước khi đóng hồ sơ');
      return;
    }

    setIsSigning(true);
    toast.info('Đang kết nối với Gateway Ký số (SmartCA)...');

    // Simulate signing process
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate a random error for demonstration (10% chance)
    if (Math.random() < 0.1) {
      toast.error('Chữ ký số không hợp lệ hoặc đã hết hạn. Hồ sơ chưa được đóng.');
      setIsSigning(false);
      return;
    }

    onUpdateStatus(record.id, 'closed', closeReason);
    setIsSigning(false);
    setIsClosing(false);
    setCloseReason('');
    toast.success('Hồ sơ đã được đóng và ký số thành công');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl max-h-[90vh] bg-white shadow-2xl z-[101] flex flex-col rounded-[2.5rem] overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${getComplianceTypeStyles(record.reportType)}`}>
                  {getComplianceIcon(record.reportType)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">{record.reportName}</h2>
                    <ComplianceStatusBadge status={record.status} />
                  </div>
                  <p className="text-sm text-slate-500 font-bold">Mã hồ sơ: {record.recordCode || 'N/A'}</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full hover:bg-white hover:shadow-md flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              {/* Basic Info */}
              <section className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</span>
                  <p className="text-sm font-black text-slate-900">{record.enterpriseName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Khu công nghiệp</span>
                  <p className="text-sm font-black text-slate-900">{record.industrialZoneName}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày lập biên bản</span>
                  <p className="text-sm font-black text-slate-900">{formatDate(record.createdAt)}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hạn khắc phục</span>
                  <p className={`text-sm font-black ${isOverdue ? 'text-red-600' : 'text-slate-900'}`}>
                    {record.remediationDeadline ? formatDate(record.remediationDeadline) : 'N/A'}
                  </p>
                </div>
              </section>

              {/* Evidence Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 text-slate-900">
                  <FileText size={18} className="text-blue-600" />
                  <h3 className="font-black text-base tracking-tight">Minh chứng Vi phạm & Hình ảnh hiện trường</h3>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  {/* Report Scan */}
                  {record.reportScanUrl && (
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="text-xs font-black text-slate-900">Biên bản làm việc (Bản scan)</p>
                          <p className="text-[10px] text-slate-400 font-bold">PDF • 2.4 MB</p>
                        </div>
                      </div>
                      <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-white hover:shadow-sm rounded-lg transition-all">
                        <Download size={18} />
                      </button>
                    </div>
                  )}

                  {/* Photo Grid */}
                  {record.evidencePhotos && record.evidencePhotos.length > 0 && (
                    <div className="grid grid-cols-3 gap-3">
                      {record.evidencePhotos.map((photo, idx) => (
                        <div 
                          key={idx}
                          className="aspect-video rounded-xl overflow-hidden border border-slate-200 relative group cursor-pointer"
                          onClick={() => setShowLightbox(photo)}
                        >
                          <img 
                            src={photo} 
                            alt={`Evidence ${idx + 1}`} 
                            className="w-full h-full object-cover transition-transform group-hover:scale-110"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-all flex items-center justify-center">
                            <Maximize2 size={20} className="text-white opacity-0 group-hover:opacity-100 transition-all" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* Timeline Section */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 text-slate-900">
                  <History size={18} className="text-blue-600" />
                  <h3 className="font-black text-base tracking-tight">Lịch sử xử lý & Cập nhật Khắc phục</h3>
                </div>

                <div className="relative pl-8 space-y-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                  {/* Overdue Alert */}
                  {isOverdue && (
                    <div className="relative">
                      <div className="absolute -left-[31px] top-0 w-6 h-6 rounded-full bg-red-100 border-4 border-white flex items-center justify-center text-red-600 z-10">
                        <AlertCircle size={12} />
                      </div>
                      <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                        <p className="text-xs font-black text-red-600">CẢNH BÁO HỆ THỐNG</p>
                        <p className="text-xs text-red-700 font-medium mt-1">
                          Đã quá hạn khắc phục. Đề xuất kiểm tra lại hoặc áp dụng biện pháp chế tài.
                        </p>
                        <p className="text-[10px] text-red-400 font-bold mt-2 uppercase tracking-widest">Tự động tạo bởi hệ thống</p>
                      </div>
                    </div>
                  )}

                  {/* History Items */}
                  {record.history?.map((item) => (
                    <div key={item.id} className="relative">
                      <div className={`absolute -left-[31px] top-0 w-6 h-6 rounded-full border-4 border-white flex items-center justify-center text-white z-10 ${
                        item.type === 'status_change' ? 'bg-blue-500' : 
                        item.type === 'remediation' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`}>
                        {item.type === 'status_change' ? <ShieldCheck size={12} /> : 
                         item.type === 'remediation' ? <CheckCircle2 size={12} /> : <History size={12} />}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-black text-slate-900">{item.action}</p>
                          <span className="text-[10px] text-slate-400 font-bold">{formatDate(item.timestamp)}</span>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <p className="text-xs text-slate-600 font-medium leading-relaxed">{item.content}</p>
                          {item.attachments && item.attachments.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {item.attachments.map(att => (
                                <div key={att.id} className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 flex items-center gap-2 text-[10px] font-black text-slate-600">
                                  {att.type === 'image' ? <Image size={12} /> : <FileText size={12} />}
                                  {att.name}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold">Thực hiện bởi: {item.userName} ({item.userRole})</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Update Input (RBAC Protected) */}
                {canUpdate && record.status !== 'closed' && (
                  <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-blue-600 uppercase tracking-widest ml-1">Cập nhật tiến độ</label>
                      <textarea 
                        value={updateContent}
                        onChange={(e) => setUpdateContent(e.target.value)}
                        placeholder="Nhập nội dung báo cáo tiến độ hoặc kết luận kiểm tra..."
                        className="w-full px-4 py-3 bg-white border border-blue-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all min-h-[100px] resize-none"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <button className="flex items-center gap-2 px-4 py-2 bg-white border border-blue-200 text-blue-600 font-black text-xs rounded-xl hover:bg-blue-50 transition-all">
                        <PaperclipIcon size={14} />
                        Đính kèm file
                      </button>
                      <button 
                        onClick={handleSendUpdate}
                        disabled={!updateContent.trim()}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white font-black text-xs rounded-xl hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/20"
                      >
                        <Send size={14} />
                        Gửi cập nhật
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </div>

            {/* Footer Actions */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
              {canUpdate && record.status !== 'closed' && (
                <>
                  {isClosing ? (
                    <div className="flex-1 flex items-center gap-3">
                      <input 
                        type="text"
                        value={closeReason}
                        onChange={(e) => setCloseReason(e.target.value)}
                        placeholder="Nhập lý do/kết luận đóng hồ sơ..."
                        className="flex-1 px-4 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all"
                      />
                      <button 
                        onClick={() => setIsClosing(false)}
                        className="px-4 py-2 text-slate-500 font-black text-xs"
                      >
                        Hủy
                      </button>
                      <button 
                        onClick={handleCloseRecord}
                        disabled={isSigning}
                        className="px-6 py-2 bg-emerald-600 text-white font-black text-xs rounded-xl hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                      >
                        {isSigning ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <ShieldCheck size={14} />
                        )}
                        KÝ SỐ & ĐÓNG HỒ SƠ
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setIsClosing(true)}
                      className="px-8 py-3 bg-emerald-600 text-white font-black text-sm rounded-2xl hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-xl shadow-emerald-500/20"
                    >
                      <CheckCircle2 size={18} />
                      ĐÁNH GIÁ ĐẠT & ĐÓNG HỒ SƠ
                    </button>
                  )}
                </>
              )}
            </div>
          </motion.div>

          {/* Lightbox */}
          <AnimatePresence>
            {showLightbox && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-slate-900/90 z-[200] flex items-center justify-center p-10"
                onClick={() => setShowLightbox(null)}
              >
                <button className="absolute top-10 right-10 text-white/60 hover:text-white transition-all">
                  <X size={32} />
                </button>
                <img 
                  src={showLightbox} 
                  alt="Full size" 
                  className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
};

const StatCard = ({ title, value, icon, color, subtitle }: { title: string, value: string | number, icon: React.ReactNode, color: string, subtitle?: string }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    emerald: 'bg-emerald-50 text-emerald-600',
  }[color as 'blue' | 'amber' | 'red' | 'emerald'];

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-start justify-between hover:shadow-md transition-all group">
      <div className="space-y-1">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
        <p className="text-2xl font-black text-slate-900 tracking-tight">{value}</p>
        {subtitle && <p className="text-[10px] text-slate-400 font-bold">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-xl transition-transform group-hover:scale-110 duration-300 ${colorClasses}`}>
        {icon}
      </div>
    </div>
  );
};

const StatusBadge = ({ status }: { status: LegalRecord['status'] }) => {
  const configs = {
    valid: { label: 'Hiệu lực', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle2 size={12} /> },
    expiring: { label: 'Sắp hết hạn', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Clock size={12} /> },
    expired: { label: 'Hết hạn', color: 'bg-red-100 text-red-700 border-red-200', icon: <AlertTriangle size={12} />, warning: '⚠️' },
    missing: { label: 'Thiếu', color: 'bg-slate-100 text-slate-600 border-slate-200', icon: <FileWarning size={12} /> },
  };

  const config = configs[status] as { label: string; color: string; icon: React.ReactNode; warning?: string };

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${config.color}`}>
      {config.icon}
      {config.label}
      {config?.warning && <span className="ml-0.5">{config.warning}</span>}
    </div>
  );
};

const ComplianceStatusBadge = ({ status }: { status: ComplianceRecord['status'] }) => {
  const configs = {
    submitted: { label: 'Đã nộp', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle2 size={12} /> },
    pending: { label: 'Chưa khắc phục', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: <Clock size={12} /> },
    overdue: { label: 'Quá hạn', color: 'bg-red-100 text-red-700 border-red-200', icon: <AlertTriangle size={12} /> },
    rejected: { label: 'Yêu cầu sửa', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: <FileWarning size={12} /> },
    remedied: { label: 'Khắc phục xong', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle2 size={12} /> },
    closed: { label: 'Đã đóng', color: 'bg-slate-100 text-slate-700 border-slate-200', icon: <ShieldCheck size={12} /> },
  };

  const config = configs[status] || configs.pending;

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-wider ${config.color}`}>
      {config.icon}
      {config.label}
    </div>
  );
};

const getComplianceTypeStyles = (type: string) => {
  const styles: Record<string, string> = {
    environment: 'bg-emerald-100 text-emerald-600',
    labor: 'bg-blue-100 text-blue-600',
    fire_safety: 'bg-red-100 text-red-600',
    investment: 'bg-amber-100 text-amber-600',
    violation: 'bg-rose-100 text-rose-600',
  };
  return styles[type] || 'bg-slate-100 text-slate-600';
};

const getComplianceIcon = (type: string) => {
  switch (type) {
    case 'environment': return <ShieldCheck size={20} />;
    case 'labor': return <Building2 size={20} />;
    case 'fire_safety': return <AlertTriangle size={20} />;
    case 'investment': return <Zap size={20} />;
    case 'violation': return <FileWarning size={20} />;
    default: return <FileText size={20} />;
  }
};

const getTypeStyles = (type: string) => {
  const styles: Record<string, string> = {
    IRC: 'bg-blue-100 text-blue-700',
    ERC: 'bg-indigo-100 text-indigo-700',
    GPXD: 'bg-amber-100 text-amber-700',
    PCCC: 'bg-red-100 text-red-700',
    ĐTM: 'bg-emerald-100 text-emerald-700',
    GPX: 'bg-purple-100 text-purple-700',
  };
  return styles[type] || 'bg-slate-100 text-slate-700';
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN');
};

const AddRecordModal = ({ onClose, onSave, existingRecords }: { onClose: () => void, onSave: (record: LegalRecord) => void, existingRecords: LegalRecord[] }) => {
  const [formData, setFormData] = useState({
    enterpriseId: '',
    type: '',
    number: '',
    issueDate: '',
    expiryDate: '',
    file: null as File | null
  });
  const [enterpriseSearch, setEnterpriseSearch] = useState('');
  const [showEnterpriseDropdown, setShowEnterpriseDropdown] = useState(false);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filteredEnterprises = useMemo(() => {
    return MOCK_ENTERPRISES.filter(e => 
      e.name.toLowerCase().includes(enterpriseSearch.toLowerCase()) ||
      e.taxCode.includes(enterpriseSearch)
    );
  }, [enterpriseSearch]);

  const selectedEnterprise = useMemo(() => 
    MOCK_ENTERPRISES.find(e => e.id === formData.enterpriseId), 
  [formData.enterpriseId]);

  const handleTypeChange = (type: string) => {
    const typeInfo = LICENSE_TYPES.find(t => t.code === type);
    if (typeInfo?.unique && formData.enterpriseId) {
      const existing = existingRecords.find(r => 
        r.enterpriseId === formData.enterpriseId && 
        r.type === type && 
        r.status === 'valid'
      );
      
      if (existing) {
        toast.error(`Doanh nghiệp này đã có ${typeInfo.name} (${type}) còn hiệu lực. Bạn chỉ có thể tải lên các bản Điều chỉnh hoặc cập nhật lại hồ sơ hiện tại.`);
        setError(`Trùng lặp giấy phép độc bản: ${typeInfo.name}`);
        return;
      }
    }
    setError(null);
    setFormData({ ...formData, type });
  };

  const handleAiOcr = async () => {
    if (!formData.file) {
      toast.error('Vui lòng tải lên tệp PDF trước');
      return;
    }
    setIsAiProcessing(true);
    toast.info('AI đang trích xuất dữ liệu từ tệp...');
    
    // Simulate AI OCR
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    setFormData(prev => ({
      ...prev,
      number: 'GPXD-' + Math.floor(Math.random() * 10000),
      issueDate: '2025-01-01',
      expiryDate: '2030-01-01'
    }));
    
    toast.success('AI đã trích xuất thông tin thành công. Vui lòng kiểm tra lại.');
    setIsAiProcessing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.enterpriseId || !formData.type || !formData.number || !formData.issueDate) {
      toast.error('Vui lòng điền đầy đủ thông tin bắt buộc');
      return;
    }

    if (error) {
      toast.error('Vui lòng xử lý lỗi trước khi lưu');
      return;
    }

    const typeInfo = LICENSE_TYPES.find(t => t.code === formData.type);
    
    const newRecord: LegalRecord = {
      id: 'lr' + Date.now(),
      enterpriseId: formData.enterpriseId,
      enterpriseName: selectedEnterprise?.name || '',
      industrialZoneId: selectedEnterprise?.industrialZoneId || '',
      industrialZoneName: selectedEnterprise?.industrialZoneName || '',
      type: formData.type,
      typeName: typeInfo?.name || '',
      number: formData.number,
      issueDate: formData.issueDate,
      expiryDate: formData.expiryDate,
      status: calculateStatus(formData.expiryDate),
      fileUrl: formData.file ? URL.createObjectURL(formData.file) : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onSave(newRecord);
  };

  const calculateStatus = (expiryDate?: string): LegalRecord['status'] => {
    if (!expiryDate) return 'valid';
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'expired';
    if (diffDays <= 30) return 'expiring';
    return 'valid';
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 sm:p-10 bg-slate-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="space-y-0.5">
            <h3 className="text-xl font-black text-slate-900 tracking-tighter">Thêm hồ sơ Pháp lý mới</h3>
            <p className="text-xs text-slate-500 font-medium">Nhập thông tin chi tiết hoặc sử dụng AI để trích xuất</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-900">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
          {/* Enterprise Selection */}
          <div className="space-y-3 relative">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Doanh nghiệp đích (*)</label>
            <div className="relative">
              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Gõ để tìm doanh nghiệp..."
                value={selectedEnterprise ? selectedEnterprise.name : enterpriseSearch}
                onChange={(e) => {
                  setEnterpriseSearch(e.target.value);
                  if (selectedEnterprise) {
                    setFormData({...formData, enterpriseId: ''});
                  }
                  setShowEnterpriseDropdown(true);
                }}
                onFocus={() => setShowEnterpriseDropdown(true)}
                className="w-full pl-10 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-300"
              />
              {selectedEnterprise && (
                <button 
                  type="button"
                  onClick={() => {
                    setFormData({...formData, enterpriseId: ''});
                    setEnterpriseSearch('');
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <AnimatePresence>
              {showEnterpriseDropdown && !selectedEnterprise && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl max-h-64 overflow-y-auto p-1"
                >
                  {filteredEnterprises.length > 0 ? (
                    filteredEnterprises.map(e => (
                      <button
                        key={e.id}
                        type="button"
                        onClick={() => {
                          setFormData({...formData, enterpriseId: e.id});
                          setShowEnterpriseDropdown(false);
                        }}
                        className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 rounded-lg transition-all flex flex-col gap-0.5 group"
                      >
                        <span className="font-black text-slate-900 group-hover:text-blue-600 transition-colors">{e.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-1.5 py-0.5 rounded-md">{e.taxCode}</span>
                          <span className="text-[9px] font-bold text-slate-500">{e.industrialZoneName}</span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-4 text-xs text-slate-400 text-center font-medium italic">Không tìm thấy doanh nghiệp</div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Industrial Zone (Auto-filled) */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Khu công nghiệp</label>
              <input 
                type="text"
                value={selectedEnterprise?.industrialZoneName || ''}
                disabled
                placeholder="Tự động điền..."
                className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 font-black cursor-not-allowed opacity-70"
              />
            </div>

            {/* License Type */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Loại giấy phép (*)</label>
              <select 
                value={formData.type}
                onChange={(e) => handleTypeChange(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all appearance-none cursor-pointer"
              >
                <option value="">Chọn loại giấy phép</option>
                {LICENSE_TYPES.map(t => (
                  <option key={t.code} value={t.code}>{t.code} - {t.name}</option>
                ))}
              </select>
            </div>

            {/* Number */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Số hiệu (*)</label>
              <input 
                type="text"
                value={formData.number}
                onChange={(e) => setFormData({...formData, number: e.target.value})}
                placeholder="Ví dụ: GPXD-2025-001"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-300"
              />
            </div>

            {/* Dates */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày cấp (*)</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => setFormData({...formData, issueDate: e.target.value})}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ngày hết hạn</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="date"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                />
              </div>
            </div>
          </div>

          {/* File Upload & AI OCR */}
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tệp đính kèm (PDF)</label>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 hover:border-blue-400 hover:bg-blue-50/30 transition-all group cursor-pointer">
                <input 
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFormData({...formData, file: e.target.files?.[0] || null})}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-blue-100 group-hover:text-blue-600 transition-all group-hover:scale-110 duration-300">
                  <Upload size={24} />
                </div>
                <div className="text-center space-y-0.5">
                  <p className="text-sm font-black text-slate-900">{formData.file ? formData.file.name : 'Chọn hoặc kéo thả tệp PDF'}</p>
                  <p className="text-[10px] text-slate-400 font-medium tracking-tight">Dung lượng tối đa 10MB • Định dạng PDF</p>
                </div>
              </div>

              <button 
                type="button"
                onClick={handleAiOcr}
                disabled={isAiProcessing || !formData.file}
                className="md:w-48 flex flex-col items-center justify-center gap-3 p-4 border border-blue-100 rounded-2xl bg-blue-50/50 text-blue-600 hover:bg-blue-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden shadow-sm hover:shadow-md"
              >
                <div className={`p-2 rounded-xl bg-white shadow-lg shadow-blue-500/10 transition-transform ${isAiProcessing ? 'animate-pulse scale-110' : 'group-hover:scale-110'}`}>
                  <Zap size={24} fill="currentColor" className={isAiProcessing ? 'animate-bounce' : ''} />
                </div>
                <div className="text-center">
                  <span className="block text-[10px] font-black uppercase tracking-widest mb-0.5">Trích xuất AI</span>
                  <span className="block text-[9px] text-blue-500/70 font-bold leading-relaxed">Tự động điền Form</span>
                </div>
                {isAiProcessing && (
                  <motion.div 
                    className="absolute bottom-0 left-0 h-1 bg-blue-500"
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 2.5 }}
                  />
                )}
              </button>
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-600 shadow-sm"
            >
              <AlertTriangle size={20} className="shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-[10px] font-black uppercase tracking-wider">Cảnh báo trùng lặp</p>
                <p className="text-xs font-medium leading-relaxed">{error}</p>
              </div>
            </motion.div>
          )}
        </form>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
          <button 
            type="button"
            onClick={onClose}
            className="px-6 py-2 text-xs font-black text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all active:scale-95"
          >
            Hủy bỏ
          </button>
          <button 
            type="button"
            onClick={handleSubmit}
            disabled={!!error}
            className="px-8 py-2 bg-blue-600 text-white text-xs font-black rounded-xl hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            Lưu hồ sơ
          </button>
        </div>
      </motion.div>
    </div>
  );
};
