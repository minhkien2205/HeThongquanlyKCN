import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Edit2, 
  Lock, 
  Unlock, 
  Download, 
  AlertTriangle, 
  Info, 
  Building2, 
  Users, 
  DollarSign, 
  Mail, 
  Globe, 
  Phone, 
  MapPin, 
  FileText, 
  Briefcase, 
  ShieldCheck, 
  BarChart3, 
  MessageSquare,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  FileUp,
  Search,
  Filter,
  Loader2,
  Clock,
  Plus,
  Send,
  MessageCircle,
  History,
  ShieldAlert,
  FileCheck,
  FileWarning,
  Lock as LockIcon,
  Unlock as UnlockIcon,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Enterprise, IndustrialZone, LandPlot, EnterpriseLicense, EnterpriseViolation, TicketG2B, ComplianceRecord, AuditLog } from '../types';
import { MOCK_ZONES, MOCK_TICKETS, MOCK_COMPLIANCE_RECORDS } from '../data/mockData';
import EnterpriseProjectsLandTab from './EnterpriseProjectsLandTab';
import { useAuth } from '../AuthContext';

interface EnterpriseDetailProps {
  enterprise: Enterprise;
  onBack: () => void;
  onViewOnMap?: (target: IndustrialZone | LandPlot) => void;
  onViewZone?: (zone: IndustrialZone) => void;
}

type TabType = 'profile' | 'projects' | 'legal' | 'reports' | 'tickets';

export const EnterpriseDetail: React.FC<EnterpriseDetailProps> = ({ 
  enterprise, 
  onBack, 
  onViewOnMap,
  onViewZone 
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [licenseFilter, setLicenseFilter] = useState<'all' | 'expiring' | 'expired' | 'valid'>('all');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [ocrStep, setOcrStep] = useState<'idle' | 'uploading' | 'ocr' | 'review'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [extractedData, setExtractedData] = useState<Partial<EnterpriseLicense>>({});
  const [selectedViolation, setSelectedViolation] = useState<EnterpriseViolation | null>(null);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<TicketG2B | null>(null);
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);
  const [isMFAModalOpen, setIsMFAModalOpen] = useState(false);
  const [mfaAction, setMfaAction] = useState<'lock' | 'unlock' | null>(null);
  const [mfaPassword, setMfaPassword] = useState('');
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    category: 'Hạ tầng' as TicketG2B['category'],
    priority: 'Trung bình' as TicketG2B['priority'],
    attachments: [] as File[]
  });
  const [newComment, setNewComment] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);

  const enterpriseTickets = MOCK_TICKETS.filter(t => t.companyId === enterprise.id);
  const enterpriseReports = MOCK_COMPLIANCE_RECORDS.filter(r => r.enterpriseId === enterprise.id);

  const kpis = {
    total: enterpriseTickets.length,
    processing: enterpriseTickets.filter(t => t.status === 'Đang xử lý' || t.status === 'Mới').length,
    completed: enterpriseTickets.filter(t => t.status === 'Hoàn thành').length,
    avgResponse: '4.2h'
  };

  const handleCreateTicket = () => {
    if (!newTicket.title || !newTicket.description) {
      toast.error('Vui lòng điền đầy đủ tiêu đề và nội dung');
      return;
    }
    
    const ticketId = `T-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    logAction('CREATE_TICKET', `Created Ticket ${ticketId} for Enterprise ${enterprise.name}`);
    toast.success(`Tạo Ticket ${ticketId} thành công`);
    setIsCreateTicketOpen(false);
    setNewTicket({
      title: '',
      description: '',
      category: 'Hạ tầng',
      priority: 'Trung bình',
      attachments: []
    });
  };

  const handleMFAConfirm = () => {
    if (mfaPassword === '123456') { // Mock MFA
      const action = mfaAction === 'lock' ? 'LOCKED_ENTERPRISE' : 'UNLOCKED_ENTERPRISE';
      logAction(action, `${mfaAction === 'lock' ? 'Locked' : 'Unlocked'} Enterprise ${enterprise.name}`);
      toast.success(`${mfaAction === 'lock' ? 'Đã khóa' : 'Đã mở khóa'} doanh nghiệp thành công`);
      setIsMFAModalOpen(false);
      setMfaPassword('');
      setMfaAction(null);
    } else {
      toast.error('Mật khẩu cấp 2 không chính xác');
    }
  };

  const isPastDeadline = (deadline: string) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    return now > deadlineDate;
  };

  const logAction = (action: string, details: string) => {
    console.log(`[AUDIT LOG] Action: ${action}, Details: ${details}, User: nguyenminhkien220504@gmail.com, Time: ${new Date().toISOString()}`);
    // In a real app, this would call an API
  };

  const handleDownload = (fileName: string) => {
    logAction('DOWNLOAD_FILE', `Downloaded legal document: ${fileName}`);
    toast.success(`Đang tải xuống tệp: ${fileName}`);
  };

  const simulateOCR = async (file: File) => {
    setIsUploading(true);
    setOcrStep('uploading');
    
    // Simulate Upload
    for (let i = 0; i <= 100; i += 10) {
      setUploadProgress(i);
      await new Promise(r => setTimeout(r, 100));
    }

    setOcrStep('ocr');
    await new Promise(r => setTimeout(r, 2000)); // Simulate AI processing

    // Mock extracted data
    const mockData: Partial<EnterpriseLicense> = {
      type: 'Giấy phép môi trường',
      number: 'GPMT-' + Math.floor(Math.random() * 10000),
      issuer: 'Sở Tài nguyên và Môi trường',
      issueDate: '2024-03-26',
      expiryDate: '2029-03-26',
      status: 'valid'
    };

    setExtractedData(mockData);
    setOcrStep('review');
    setIsUploading(false);
    toast.success('Trích xuất dữ liệu AI OCR thành công!');
  };

  const handleUploadSubmit = () => {
    logAction('UPLOAD_FILE', `Uploaded new legal document: ${extractedData.type} - ${extractedData.number}`);
    setIsUploadModalOpen(false);
    setOcrStep('idle');
    toast.success('Hồ sơ đã được lưu và cập nhật vào hệ thống.');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return { label: 'Đang hoạt động', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' };
      case 'implementing':
        return { label: 'Đang xây dựng', color: 'bg-amber-50 text-amber-600 border-amber-100' };
      case 'suspended':
        return { label: 'Tạm ngưng', color: 'bg-red-50 text-red-600 border-red-100' };
      case 'locked':
        return { label: 'Đã khóa', color: 'bg-slate-50 text-slate-600 border-slate-100' };
      default:
        return { label: status, color: 'bg-slate-50 text-slate-600 border-slate-100' };
    }
  };

  const badge = getStatusBadge(enterprise.status);

  // Check for alerts
  const expiringLicenses = enterprise.licenses.filter(l => l.status === 'expiring');
  const openViolations = enterprise.violations.filter(v => v.status === 'open');

  const handleDrillDown = (tab: TabType) => {
    setActiveTab(tab);
    // In a real app, we might also set some filter state here
  };

  return (
    <div className="p-8 space-y-6 max-w-[1600px] mx-auto">
      {/* Breadcrumb & Back */}
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-bold text-sm uppercase tracking-wider"
      >
        <ArrowLeft size={16} />
        Quay lại danh sách
      </button>

      {/* Header Section */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 border-2 border-slate-50 shadow-inner">
              <Building2 size={40} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-[27px] font-black text-slate-900 tracking-tight font-verdana">{enterprise.name}</h1>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.color}`}>
                  {badge.label}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium text-slate-500">
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
                  <span className="text-blue-600 font-black">{enterprise.capitalType}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
                  <span className="text-slate-700">{enterprise.nationality}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400">MST:</span>
                  <span className="font-mono text-slate-900">{enterprise.taxCode}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => {
                const zone = MOCK_ZONES.find(z => z.id === enterprise.industrialZoneId);
                if (zone) onViewOnMap?.(zone);
              }}
              className="flex items-center gap-2 px-5 py-2.5 border-2 border-emerald-100 text-emerald-600 rounded-xl font-bold text-sm hover:bg-emerald-50 transition-all"
            >
              <MapPin size={18} />
              Bản đồ
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 border-2 border-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all">
              <Edit2 size={18} />
              Chỉnh sửa
            </button>
            <button 
              onClick={() => {
                setMfaAction(enterprise.status === 'locked' ? 'unlock' : 'lock');
                setIsMFAModalOpen(true);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 border-2 rounded-xl font-bold text-sm transition-all ${
                enterprise.status === 'locked' 
                  ? 'border-emerald-100 text-emerald-600 hover:bg-emerald-50' 
                  : 'border-red-100 text-red-600 hover:bg-red-50'
              }`}
            >
              {enterprise.status === 'locked' ? <Unlock size={18} /> : <Lock size={18} />}
              {enterprise.status === 'locked' ? 'Mở khóa' : 'Đình chỉ / Khóa'}
            </button>
            <button className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
              <Download size={18} />
              Xuất báo cáo 360
            </button>
            {user?.role === 'admin' && (
              <button 
                onClick={() => {
                  toast.info('Đang chuyển đến tab Bảo mật & Audit...');
                  // In a real app, we would navigate and filter
                }}
                className="flex items-center gap-2 px-5 py-2.5 border-2 border-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all"
              >
                <History size={18} />
                Lịch sử Audit
              </button>
            )}
          </div>
        </div>

        {/* Alert Banner */}
        {(expiringLicenses.length > 0 || openViolations.length > 0) && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl border-2 flex items-center gap-4 ${
              openViolations.length > 0 ? 'bg-red-50 border-red-100 text-red-700' : 'bg-amber-50 border-amber-100 text-amber-700'
            }`}
          >
            <AlertTriangle size={24} className={openViolations.length > 0 ? 'text-red-500' : 'text-amber-500'} />
            <div className="flex-1">
              <p className="font-bold text-sm">Cảnh báo rủi ro tuân thủ:</p>
              <ul className="text-xs font-medium list-disc list-inside opacity-90">
                {expiringLicenses.map(l => (
                  <li key={l.id}>{l.type} ({l.number}) sẽ hết hạn vào ngày {l.expiryDate}</li>
                ))}
                {openViolations.map(v => (
                  <li key={v.id}>{v.title} (Mức độ: {v.severity})</li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-slate-100 pt-4">
          {[
            { id: 'profile', label: 'Tổng quan Hồ sơ', icon: Info },
            { id: 'projects', label: 'Dự án & Quỹ đất', icon: Briefcase },
            { id: 'legal', label: 'Hồ sơ Pháp lý', icon: ShieldCheck },
            { id: 'reports', label: 'Báo cáo định kỳ', icon: BarChart3 },
            { id: 'tickets', label: 'Ticket & Khiếu nại', icon: MessageSquare },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all relative ${
                activeTab === tab.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === 'profile' && (
          <div className="grid grid-cols-3 gap-6">
            {/* Left Column: Stats & Compliance Widget */}
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thống kê & Tuân thủ</h3>
                <div className="grid grid-cols-1 gap-4">
                  <button 
                    onClick={() => handleDrillDown('projects')}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                        <Briefcase size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-500">Dự án & Đất thuê</p>
                        <p className="text-lg font-black text-slate-900">{enterprise.activeProjectsCount} Dự án / {enterprise.landArea} ha</p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-slate-300 group-hover:text-blue-600 transition-colors" />
                  </button>

                  <button 
                    onClick={() => handleDrillDown('reports')}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-red-200 hover:bg-red-50 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-red-600 shadow-sm">
                        <FileText size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-500">Báo cáo trễ hạn</p>
                        <p className="text-lg font-black text-slate-900">{enterprise.lateReportsCount} Báo cáo</p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-slate-300 group-hover:text-red-600 transition-colors" />
                  </button>

                  <button 
                    onClick={() => handleDrillDown('tickets')}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-amber-200 hover:bg-amber-50 transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-600 shadow-sm">
                        <MessageSquare size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-slate-500">Ticket sự cố đang mở</p>
                        <p className="text-lg font-black text-slate-900">{enterprise.openTicketsCount} Ticket</p>
                      </div>
                    </div>
                    <ChevronRight size={18} className="text-slate-300 group-hover:text-amber-600 transition-colors" />
                  </button>
                </div>
              </div>

                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vị trí & Hạ tầng</h3>
                    <div className="space-y-3">
                      <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
                        <label className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2 mb-1">
                          <Building2 size={12} />
                          Khu công nghiệp
                        </label>
                        <button 
                          onClick={() => {
                            const zone = MOCK_ZONES.find(z => z.id === enterprise.industrialZoneId);
                            if (zone) onViewZone?.(zone);
                          }}
                          className="text-sm font-bold text-blue-700 hover:underline text-left block"
                        >
                          {MOCK_ZONES.find(z => z.id === enterprise.industrialZoneId)?.ten_kcn || 'N/A'}
                        </button>
                      </div>
                      <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                        <label className="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-1">
                          <MapPin size={12} />
                          Lô đất thuê
                        </label>
                        <p className="text-sm font-bold text-emerald-700">
                          {enterprise.landPlotIds?.join(', ') || 'Đang cập nhật'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Liên kết hệ thống</h3>
                <div className="space-y-2">
                  <a href="#" className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-all">
                    Cổng ĐKKD Quốc gia
                    <ExternalLink size={14} />
                  </a>
                  <a href="#" className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-all">
                    Hệ thống Thuế điện tử
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Detailed Info */}
            <div className="col-span-2 space-y-6">
              {/* ERC Info */}
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-8">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Thông tin Đăng ký doanh nghiệp (ERC)</h3>
                </div>

                <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                  <div className="space-y-6">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <FileText size={12} />
                        Số Giấy chứng nhận
                      </label>
                      <p className="text-sm font-bold text-slate-900">{enterprise.ercNumber}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <MapPin size={12} />
                        Nơi cấp
                      </label>
                      <p className="text-sm font-bold text-slate-900">{enterprise.ercIssuer}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <DollarSign size={12} />
                        Vốn điều lệ đăng ký
                      </label>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-900">{(enterprise.registeredCapitalVND || 0).toLocaleString()} VNĐ</p>
                        <p className="text-xs font-medium text-slate-400">≈ {(enterprise.registeredCapitalUSD || 0).toLocaleString()} USD</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Clock size={12} />
                        Ngày cấp
                      </label>
                      <p className="text-sm font-bold text-slate-900">{enterprise.ercIssueDate}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Briefcase size={12} />
                        Ngành nghề chính
                      </label>
                      <p className="text-sm font-bold text-slate-900">{enterprise.industry}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Users size={12} />
                        Quy mô lao động
                      </label>
                      <div className="flex items-center gap-4">
                        <div className="text-sm font-bold text-slate-900">
                          {enterprise.laborVN} <span className="text-[10px] text-slate-400 uppercase ml-1">Việt Nam</span>
                        </div>
                        <div className="w-px h-4 bg-slate-200" />
                        <div className="text-sm font-bold text-slate-900">
                          {enterprise.laborForeign} <span className="text-[10px] text-slate-400 uppercase ml-1">Nước ngoài</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-50 space-y-6">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Thông tin liên lạc</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                    <div className="col-span-2 space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <MapPin size={12} />
                        Địa chỉ trụ sở chính
                      </label>
                      <p className="text-sm font-bold text-slate-900">{enterprise.headquarters}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Mail size={12} />
                        Email liên hệ
                      </label>
                      <p className="text-sm font-bold text-slate-900">{enterprise.email}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Phone size={12} />
                        Hotline
                      </label>
                      <p className="text-sm font-bold text-slate-900">{enterprise.hotline}</p>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <Globe size={12} />
                        Website
                      </label>
                      <p className="text-sm font-bold text-blue-600 hover:underline cursor-pointer">{enterprise.website || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'projects' && (
          <EnterpriseProjectsLandTab 
            enterprise={enterprise} 
            onViewOnMap={onViewOnMap}
          />
        )}

        {activeTab === 'legal' && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-4">
              <button 
                onClick={() => setLicenseFilter('all')}
                className={`p-6 rounded-3xl shadow-sm border transition-all text-left ${
                  licenseFilter === 'all' ? 'bg-blue-50 border-blue-200 ring-2 ring-blue-100' : 'bg-white border-slate-100 hover:border-blue-100'
                }`}
              >
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng số giấy phép</p>
                <p className="text-2xl font-black text-slate-900">{enterprise.licenses.length + 5}</p>
              </button>
              <button 
                onClick={() => setLicenseFilter('expiring')}
                className={`p-6 rounded-3xl shadow-sm border transition-all text-left ${
                  licenseFilter === 'expiring' ? 'bg-amber-50 border-amber-200 ring-2 ring-amber-100' : 'bg-white border-slate-100 hover:border-amber-100'
                }`}
              >
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Sắp hết hạn</p>
                <p className="text-2xl font-black text-amber-600">{expiringLicenses.length}</p>
              </button>
              <button 
                onClick={() => {
                  const element = document.getElementById('violations-section');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-left hover:border-red-100 transition-all"
              >
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Vi phạm chưa xử lý</p>
                <p className="text-2xl font-black text-red-600">{openViolations.length}</p>
              </button>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Điểm tuân thủ</p>
                <div className="flex items-center gap-3">
                  <p className="text-2xl font-black text-emerald-600">92/100</p>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: '92%' }}
                      className="h-full bg-emerald-500 rounded-full" 
                    />
                  </div>
                </div>
                <p className="text-[10px] font-bold text-slate-400 mt-2 flex items-center gap-1">
                  <Clock size={10} />
                  Cập nhật tự động: 02:00 AM hàng ngày
                </p>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Hồ sơ Pháp lý & Giấy phép con</h3>
                  </div>
                  {licenseFilter !== 'all' && (
                    <button 
                      onClick={() => setLicenseFilter('all')}
                      className="flex items-center gap-1 px-2 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-bold uppercase hover:bg-slate-200 transition-all"
                    >
                      Xóa lọc: {licenseFilter === 'expiring' ? 'Sắp hết hạn' : licenseFilter}
                      <XCircle size={12} />
                    </button>
                  )}
                </div>
                <button 
                  onClick={() => setIsUploadModalOpen(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  <FileUp size={18} />
                  Tải lên hồ sơ
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại giấy phép</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Số hiệu</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Cơ quan cấp</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày cấp</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày hết hạn</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                      <th className="px-4 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Tệp đính kèm</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {enterprise.licenses
                      .filter(l => licenseFilter === 'all' || l.status === licenseFilter)
                      .map((license) => (
                      <tr key={license.id} className="group hover:bg-slate-50 transition-all">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              license.status === 'expiring' ? 'bg-amber-100 text-amber-600' : 
                              license.status === 'expired' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                              <ShieldCheck size={16} />
                            </div>
                            <span className="text-sm font-bold text-slate-900">{license.type}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm font-mono text-slate-500">{license.number}</td>
                        <td className="px-4 py-4 text-sm font-medium text-slate-600">{license.issuer}</td>
                        <td className="px-4 py-4 text-sm font-medium text-slate-900">{license.issueDate}</td>
                        <td className="px-4 py-4 text-sm font-bold text-slate-900">{license.expiryDate}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                            license.status === 'valid' ? 'bg-emerald-50 text-emerald-600' : 
                            license.status === 'expiring' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                          }`}>
                            {license.status === 'valid' ? 'Còn hiệu lực' : 
                             license.status === 'expiring' ? 'Sắp hết hạn' : 'Hết hạn'}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button 
                            onClick={() => handleDownload(`${license.type}_${license.number}.pdf`)}
                            className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            <Download size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    
                    {/* Empty State for Licenses */}
                    {enterprise.licenses.filter(l => licenseFilter === 'all' || l.status === licenseFilter).length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center">
                          <div className="flex flex-col items-center gap-3 text-slate-400">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                              <ShieldCheck size={32} />
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-600">Không tìm thấy hồ sơ nào</p>
                              <p className="text-xs">Chưa có dữ liệu giấy phép cho tiêu chí này.</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div id="violations-section" className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-6 bg-red-600 rounded-full" />
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Lịch sử Vi phạm & Tuân thủ</h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung vi phạm</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Mức độ</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày ghi nhận</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                      <th className="px-4 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {enterprise.violations.length > 0 ? (
                      enterprise.violations.map((violation) => (
                        <tr key={violation.id} className="group hover:bg-slate-50 transition-all">
                          <td className="px-4 py-4 text-sm font-bold text-slate-900">{violation.title}</td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                              violation.severity === 'high' ? 'bg-red-100 text-red-600' : 
                              violation.severity === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                              {violation.severity === 'high' ? 'Nghiêm trọng' : 
                               violation.severity === 'medium' ? 'Trung bình' : 'Nhẹ'}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-600">{violation.date}</td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                              violation.status === 'open' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                            }`}>
                              {violation.status === 'open' ? 'Chưa xử lý' : 'Đã khắc phục'}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <button 
                              onClick={() => setSelectedViolation(violation)}
                              className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                            >
                              <ExternalLink size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center">
                          <div className="flex flex-col items-center gap-3 text-slate-400">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-emerald-500">
                              <CheckCircle2 size={32} />
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-600">Tuyệt vời! Không có vi phạm</p>
                              <p className="text-xs">Doanh nghiệp này đang tuân thủ tốt các quy định.</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tỉ lệ nộp báo cáo</p>
                <p className="text-2xl font-black text-slate-900">94%</p>
                <p className="text-xs font-medium text-emerald-600 mt-1">Cao hơn trung bình KCN</p>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Báo cáo trễ hạn</p>
                <p className="text-2xl font-black text-red-600">{enterprise.lateReportsCount}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Báo cáo chờ nộp</p>
                <p className="text-2xl font-black text-blue-600">2</p>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Kỳ báo cáo hiện tại</p>
                <p className="text-2xl font-black text-slate-900">Q1/2026</p>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Báo cáo định kỳ & Tuân thủ</h3>
                </div>
                <div className="flex gap-2">
                  <select className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold text-slate-600 outline-none">
                    <option>Tất cả năm</option>
                    <option>2026</option>
                    <option>2025</option>
                  </select>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all">
                    Nhắc nhở báo cáo
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên báo cáo</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Kỳ báo cáo</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Hạn nộp</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày nộp</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                      <th className="px-4 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {enterpriseReports.map((report) => {
                      const overdue = isPastDeadline(report.deadline || '');
                      const isLocked = overdue && report.status !== 'submitted';
                      
                      return (
                        <tr key={report.id} className="group hover:bg-slate-50 transition-all">
                          <td className="px-4 py-4 text-sm font-bold text-slate-900">{report.reportName}</td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-500 uppercase">{report.reportType}</td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-600">{report.period}</td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-900">{report.deadline}</td>
                          <td className="px-4 py-4 text-sm font-medium text-slate-500">{report.submissionDate || '-'}</td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                              report.status === 'submitted' ? 'bg-emerald-50 text-emerald-600' : 
                              isLocked ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-400'
                            }`}>
                              {isLocked ? 'TRỄ HẠN - KHÓA SỔ' : 
                               report.status === 'submitted' ? 'Đã nộp' : 'Chưa nộp'}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {isLocked ? (
                                <button 
                                  onClick={() => {
                                    setNewTicket({
                                      ...newTicket,
                                      title: `Giải trình chậm nộp: ${report.reportName}`,
                                      category: 'Pháp lý' as any
                                    });
                                    setIsCreateTicketOpen(true);
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-bold uppercase hover:bg-amber-100 transition-all"
                                >
                                  <MessageSquare size={14} />
                                  Tạo Ticket Giải trình
                                </button>
                              ) : report.status !== 'submitted' ? (
                                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[10px] font-bold uppercase hover:bg-blue-700 transition-all">
                                  <FileUp size={14} />
                                  Nộp báo cáo
                                </button>
                              ) : (
                                <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                                  <Download size={16} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Thống kê nộp báo cáo (4 Quý gần nhất)</h3>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Q2/2025', submitted: 8, total: 10 },
                      { name: 'Q3/2025', submitted: 9, total: 10 },
                      { name: 'Q4/2025', submitted: 7, total: 10 },
                      { name: 'Q1/2026', submitted: 2, total: 4 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }}
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        cursor={{ fill: '#f8fafc' }}
                      />
                      <Bar dataKey="submitted" name="Đã nộp" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={40} />
                      <Bar dataKey="total" name="Tổng số" fill="#e2e8f0" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-emerald-600 rounded-full" />
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Phân loại báo cáo</h3>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Môi trường', value: 40, color: '#10b981' },
                          { name: 'Lao động', value: 25, color: '#3b82f6' },
                          { name: 'Đầu tư', value: 20, color: '#f59e0b' },
                          { name: 'Khác', value: 15, color: '#64748b' },
                        ]}
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {[
                          { name: 'Môi trường', value: 40, color: '#10b981' },
                          { name: 'Lao động', value: 25, color: '#3b82f6' },
                          { name: 'Đầu tư', value: 20, color: '#f59e0b' },
                          { name: 'Khác', value: 15, color: '#64748b' },
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: 'Môi trường', color: 'bg-emerald-500' },
                    { label: 'Lao động', color: 'bg-blue-500' },
                    { label: 'Đầu tư', color: 'bg-amber-500' },
                    { label: 'Khác', color: 'bg-slate-500' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${item.color}`} />
                      <span className="text-xs font-bold text-slate-600">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tickets' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tổng số Ticket</p>
                <p className="text-2xl font-black text-slate-900">{kpis.total}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Đang xử lý</p>
                <p className="text-2xl font-black text-blue-600">{kpis.processing}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Đã hoàn thành</p>
                <p className="text-2xl font-black text-emerald-600">{kpis.completed}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Thời gian phản hồi TB</p>
                <p className="text-2xl font-black text-amber-600">{kpis.avgResponse}</p>
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-blue-600 rounded-full" />
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Danh sách Ticket & Khiếu nại</h3>
                </div>
                <button 
                  onClick={() => setIsCreateTicketOpen(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  <Plus size={18} />
                  Tạo Ticket mới
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã Ticket</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiêu đề</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh mục</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Mức độ</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày tạo</th>
                      <th className="px-4 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                      <th className="px-4 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {enterpriseTickets.map((ticket) => (
                      <tr key={ticket.id} className="group hover:bg-slate-50 transition-all cursor-pointer" onClick={() => setSelectedTicket(ticket)}>
                        <td className="px-4 py-4 text-sm font-mono font-bold text-blue-600">{ticket.id}</td>
                        <td className="px-4 py-4 text-sm font-bold text-slate-900">{ticket.title}</td>
                        <td className="px-4 py-4 text-sm font-medium text-slate-500">{ticket.category}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                            ticket.priority === 'Khẩn cấp' ? 'bg-red-100 text-red-600' : 
                            ticket.priority === 'Cao' ? 'bg-amber-100 text-amber-600' : 
                            ticket.priority === 'Trung bình' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-sm font-medium text-slate-600">{new Date(ticket.date).toLocaleDateString('vi-VN')}</td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                            ticket.status === 'Hoàn thành' ? 'bg-emerald-50 text-emerald-600' : 
                            ticket.status === 'Đang xử lý' ? 'bg-blue-50 text-blue-600' : 
                            ticket.status === 'Mới' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400'
                          }`}>
                            {ticket.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Slide-over for Create Ticket */}
      <AnimatePresence>
        {isCreateTicketOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateTicketOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 bottom-0 w-[500px] bg-white shadow-2xl z-[70] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Tạo Ticket mới</h3>
                <button onClick={() => setIsCreateTicketOpen(false)} className="p-2 hover:bg-white rounded-xl transition-colors">
                  <XCircle size={24} className="text-slate-400" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp liên quan</label>
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 flex items-center gap-3">
                    <Building2 size={18} className="text-blue-600" />
                    {enterprise.name}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh mục</label>
                    <select 
                      value={newTicket.category}
                      onChange={(e) => setNewTicket({...newTicket, category: e.target.value as any})}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 ring-blue-100 transition-all"
                    >
                      <option>Hạ tầng</option>
                      <option>Pháp lý</option>
                      <option>Môi trường</option>
                      <option>Điện lực</option>
                      <option>Khác</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mức độ ưu tiên</label>
                    <select 
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket({...newTicket, priority: e.target.value as any})}
                      className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 ring-blue-100 transition-all"
                    >
                      <option>Thấp</option>
                      <option>Trung bình</option>
                      <option>Cao</option>
                      <option>Khẩn cấp</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tiêu đề</label>
                  <input 
                    type="text"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                    placeholder="Nhập tiêu đề ticket..."
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 ring-blue-100 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung chi tiết</label>
                  <textarea 
                    rows={6}
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                    placeholder="Mô tả chi tiết yêu cầu hoặc khiếu nại..."
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 ring-blue-100 transition-all resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tệp đính kèm (MinIO)</label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-2 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group">
                    <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-400 group-hover:text-blue-600 transition-colors">
                      <FileUp size={24} />
                    </div>
                    <p className="text-sm font-bold text-slate-600">Kéo thả hoặc nhấn để tải lên</p>
                    <p className="text-xs text-slate-400 font-medium">Hỗ trợ PDF, JPG, PNG, DOCX (Max 10MB)</p>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                <button 
                  onClick={() => setIsCreateTicketOpen(false)}
                  className="flex-1 px-6 py-4 border-2 border-slate-200 text-slate-600 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-white transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={handleCreateTicket}
                  className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  Gửi yêu cầu
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Ticket Detail Modal */}
      <AnimatePresence>
        {selectedTicket && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTicket(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[80]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-12 bg-white rounded-[40px] shadow-2xl z-[90] flex overflow-hidden border border-slate-100"
            >
              {/* Left Side: Ticket Info */}
              <div className="w-1/3 border-r border-slate-100 bg-slate-50/50 flex flex-col">
                <div className="p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-wider">
                      {selectedTicket.id}
                    </span>
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                      selectedTicket.status === 'Hoàn thành' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
                    }`}>
                      {selectedTicket.status}
                    </span>
                  </div>
                  
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black text-slate-900 leading-tight">{selectedTicket.title}</h2>
                    <p className="text-sm font-medium text-slate-500 leading-relaxed">{selectedTicket.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh mục</p>
                      <p className="text-sm font-bold text-slate-900">{selectedTicket.category}</p>
                    </div>
                    <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-1">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mức độ</p>
                      <p className="text-sm font-bold text-slate-900">{selectedTicket.priority}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tệp đính kèm</h4>
                    <div className="space-y-2">
                      {selectedTicket.attachments?.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-100 group hover:border-blue-200 transition-all">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                              <FileText size={16} />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-900 truncate max-w-[150px]">{file.name}</p>
                              <p className="text-[10px] font-medium text-slate-400">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                            </div>
                          </div>
                          <button className="p-2 text-slate-300 hover:text-blue-600 transition-colors">
                            <Download size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-auto p-8 border-t border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Dòng thời gian</h4>
                  <div className="space-y-6">
                    {selectedTicket.timeline.map((event, idx) => (
                      <div key={idx} className="flex gap-4 relative">
                        {idx !== selectedTicket.timeline.length - 1 && (
                          <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-slate-100" />
                        )}
                        <div className={`w-4 h-4 rounded-full border-2 border-white shadow-sm z-10 mt-1 ${
                          event.status === 'Hoàn thành' ? 'bg-emerald-500' : 'bg-blue-500'
                        }`} />
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-900">{event.status}</p>
                          <p className="text-[10px] font-medium text-slate-400">{new Date(event.date).toLocaleString('vi-VN')}</p>
                          {event.note && <p className="text-[10px] font-medium text-slate-500 italic">"{event.note}"</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Side: Interaction Timeline */}
              <div className="flex-1 flex flex-col bg-white">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                      <MessageCircle size={20} />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Trao đổi nghiệp vụ</h3>
                  </div>
                  <button onClick={() => setSelectedTicket(null)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                    <XCircle size={24} className="text-slate-300" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                  {selectedTicket.messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-4 ${msg.isPublic ? '' : 'bg-amber-50/50 p-6 rounded-3xl border border-amber-100'}`}>
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex-shrink-0 flex items-center justify-center text-slate-400 font-bold text-xs">
                        {msg.senderName.charAt(0)}
                      </div>
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-slate-900">{msg.senderName}</span>
                            {!msg.isPublic && (
                              <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-[9px] font-black uppercase tracking-wider">
                                <LockIcon size={10} />
                                Nội bộ
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-medium text-slate-400">{new Date(msg.timestamp).toLocaleString('vi-VN')}</span>
                        </div>
                        <p className="text-sm font-medium text-slate-600 leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {selectedTicket.status === 'Hoàn thành' ? (
                  <div className="p-8 bg-slate-50 border-t border-slate-100 text-center">
                    <div className="flex items-center justify-center gap-2 text-slate-400 mb-2">
                      <LockIcon size={16} />
                      <p className="text-sm font-bold uppercase tracking-widest">Ticket đã đóng</p>
                    </div>
                    <p className="text-xs font-medium text-slate-500">Ticket này đã kết thúc xử lý. Vui lòng mở Ticket mới nếu có yêu cầu phát sinh.</p>
                  </div>
                ) : (
                  <div className="p-8 border-t border-slate-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setIsInternalNote(!isInternalNote)}
                          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                            isInternalNote 
                              ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-200' 
                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                          }`}
                        >
                          {isInternalNote ? <LockIcon size={12} /> : <UnlockIcon size={12} />}
                          {isInternalNote ? 'Chế độ: Ghi chú nội bộ' : 'Chế độ: Phản hồi công khai'}
                        </button>
                        <p className="text-[10px] font-medium text-slate-400 italic">
                          {isInternalNote 
                            ? 'Doanh nghiệp sẽ KHÔNG nhìn thấy nội dung này.' 
                            : 'Nội dung này sẽ được gửi tới tài khoản Doanh nghiệp.'}
                        </p>
                      </div>
                    </div>
                    <div className="relative">
                      <textarea 
                        rows={3}
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder={isInternalNote ? "Nhập ghi chú nghiệp vụ cho đồng nghiệp..." : "Nhập phản hồi cho doanh nghiệp..."}
                        className={`w-full p-4 rounded-2xl text-sm font-bold outline-none border-2 transition-all resize-none ${
                          isInternalNote 
                            ? 'bg-amber-50 border-amber-100 focus:border-amber-300 text-amber-900' 
                            : 'bg-slate-50 border-slate-100 focus:border-blue-400 text-slate-900'
                        }`}
                      />
                      <button 
                        onClick={() => {
                          if (!newComment) return;
                          toast.success('Đã gửi phản hồi');
                          setNewComment('');
                        }}
                        className={`absolute bottom-4 right-4 p-3 rounded-xl text-white shadow-lg transition-all ${
                          isInternalNote 
                            ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20' 
                            : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/20'
                        }`}
                      >
                        <Send size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MFA Modal */}
      <AnimatePresence>
        {isMFAModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100]"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] bg-white rounded-[32px] shadow-2xl z-[110] overflow-hidden border border-slate-100"
            >
              <div className="p-8 text-center space-y-6">
                <div className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center ${
                  mfaAction === 'lock' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  <ShieldAlert size={40} />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Xác thực thao tác nhạy cảm</h3>
                  <p className="text-sm font-medium text-slate-500 leading-relaxed">
                    Hành động {mfaAction === 'lock' ? 'Đình chỉ / Khóa' : 'Mở khóa'} doanh nghiệp yêu cầu xác thực đa yếu tố. Vui lòng nhập mật khẩu cấp 2.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="password"
                      value={mfaPassword}
                      onChange={(e) => setMfaPassword(e.target.value)}
                      placeholder="Nhập mật khẩu cấp 2 (Mặc định: 123456)"
                      className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-900 outline-none focus:ring-2 ring-blue-100 transition-all"
                    />
                  </div>
                  
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setIsMFAModalOpen(false)}
                      className="flex-1 py-4 border-2 border-slate-100 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-50 transition-all"
                    >
                      Hủy
                    </button>
                    <button 
                      onClick={handleMFAConfirm}
                      className={`flex-1 py-4 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg ${
                        mfaAction === 'lock' ? 'bg-red-600 hover:bg-red-700 shadow-red-600/20' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                      }`}
                    >
                      Xác nhận
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Violation Detail Modal */}
      <AnimatePresence>
        {selectedViolation && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl border border-slate-100 w-full max-w-xl overflow-hidden"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                      selectedViolation.severity === 'high' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                    }`}>
                      <AlertCircle size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-900 tracking-tight">Chi tiết Vi phạm</h2>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Mã vụ việc: {selectedViolation.id}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedViolation(null)}
                    className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-all"
                  >
                    <XCircle size={20} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung vi phạm</label>
                    <p className="text-sm font-bold text-slate-900">{selectedViolation.title}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mức độ</label>
                      <p className={`text-sm font-black uppercase ${
                        selectedViolation.severity === 'high' ? 'text-red-600' : 'text-amber-600'
                      }`}>
                        {selectedViolation.severity === 'high' ? 'Nghiêm trọng' : 'Trung bình'}
                      </p>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày ghi nhận</label>
                      <p className="text-sm font-bold text-slate-900">{selectedViolation.date}</p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mô tả chi tiết & Biện pháp khắc phục</label>
                    <p className="text-sm font-medium text-slate-600 leading-relaxed">
                      {selectedViolation.content || 'Đang cập nhật nội dung chi tiết từ biên bản kiểm tra...'}
                    </p>
                  </div>

                  {selectedViolation.status === 'closed' && (
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center gap-3 text-emerald-700">
                      <CheckCircle2 size={20} />
                      <div>
                        <p className="text-sm font-bold">Đã khắc phục xong</p>
                        <p className="text-xs font-medium opacity-80">Ngày hoàn tất: {selectedViolation.remediationDate || '2025-12-20'}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setSelectedViolation(null)}
                    className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all"
                  >
                    Đóng
                  </button>
                  <button className="flex-1 py-3 border-2 border-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                    <Download size={16} />
                    Tải biên bản
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <AnimatePresence>
        {isUploadModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden"
            >
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Tải lên Hồ sơ Pháp lý</h2>
                    <p className="text-sm font-medium text-slate-500">Sử dụng AI OCR để tự động trích xuất dữ liệu từ văn bản</p>
                  </div>
                  <button 
                    onClick={() => setIsUploadModalOpen(false)}
                    className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-all"
                  >
                    <XCircle size={20} />
                  </button>
                </div>

                {ocrStep === 'idle' && (
                  <div 
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) simulateOCR(file);
                      };
                      input.click();
                    }}
                    className="border-2 border-dashed border-slate-200 rounded-3xl p-12 flex flex-col items-center gap-4 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer group"
                  >
                    <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                      <FileUp size={32} />
                    </div>
                    <div className="text-center space-y-1">
                      <p className="font-bold text-slate-900">Kéo thả hoặc Click để tải lên</p>
                      <p className="text-xs text-slate-400 font-medium">Hỗ trợ PDF, JPG, PNG (Tối đa 20MB)</p>
                    </div>
                  </div>
                )}

                {(ocrStep === 'uploading' || ocrStep === 'ocr') && (
                  <div className="py-12 flex flex-col items-center gap-6">
                    <div className="relative">
                      <div className="w-24 h-24 rounded-full border-4 border-slate-100 border-t-blue-600 animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center text-blue-600">
                        {ocrStep === 'uploading' ? <FileUp size={32} /> : <Search size={32} />}
                      </div>
                    </div>
                    <div className="text-center space-y-2">
                      <p className="font-bold text-slate-900">
                        {ocrStep === 'uploading' ? 'Đang tải tệp lên...' : 'AI đang trích xuất dữ liệu...'}
                      </p>
                      <div className="w-64 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-blue-600"
                          initial={{ width: 0 }}
                          animate={{ width: ocrStep === 'uploading' ? `${uploadProgress}%` : '100%' }}
                        />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vui lòng không đóng cửa sổ này</p>
                    </div>
                  </div>
                )}

                {ocrStep === 'review' && (
                  <div className="space-y-6">
                    <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100 flex items-center gap-3 text-emerald-700">
                      <CheckCircle2 size={20} />
                      <p className="text-sm font-bold">Dữ liệu đã được trích xuất thành công. Vui lòng kiểm tra lại.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại giấy phép</label>
                        <input 
                          type="text" 
                          value={extractedData.type}
                          onChange={(e) => setExtractedData({...extractedData, type: e.target.value})}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-blue-400 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số hiệu</label>
                        <input 
                          type="text" 
                          value={extractedData.number}
                          onChange={(e) => setExtractedData({...extractedData, number: e.target.value})}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-blue-400 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cơ quan cấp</label>
                        <input 
                          type="text" 
                          value={extractedData.issuer}
                          onChange={(e) => setExtractedData({...extractedData, issuer: e.target.value})}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-blue-400 transition-all"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày hết hạn</label>
                        <input 
                          type="date" 
                          value={extractedData.expiryDate}
                          onChange={(e) => setExtractedData({...extractedData, expiryDate: e.target.value})}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 outline-none focus:border-blue-400 transition-all"
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button 
                        onClick={() => setOcrStep('idle')}
                        className="flex-1 py-3 border-2 border-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all"
                      >
                        Tải lại tệp khác
                      </button>
                      <button 
                        onClick={handleUploadSubmit}
                        className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                      >
                        Xác nhận & Lưu
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
