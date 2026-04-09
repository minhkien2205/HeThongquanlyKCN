import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, 
  Users, 
  ShieldCheck, 
  Layout, 
  ListTree, 
  Lock, 
  History,
  ChevronRight,
  Save,
  Plus,
  Search,
  Filter,
  MoreVertical,
  UserPlus,
  Trash2,
  Edit2,
  Edit3,
  X,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  ShieldAlert,
  Calendar,
  Download,
  Monitor,
  Globe,
  AlertTriangle,
  Mail,
  MessageSquare,
  Shield,
  FileUp,
  Eye,
  EyeOff,
  Send,
  BellRing,
  Clock,
  FileText,
  ToggleLeft,
  ToggleRight,
  Bell,
  Database,
  Map,
  Layers,
  Activity,
  CheckCircle,
  UploadCloud,
  ArrowRight
} from 'lucide-react';
import { MOCK_ROLES, MOCK_ZONES, MOCK_MASTER_DATA, MOCK_SYSTEM_CONFIG, PERMISSION_GROUPS, MOCK_SLA_RULES, MOCK_NOTIFICATION_TEMPLATES } from '../data/mockData';
import { User, Role, RolePermission, LoginLog, MasterDataCategory, MasterDataItem, IndustrialZone, ManagementUnit, Department, SystemConfig, SLARule, NotificationTemplate, AuditLog } from '../types';
import { useAuth } from '../AuthContext';
import { useConfig } from '../ConfigContext';
import { toast } from 'sonner';

type AdminTab = 
  | 'general' 
  | 'accounts' 
  | 'rbac' 
  | 'structure' 
  | 'categories' 
  | 'notification-sla'
  | 'gis-management'
  | 'security';

interface TabItem {
  id: AdminTab;
  label: string;
  icon: React.ElementType;
}

const TABS: TabItem[] = [
  { id: 'general', label: 'Cấu hình chung', icon: Settings },
  { id: 'accounts', label: 'Quản lý tài khoản', icon: Users },
  { id: 'rbac', label: 'Phân quyền và RBAC', icon: ShieldCheck },
  { id: 'structure', label: 'Cơ cấu tổ chức & KCN', icon: Layout },
  { id: 'categories', label: 'Danh mục dùng chung', icon: ListTree },
  { id: 'notification-sla', label: 'Thông báo & SLA', icon: Bell },
  { id: 'gis-management', label: 'Quản lý dữ liệu GIS & Layer', icon: Globe },
  { id: 'security', label: 'Bảo mật và Audit', icon: Lock },
];

import { auditService } from '../services/auditService';
import { NotificationMonitoring } from './NotificationMonitoring';

export const SystemAdmin: React.FC = () => {
  const { user: loggedInUser, hasPermission } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('general');
  const [zones, setZones] = useState<IndustrialZone[]>(MOCK_ZONES);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { 
      id: '1', 
      userId: 'admin-01',
      userName: 'Nguyễn Văn A', 
      userEmail: 'admin@smartipm.vn',
      action: 'Cập nhật', 
      module: 'Cấu hình', 
      summary: 'Cập nhật cấu hình SMTP',
      ipAddress: '14.232.12.45', 
      timestamp: '2026-03-23 10:45:12', 
      status: 'success',
      details: [
        { field: 'SMTP Server', oldValue: 'smtp.old.com', newValue: 'smtp.smartipm.vn' },
        { field: 'Port', oldValue: '25', newValue: '587' },
        { field: 'Encryption', oldValue: 'None', newValue: 'TLS' }
      ]
    },
    { 
      id: '2', 
      userId: 'user-02',
      userName: 'Trần Thị B', 
      userEmail: 'b.tran@gmail.com',
      action: 'Xóa', 
      module: 'Tài khoản', 
      summary: 'Xóa tài khoản: user_test_01',
      ipAddress: '14.232.12.45', 
      timestamp: '2026-03-23 10:30:05', 
      status: 'success' 
    },
    { 
      id: '3', 
      userId: 'system',
      userName: 'Hệ thống', 
      action: 'Đăng nhập', 
      module: 'Bảo mật', 
      summary: 'Phát hiện đăng nhập lạ',
      ipAddress: '103.x.x.x', 
      timestamp: '2026-03-23 09:15:44', 
      status: 'warning' 
    },
    { 
      id: '4', 
      userId: 'user-03',
      userName: 'Lê Văn C', 
      userEmail: 'c.le@smartipm.vn',
      action: 'Tải xuống tài liệu', 
      module: 'Báo cáo', 
      summary: 'Xuất báo cáo tổng hợp KCN',
      ipAddress: '14.232.12.45', 
      timestamp: '2026-03-23 08:00:21', 
      status: 'success' 
    },
    { 
      id: '5', 
      userId: 'admin-01',
      userName: 'Nguyễn Văn A', 
      userEmail: 'admin@smartipm.vn',
      action: 'Phân quyền', 
      module: 'RBAC', 
      summary: 'Thay đổi quyền hạn nhóm Cán bộ',
      ipAddress: '14.232.12.45', 
      timestamp: '2026-03-23 07:45:55', 
      status: 'success',
      details: [
        { field: 'Quyền xem báo cáo', oldValue: 'Không có', newValue: 'Có' },
        { field: 'Quyền xuất dữ liệu', oldValue: 'Không có', newValue: 'Có' }
      ]
    },
    { 
      id: '6', 
      userId: 'user-04',
      userName: 'Phạm Minh D', 
      userEmail: 'd.pham@enterprise.vn',
      action: 'Cập nhật', 
      module: 'Quản lý Doanh nghiệp', 
      summary: 'Sửa thông tin tài khoản Doanh nghiệp X',
      ipAddress: '103.x.x.x', 
      timestamp: '2026-03-22 15:20:10', 
      status: 'success',
      details: [
        { field: 'Tên người đại diện', oldValue: 'Nguyễn Văn Nam', newValue: 'Nguyễn Văn Hùng' },
        { field: 'Số điện thoại', oldValue: '0901234567', newValue: '0988776655' }
      ]
    },
  ]);

  useEffect(() => {
    const unsubscribe = auditService.subscribe((newLog) => {
      setAuditLogs(prev => [newLog, ...prev]);
    });
    return unsubscribe;
  }, []);

  // RBAC Check: Only users with 'create' or 'edit' permission for system_admin can access System Admin
  const hasAdminAccess = hasPermission('system_admin', 'view');
  
  if (!hasAdminAccess) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8">
        <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-6">
          <ShieldAlert size={48} />
        </div>
        <h2 className="text-4xl font-black text-slate-900 mb-2 font-serif italic tracking-tighter">403 Forbidden</h2>
        <p className="text-slate-500 text-lg font-medium text-center max-w-md">
          Bạn không có quyền truy cập vào module Quản trị hệ thống. Chỉ Super Admin mới có quyền quản lý cấu hình.
        </p>
        <button 
          onClick={() => window.location.href = '/'}
          className="mt-8 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl"
        >
          Quay lại Trang chủ
        </button>
      </div>
    );
  }

  const addLog = (action: string, module: string, status: 'success' | 'warning' | 'error' = 'success') => {
    const newLog: AuditLog = {
      id: Math.random().toString(36).substr(2, 9),
      userId: loggedInUser?.id || 'unknown',
      userName: loggedInUser?.fullName || 'Người dùng ẩn danh',
      userEmail: loggedInUser?.email,
      action,
      module,
      summary: action,
      ipAddress: '14.232.x.x',
      timestamp: new Date().toLocaleString('sv-SE'), // YYYY-MM-DD HH:mm:ss
      status
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'general':
        return <GeneralConfig onSave={() => addLog('Cập nhật cấu hình chung', 'Cấu hình')} />;
      case 'accounts':
        return (
          <AccountManagement 
            onLog={(action, module) => addLog(action, module)} 
            logs={auditLogs}
            zones={zones}
          />
        );
      case 'rbac':
        return <RBACManagement onUpdate={(msg) => addLog(msg, 'RBAC')} />;
      case 'structure':
        return <OrganizationalStructure onUpdate={(msg) => addLog(msg, 'Cơ cấu tổ chức')} zones={zones} setZones={setZones} />;
      case 'categories':
        return <SharedCategories onUpdate={(cat) => addLog(`Cập nhật danh mục: ${cat}`, 'Danh mục')} />;
      case 'notification-sla':
        return <NotificationSLASettings onLog={addLog} />;
      case 'gis-management':
        return <GISManagement onLog={addLog} />;
      case 'security':
        return <SecurityAudit logs={auditLogs} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6 shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Quản trị hệ thống</h1>
            <p className="text-slate-500 text-sm mt-1">Quản lý cấu hình, người dùng và bảo mật toàn hệ thống</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <History size={16} />
              Lịch sử thay đổi
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20">
              <Save size={16} />
              Lưu thay đổi
            </button>
          </div>
        </div>

        {/* Tabs Navigation */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-6xl mx-auto"
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

// --- Sub-components for each tab ---

const GeneralConfig = ({ onSave }: { onSave: () => void }) => {
  const { config: globalConfig, updateConfig } = useConfig();
  const [config, setConfig] = useState<SystemConfig>(globalConfig);
  const [logoPreview, setLogoPreview] = useState<string | null>(config.logoUrl || null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(config.faviconUrl || null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showSmtpPassword, setShowSmtpPassword] = useState(false);
  const [showSmsApiKey, setShowSmsApiKey] = useState(false);
  const [newFormat, setNewFormat] = useState('');

  // Initialize SMS API Key from environment variable as per requirement
  useEffect(() => {
    const envSmsKey = (import.meta as any).env.VITE_SMS_API_KEY;
    if (envSmsKey) {
      setConfig(prev => ({
        ...prev,
        smsConfig: {
          ...prev.smsConfig!,
          apiKey: envSmsKey
        }
      }));
    }
  }, []);

  const [testModal, setTestModal] = useState<{ show: boolean; type: 'email' | 'sms'; target: string }>({
    show: false,
    type: 'email',
    target: ''
  });
  const [isTesting, setIsTesting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'favicon') => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (<= 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, [type]: 'Dung lượng file không được vượt quá 2MB' }));
      return;
    }

    // Validate file format
    const allowedFormats = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/x-icon', 'image/vnd.microsoft.icon'];
    if (!allowedFormats.includes(file.type)) {
      setErrors(prev => ({ ...prev, [type]: 'Định dạng file không hỗ trợ (.png, .jpg, .svg, .ico)' }));
      return;
    }

    setErrors(prev => ({ ...prev, [type]: '' }));
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      if (type === 'logo') {
        setLogoPreview(result);
        setConfig(prev => ({ ...prev, logoUrl: result }));
      } else {
        setFaviconPreview(result);
        setConfig(prev => ({ ...prev, faviconUrl: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTestConnection = async () => {
    if (!testModal.target) {
      toast.error(`Vui lòng nhập ${testModal.type === 'email' ? 'địa chỉ email' : 'số điện thoại'} thử nghiệm`);
      return;
    }

    setIsTesting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsTesting(false);
    if (testModal.target.includes('error')) {
      toast.error('Kết nối thất bại: Mã lỗi 500 - Server Unreachable');
    } else {
      toast.success('Kết nối thành công! Tin nhắn thử nghiệm đã được gửi.');
      setTestModal({ ...testModal, show: false });
    }
  };

  const handleSave = () => {
    // Basic validation
    const newErrors: Record<string, string> = {};
    if (!config.appName) newErrors.appName = 'Tên ứng dụng không được để trống';
    if (config.supportEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.supportEmail)) {
      newErrors.supportEmail = 'Email không hợp lệ';
    }
    if (config.supportPhone && config.supportPhone.length < 3) {
      newErrors.supportPhone = 'Số điện thoại quá ngắn';
    }

    // Validate System Parameters
    if (config.parameters) {
      if (isNaN(config.parameters.maxUploadSizeMB) || config.parameters.maxUploadSizeMB < 25 || config.parameters.maxUploadSizeMB > 75) {
        newErrors.maxUploadSizeMB = 'Dung lượng phải từ 25MB đến 75MB';
      }
      if (isNaN(config.parameters.sessionTimeoutMinutes) || config.parameters.sessionTimeoutMinutes < 15 || config.parameters.sessionTimeoutMinutes > 30) {
        newErrors.sessionTimeoutMinutes = 'Thời gian phải từ 15 đến 30 phút';
      }
      if (isNaN(config.parameters.maxLoginFailures) || config.parameters.maxLoginFailures < 5) {
        newErrors.maxLoginFailures = 'Số lần phải từ 5 lần trở lên';
      }
      if (isNaN(config.parameters.passwordPolicy.minLength) || config.parameters.passwordPolicy.minLength < 8) {
        newErrors.passwordPolicy_minLength = 'Độ dài tối thiểu phải từ 8 ký tự';
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Vui lòng kiểm tra lại các thông số cấu hình');
      return;
    }

    // Call backend to save and encrypt sensitive data
    const saveConfig = async () => {
      setIsSaving(true);
      try {
        const response = await fetch('/api/config/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ config })
        });
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          console.error('Server returned non-JSON response:', text.substring(0, 100));
          throw new Error('Server returned invalid response format (HTML instead of JSON)');
        }

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to save config');
        }
        
        const result = await response.json();
        onSave();
        updateConfig(config);
        setSuccessMessage(result.message || 'Cập nhật cấu hình hệ thống thành công');
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (error) {
        console.error('Error saving config:', error);
        toast.error(error instanceof Error ? error.message : 'Lỗi khi lưu cấu hình lên server');
      } finally {
        setIsSaving(false);
      }
    };

    saveConfig();
  };

  return (
    <div className="space-y-6 pb-20">
      {successMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-700"
        >
          <CheckCircle2 size={20} />
          <span className="text-sm font-bold">{successMessage}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Info */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Settings size={20} className="text-blue-600" />
            Thông tin hệ thống
          </h3>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tên ứng dụng (*)</label>
              <input 
                type="text" 
                value={config.appName} 
                onChange={(e) => {
                  setConfig(prev => ({ ...prev, appName: e.target.value }));
                  if (errors.appName) setErrors(prev => ({ ...prev, appName: '' }));
                }}
                className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.appName ? 'border-red-500' : 'border-slate-200'}`} 
              />
              {errors.appName && <p className="text-[10px] text-red-500 font-bold">{errors.appName}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email hỗ trợ</label>
                <input 
                  type="email" 
                  value={config.supportEmail} 
                  onChange={(e) => {
                    setConfig(prev => ({ ...prev, supportEmail: e.target.value }));
                    if (errors.supportEmail) setErrors(prev => ({ ...prev, supportEmail: '' }));
                  }}
                  className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.supportEmail ? 'border-red-500' : 'border-slate-200'}`} 
                />
                {errors.supportEmail && <p className="text-[10px] text-red-500 font-bold">{errors.supportEmail}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Số điện thoại hỗ trợ</label>
                <input 
                  type="text" 
                  value={config.supportPhone} 
                  onChange={(e) => {
                    setConfig(prev => ({ ...prev, supportPhone: e.target.value }));
                    if (errors.supportPhone) setErrors(prev => ({ ...prev, supportPhone: '' }));
                  }}
                  className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.supportPhone ? 'border-red-500' : 'border-slate-200'}`} 
                />
                {errors.supportPhone && <p className="text-[10px] text-red-500 font-bold">{errors.supportPhone}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Brand Assets */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layout size={20} className="text-blue-600" />
            Nhận diện thương hiệu
          </h3>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Logo ứng dụng</label>
              <div className="relative group">
                <div className="w-full aspect-video bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center overflow-hidden">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Logo Preview" className="max-h-full object-contain" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="text-center p-4">
                      <Plus size={24} className="mx-auto text-slate-400 mb-2" />
                      <p className="text-[10px] text-slate-400 font-medium">Tải lên Logo</p>
                    </div>
                  )}
                </div>
                <input 
                  type="file" 
                  accept=".png,.jpg,.jpeg,.svg"
                  onChange={(e) => handleFileChange(e, 'logo')}
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                />
              </div>
              <p className="text-[10px] text-slate-400 italic">Hỗ trợ: .png, .jpg, .svg (Tối đa 2MB)</p>
              {errors.logo && <p className="text-[10px] text-red-500 font-bold">{errors.logo}</p>}
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Favicon</label>
              <div className="relative group">
                <div className="w-16 h-16 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center overflow-hidden">
                  {faviconPreview ? (
                    <img src={faviconPreview} alt="Favicon Preview" className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
                  ) : (
                    <Plus size={16} className="text-slate-400" />
                  )}
                </div>
                <input 
                  type="file" 
                  accept=".ico,.png"
                  onChange={(e) => handleFileChange(e, 'favicon')}
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                />
              </div>
              <p className="text-[10px] text-slate-400 italic">Hỗ trợ: .ico, .png (Tối đa 2MB)</p>
              {errors.favicon && <p className="text-[10px] text-red-500 font-bold">{errors.favicon}</p>}
            </div>
          </div>
        </div>

        {/* Email SMTP Configuration */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Mail size={20} className="text-blue-600" />
              Cấu hình Email SMTP
            </h3>
            <button 
              onClick={() => setTestModal({ show: true, type: 'email', target: '' })}
              className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-2"
            >
              <Send size={14} />
              Gửi Test
            </button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">SMTP Server</label>
                <input 
                  type="text" 
                  value={config.emailConfig?.smtpServer} 
                  onChange={(e) => setConfig(prev => ({ ...prev, emailConfig: { ...prev.emailConfig!, smtpServer: e.target.value } }))}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Port</label>
                <input 
                  type="number" 
                  value={isNaN(config.emailConfig?.port || NaN) ? '' : config.emailConfig?.port} 
                  onChange={(e) => {
                    const val = e.target.value === '' ? NaN : parseInt(e.target.value);
                    setConfig(prev => ({ ...prev, emailConfig: { ...prev.emailConfig!, port: val } }));
                  }}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Username</label>
                <input 
                  type="text" 
                  value={config.emailConfig?.username} 
                  onChange={(e) => setConfig(prev => ({ ...prev, emailConfig: { ...prev.emailConfig!, username: e.target.value } }))}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                <div className="relative">
                  <input 
                    type={showSmtpPassword ? "text" : "password"} 
                    value={config.emailConfig?.password} 
                    onChange={(e) => setConfig(prev => ({ ...prev, emailConfig: { ...prev.emailConfig!, password: e.target.value } }))}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 pr-10" 
                  />
                  <button 
                    onClick={() => setShowSmtpPassword(!showSmtpPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showSmtpPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mã hóa (SSL/TLS)</label>
              <select 
                value={config.emailConfig?.encryption}
                onChange={(e) => setConfig(prev => ({ ...prev, emailConfig: { ...prev.emailConfig!, encryption: e.target.value as any } }))}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="None">None</option>
                <option value="SSL">SSL</option>
                <option value="TLS">TLS</option>
              </select>
            </div>
          </div>
        </div>

        {/* SMS Gateway Configuration */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare size={20} className="text-blue-600" />
              Cấu hình SMS Gateway
            </h3>
            <button 
              onClick={() => setTestModal({ show: true, type: 'sms', target: '' })}
              className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors flex items-center gap-2"
            >
              <Send size={14} />
              Gửi Test
            </button>
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">API URL</label>
              <input 
                type="text" 
                value={config.smsConfig?.apiUrl} 
                onChange={(e) => setConfig(prev => ({ ...prev, smsConfig: { ...prev.smsConfig!, apiUrl: e.target.value } }))}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">API Key / Token (Cấu hình qua .env)</label>
              <div className="relative">
                <input 
                  type={showSmsApiKey ? "text" : "password"} 
                  value={config.smsConfig?.apiKey} 
                  readOnly
                  className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm focus:outline-none cursor-not-allowed opacity-70 pr-10" 
                  placeholder="••••••••••••••••"
                />
                <button 
                  onClick={() => setShowSmsApiKey(!showSmsApiKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showSmsApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-[10px] text-slate-400 italic">Trường này được DevOps cấu hình bảo mật, không cho phép chỉnh sửa trực tiếp.</p>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Brandname</label>
              <input 
                type="text" 
                value={config.smsConfig?.brandname} 
                onChange={(e) => setConfig(prev => ({ ...prev, smsConfig: { ...prev.smsConfig!, brandname: e.target.value } }))}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
              />
            </div>
          </div>
        </div>

        {/* System Parameters */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ListTree size={20} className="text-blue-600" />
            Cấu hình Tham số hệ thống
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* File Upload Limits */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <FileUp size={16} className="text-slate-400" />
                Giới hạn tệp tin
              </h4>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Dung lượng tối đa (MB)</label>
                  <input 
                    type="number" 
                    value={isNaN(config.parameters?.maxUploadSizeMB || NaN) ? '' : config.parameters?.maxUploadSizeMB} 
                    onChange={(e) => {
                      const val = e.target.value === '' ? NaN : parseInt(e.target.value);
                      setConfig(prev => ({ ...prev, parameters: { ...prev.parameters!, maxUploadSizeMB: val } }));
                      if (errors.maxUploadSizeMB) setErrors(prev => ({ ...prev, maxUploadSizeMB: '' }));
                    }}
                    className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.maxUploadSizeMB ? 'border-red-500' : 'border-slate-200'}`} 
                  />
                  {errors.maxUploadSizeMB && <p className="text-[10px] text-red-500 font-bold">{errors.maxUploadSizeMB}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Định dạng cho phép</label>
                  <div className="flex flex-wrap gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg min-h-[80px]">
                    {config.parameters?.allowedFileFormats.map(format => (
                      <span key={format} className="px-2 py-1 bg-white border border-slate-200 rounded text-[10px] font-bold text-slate-600 flex items-center gap-1">
                        {format}
                        <button 
                          onClick={() => setConfig(prev => ({ 
                            ...prev, 
                            parameters: { 
                              ...prev.parameters!, 
                              allowedFileFormats: prev.parameters!.allowedFileFormats.filter(f => f !== format) 
                            } 
                          }))}
                          className="text-slate-400 hover:text-red-500"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                    <div className="flex items-center gap-1">
                      <input 
                        type="text"
                        value={newFormat}
                        onChange={(e) => setNewFormat(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && newFormat) {
                            const format = newFormat.startsWith('.') ? newFormat : `.${newFormat}`;
                            if (!config.parameters?.allowedFileFormats.includes(format)) {
                              setConfig(prev => ({
                                ...prev,
                                parameters: {
                                  ...prev.parameters!,
                                  allowedFileFormats: [...prev.parameters!.allowedFileFormats, format]
                                }
                              }));
                            }
                            setNewFormat('');
                          }
                        }}
                        placeholder=".ext"
                        className="w-16 px-2 py-1 bg-white border border-slate-200 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button 
                        onClick={() => {
                          if (newFormat) {
                            const format = newFormat.startsWith('.') ? newFormat : `.${newFormat}`;
                            if (!config.parameters?.allowedFileFormats.includes(format)) {
                              setConfig(prev => ({
                                ...prev,
                                parameters: {
                                  ...prev.parameters!,
                                  allowedFileFormats: [...prev.parameters!.allowedFileFormats, format]
                                }
                              }));
                            }
                            setNewFormat('');
                          }
                        }}
                        className="px-2 py-1 border border-dashed border-slate-300 rounded text-[10px] font-bold text-slate-400 hover:border-blue-500 hover:text-blue-500 transition-colors"
                      >
                        + Thêm
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Parameters */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Shield size={16} className="text-slate-400" />
                Bảo mật hệ thống
              </h4>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Hết hạn phiên (phút)</label>
                  <input 
                    type="number" 
                    value={isNaN(config.parameters?.sessionTimeoutMinutes || NaN) ? '' : config.parameters?.sessionTimeoutMinutes} 
                    onChange={(e) => {
                      const val = e.target.value === '' ? NaN : parseInt(e.target.value);
                      setConfig(prev => ({ ...prev, parameters: { ...prev.parameters!, sessionTimeoutMinutes: val } }));
                      if (errors.sessionTimeoutMinutes) setErrors(prev => ({ ...prev, sessionTimeoutMinutes: '' }));
                    }}
                    className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.sessionTimeoutMinutes ? 'border-red-500' : 'border-slate-200'}`} 
                  />
                  {errors.sessionTimeoutMinutes && <p className="text-[10px] text-red-500 font-bold">{errors.sessionTimeoutMinutes}</p>}
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Số lần sai mật khẩu tối đa</label>
                  <input 
                    type="number" 
                    value={isNaN(config.parameters?.maxLoginFailures || NaN) ? '' : config.parameters?.maxLoginFailures} 
                    onChange={(e) => {
                      const val = e.target.value === '' ? NaN : parseInt(e.target.value);
                      setConfig(prev => ({ ...prev, parameters: { ...prev.parameters!, maxLoginFailures: val } }));
                      if (errors.maxLoginFailures) setErrors(prev => ({ ...prev, maxLoginFailures: '' }));
                    }}
                    className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.maxLoginFailures ? 'border-red-500' : 'border-slate-200'}`} 
                  />
                  {errors.maxLoginFailures && <p className="text-[10px] text-red-500 font-bold">{errors.maxLoginFailures}</p>}
                </div>
              </div>
            </div>

            {/* Password Policy */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <Lock size={16} className="text-slate-400" />
                Chính sách mật khẩu
              </h4>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Độ dài tối thiểu</label>
                  <input 
                    type="number" 
                    value={isNaN(config.parameters?.passwordPolicy.minLength || NaN) ? '' : config.parameters?.passwordPolicy.minLength} 
                    onChange={(e) => {
                      const val = e.target.value === '' ? NaN : parseInt(e.target.value);
                      setConfig(prev => ({ 
                        ...prev, 
                        parameters: { 
                          ...prev.parameters!, 
                          passwordPolicy: { ...prev.parameters!.passwordPolicy, minLength: val } 
                        } 
                      }));
                      if (errors.passwordPolicy_minLength) setErrors(prev => ({ ...prev, passwordPolicy_minLength: '' }));
                    }}
                    className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.passwordPolicy_minLength ? 'border-red-500' : 'border-slate-200'}`} 
                  />
                  {errors.passwordPolicy_minLength && <p className="text-[10px] text-red-500 font-bold">{errors.passwordPolicy_minLength}</p>}
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={config.parameters?.passwordPolicy.requireUppercase}
                      onChange={(e) => setConfig(prev => ({ 
                        ...prev, 
                        parameters: { 
                          ...prev.parameters!, 
                          passwordPolicy: { ...prev.parameters!.passwordPolicy, requireUppercase: e.target.checked } 
                        } 
                      }))}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors">Bắt buộc chữ hoa</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={config.parameters?.passwordPolicy.requireNumber}
                      onChange={(e) => setConfig(prev => ({ 
                        ...prev, 
                        parameters: { 
                          ...prev.parameters!, 
                          passwordPolicy: { ...prev.parameters!.passwordPolicy, requireNumber: e.target.checked } 
                        } 
                      }))}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors">Bắt buộc chữ số</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={config.parameters?.passwordPolicy.requireSpecialChar}
                      onChange={(e) => setConfig(prev => ({ 
                        ...prev, 
                        parameters: { 
                          ...prev.parameters!, 
                          passwordPolicy: { ...prev.parameters!.passwordPolicy, requireSpecialChar: e.target.checked } 
                        } 
                      }))}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-600 group-hover:text-slate-900 transition-colors">Bắt buộc ký tự đặc biệt</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Test Connection Modal */}
      <AnimatePresence>
        {testModal.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Send size={18} className="text-blue-600" />
                  Gửi thử nghiệm {testModal.type === 'email' ? 'Email' : 'SMS'}
                </h3>
                <button 
                  onClick={() => setTestModal({ ...testModal, show: false })}
                  className="p-1 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-slate-500">
                  Hệ thống sẽ gửi một tin nhắn thử nghiệm đến {testModal.type === 'email' ? 'địa chỉ email' : 'số điện thoại'} dưới đây để kiểm tra kết nối máy chủ.
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {testModal.type === 'email' ? 'Email người nhận' : 'Số điện thoại nhận'}
                  </label>
                  <input 
                    type={testModal.type === 'email' ? 'email' : 'text'}
                    placeholder={testModal.type === 'email' ? 'example@gmail.com' : '0987654321'}
                    value={testModal.target}
                    onChange={(e) => setTestModal({ ...testModal, target: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <p className="text-[10px] text-slate-400 italic">Mẹo: Nhập "error" để giả lập lỗi kết nối.</p>
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  onClick={() => setTestModal({ ...testModal, show: false })}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Hủy
                </button>
                <button 
                  disabled={isTesting}
                  onClick={handleTestConnection}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {isTesting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Đang kết nối...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Gửi ngay
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-8 right-8 z-50">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/40 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save size={20} />
          )}
          {isSaving ? 'Đang lưu...' : 'Lưu tất cả cấu hình'}
        </button>
      </div>
    </div>
  );
};

const AccountManagement = ({ onLog, logs, zones }: { onLog: (action: string, module: string) => void, logs: AuditLog[], zones: IndustrialZone[] }) => {
  const { user: loggedInUser, logout, allUsers: users, setAllUsers: setUsers, roles } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [modalTab, setModalTab] = useState<'info' | 'audit'>('info');
  const [showConfirmModal, setShowConfirmModal] = useState<{ show: boolean; user: User | null; action: 'lock' | 'unlock' | 'reset_mfa' }>({
    show: false,
    user: null,
    action: 'lock'
  });
  const [editMode, setEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<User>>({
    status: 'active',
    gender: 'Nam',
    mfaEnabled: false,
    dataScope: 'Toàn hệ thống'
  });

  const isEnterpriseRole = formData.role === 'Đại diện Doanh nghiệp';
  
  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const requiredFields = ['fullName', 'email', 'phone', 'dob', 'role', 'dataScope'];
    
    requiredFields.forEach(field => {
      if (!formData[field as keyof User]) {
        newErrors[field] = 'Vui lòng nhập/chọn thông tin bắt buộc.';
      }
    });

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email không hợp lệ';
    }

    if (formData.phone && (!/^0\d{9}$/.test(formData.phone))) {
      newErrors.phone = 'Số điện thoại phải bao gồm 10 chữ số và bắt đầu bằng số 0';
    }

    // Duplicate check for new users
    if (!editMode) {
      if (users.some(u => u.email === formData.email)) {
        newErrors.email = 'Mã tài khoản hoặc E-mail này đã tồn tại trên hệ thống. Vui lòng kiểm tra lại.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenAdd = () => {
    setEditMode(false);
    setCurrentUser(null);
    setFormData({
      status: 'active',
      gender: 'Nam',
      mfaEnabled: false,
      dataScope: 'Toàn hệ thống',
      dob: '',
      fullName: '',
      email: '',
      phone: '',
      address: '',
      position: '',
      role: 'Cán bộ quản lý'
    });
    setErrors({});
    setModalTab('info');
    setShowModal(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditMode(true);
    setCurrentUser(user);
    setFormData({ ...user });
    setErrors({});
    setModalTab('info');
    setShowModal(true);
  };

  const handleQuickToggleStatus = (user: User) => {
    if (user.id === loggedInUser?.id) {
      setSuccessMessage('Bạn không thể tự vô hiệu hóa tài khoản của chính mình.');
      setTimeout(() => setSuccessMessage(null), 3000);
      return;
    }

    setShowConfirmModal({
      show: true,
      user,
      action: user.status === 'active' ? 'lock' : 'unlock'
    });
  };

  const handleResetMFA = (user: User) => {
    if (user.id === loggedInUser?.id) {
      setSuccessMessage('Bạn không thể tự Reset MFA cho chính mình. Vui lòng liên hệ Super Admin nếu cần hỗ trợ.');
      setTimeout(() => setSuccessMessage(null), 3000);
      return;
    }

    setShowConfirmModal({
      show: true,
      user,
      action: 'reset_mfa'
    });
  };

  const confirmToggleStatus = () => {
    const { user, action } = showConfirmModal;
    if (!user) return;

    if (action === 'reset_mfa') {
      const updatedUsers = users.map(u => u.id === user.id ? { ...u, mfaEnabled: false, mfaSetupRequired: true } as User : u);
      setUsers(updatedUsers);
      onLog(`Reset MFA cho tài khoản: ${user.fullName}`, 'Tài khoản');
      setSuccessMessage('Reset MFA thành công');
    } else {
      const newStatus = action === 'lock' ? 'locked' : 'active';
      const updatedUsers = users.map(u => u.id === user.id ? { ...u, status: newStatus } as User : u);
      setUsers(updatedUsers);

      const logAction = action === 'lock' ? 'Khóa tài khoản' : 'Mở khóa tài khoản';
      onLog(`${logAction}: ${user.fullName}`, 'Tài khoản');
      
      setSuccessMessage(`${logAction} thành công`);

      // Force logout if self (though UI prevents it)
      if (user.id === loggedInUser?.id && newStatus === 'locked') {
        logout();
      }
    }
    
    setShowConfirmModal({ show: false, user: null, action: 'lock' });
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleSave = () => {
    if (!validate()) return;

    if (editMode && currentUser) {
      // Update
      const updatedUsers = users.map(u => u.id === currentUser.id ? { ...u, ...formData } as User : u);
      setUsers(updatedUsers);

      // Status change logging
      if (formData.status !== currentUser.status) {
        const action = formData.status === 'locked' ? 'Khóa tài khoản' : 'Mở khóa tài khoản';
        onLog(`${action}: ${currentUser.fullName}`, 'Tài khoản');
      } else {
        onLog(`Cập nhật tài khoản: ${currentUser.fullName}`, 'Tài khoản');
      }

      setSuccessMessage('Cập nhật thông tin thành công');

      // Force logout if self-locked (though UI prevents it, good to have logic)
      if (currentUser.id === loggedInUser?.id && formData.status === 'locked') {
        logout();
        return;
      }
    } else {
      // Create
      const newId = Math.random().toString(36).substr(2, 8).toUpperCase();
      const newUser: User = {
        ...formData as User,
        id: newId,
        username: formData.username || formData.phone || '',
        avatar: formData.fullName ? formData.fullName[0].toUpperCase() : 'U',
        mfaEnabled: formData.mfaEnabled || false,
        status: formData.status || 'active'
      };
      setUsers([newUser, ...users]);
      onLog(`Tạo mới tài khoản: ${newUser.fullName}`, 'Tài khoản');
      setSuccessMessage('Thêm tài khoản thành công');
    }

    setShowModal(false);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Filtering Logic
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.phone && user.phone.includes(searchQuery)) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesRole = roleFilter.length === 0 || roleFilter.includes(user.role);
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + rowsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const availableRoles = roles.map(r => r.name);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Tìm kiếm tài khoản, email, SĐT..." 
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Vai trò:</span>
            <select 
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              onChange={(e) => {
                const val = e.target.value;
                setRoleFilter(val === 'all' ? [] : [val]);
                setCurrentPage(1);
              }}
            >
              <option value="all">Tất cả vai trò</option>
              {availableRoles.map(roleName => (
                <option key={roleName} value={roleName}>{roleName}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Trạng thái:</span>
            <select 
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Bị khóa</option>
            </select>
          </div>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
          >
            <UserPlus size={16} />
            Thêm tài khoản
          </button>
        </div>
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 right-8 z-[60] bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-xl flex items-center gap-3"
          >
            <CheckCircle2 size={20} />
            <span className="font-bold text-sm">{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Người dùng / Tên đăng nhập</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Email / SĐT</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vai trò</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">MFA</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm shrink-0">
                          {user.avatar || user.fullName[0]}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-900">{user.fullName}</span>
                          <span className="text-xs text-slate-400 font-mono">@{user.username}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-600">{user.email}</span>
                        <span className="text-xs text-slate-400">{user.phone || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold whitespace-nowrap">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <span className={`text-[10px] font-bold ${user.status === 'active' ? 'text-emerald-600' : 'text-red-600'}`}>
                          {user.status === 'active' ? 'Đang hoạt động' : 'Bị khóa'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`flex items-center gap-1.5 ${user.mfaEnabled ? 'text-blue-600' : 'text-slate-300'}`}>
                        <ShieldCheck size={14} />
                        <span className="text-[10px] font-bold">{user.mfaEnabled ? 'Đã bật' : 'Chưa thiết lập MFA'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenEdit(user)}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-md transition-colors" 
                          title="Chỉnh sửa"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleQuickToggleStatus(user)}
                          className={`p-1.5 rounded-md transition-colors ${
                            user.status === 'active' 
                              ? 'hover:bg-red-50 text-red-600' 
                              : 'hover:bg-emerald-50 text-emerald-600'
                          } ${user.id === loggedInUser?.id ? 'opacity-30 cursor-not-allowed' : ''}`}
                          title={user.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                          disabled={user.id === loggedInUser?.id}
                        >
                          {user.status === 'active' ? <Lock size={14} /> : <ShieldCheck size={14} />}
                        </button>
                        <button 
                          onClick={() => handleResetMFA(user)}
                          className={`p-1.5 rounded-md transition-colors ${
                            user.mfaEnabled 
                              ? 'hover:bg-amber-50 text-amber-600' 
                              : 'opacity-30 cursor-not-allowed text-slate-300'
                          } ${user.id === loggedInUser?.id ? 'opacity-30 cursor-not-allowed' : ''}`}
                          title="Reset MFA"
                          disabled={!user.mfaEnabled || user.id === loggedInUser?.id}
                        >
                          <ShieldAlert size={14} />
                        </button>
                        <button className="p-1.5 hover:bg-slate-100 text-slate-400 rounded-md transition-colors">
                          <MoreVertical size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <ShieldAlert size={48} strokeWidth={1} />
                      <p className="text-sm font-medium">Không tìm thấy dữ liệu</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {filteredUsers.length > 0 && (
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-500">
                Hiển thị <span className="font-bold text-slate-900">{startIndex + 1}</span> - <span className="font-bold text-slate-900">{Math.min(startIndex + rowsPerPage, filteredUsers.length)}</span> trên <span className="font-bold text-slate-900">{filteredUsers.length}</span> tài khoản
              </span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Số dòng:</span>
                <select 
                  value={rowsPerPage}
                  onChange={(e) => {
                    setRowsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (totalPages > 5 && currentPage > 3) {
                    pageNum = currentPage - 3 + i + 1;
                    if (pageNum > totalPages) pageNum = totalPages - (4 - i);
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        currentPage === pageNum 
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                          : 'hover:bg-white text-slate-600'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRightIcon size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Quick Toggle */}
      <AnimatePresence>
        {showConfirmModal.show && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfirmModal({ show: false, user: null, action: 'lock' })}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 space-y-6"
            >
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
                showConfirmModal.action === 'lock' 
                  ? 'bg-red-50 text-red-600' 
                  : showConfirmModal.action === 'reset_mfa'
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}>
                {showConfirmModal.action === 'lock' ? <Lock size={32} /> : showConfirmModal.action === 'reset_mfa' ? <ShieldAlert size={32} /> : <ShieldCheck size={32} />}
              </div>
              
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-slate-900">
                  {showConfirmModal.action === 'lock' 
                    ? 'Xác nhận khóa tài khoản' 
                    : showConfirmModal.action === 'reset_mfa'
                    ? 'Xác nhận Reset MFA'
                    : 'Xác nhận mở khóa'}
                </h3>
                <p className="text-sm text-slate-500">
                  {showConfirmModal.action === 'reset_mfa' 
                    ? `Bạn có chắc chắn muốn xóa cấu hình MFA hiện tại của tài khoản`
                    : `Bạn có chắc chắn muốn ${showConfirmModal.action === 'lock' ? 'vô hiệu hóa' : 'kích hoạt lại'} tài khoản`}
                  <span className="font-bold text-slate-900"> {showConfirmModal.user?.fullName}</span>?
                  {showConfirmModal.action === 'reset_mfa' && (
                    <span className="block mt-2 text-amber-600 font-medium italic">
                      * Người dùng sẽ bắt buộc phải thiết lập lại MFA ở lần đăng nhập tới.
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowConfirmModal({ show: false, user: null, action: 'lock' })}
                  className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={confirmToggleStatus}
                  className={`flex-1 px-6 py-3 text-white rounded-xl text-sm font-bold transition-all shadow-lg ${
                    showConfirmModal.action === 'lock' 
                      ? 'bg-red-600 hover:bg-red-700 shadow-red-600/20' 
                      : showConfirmModal.action === 'reset_mfa'
                      ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
                      : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
                  }`}
                >
                  Xác nhận
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Account Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="px-8 py-6 flex items-center justify-between border-b border-slate-100 shrink-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                    {editMode ? <Edit2 className="text-white" size={24} /> : <UserPlus className="text-white" size={24} />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">{editMode ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}</h2>
                    {!editMode && (
                      <p className="text-sm text-amber-600 font-bold mt-1">
                        Tài khoản sẽ được tự động tạo Mã với mật khẩu mặc định <span className="underline">abc@1234</span>
                      </p>
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"
                >
                  <XCircle size={24} />
                </button>
              </div>

              {/* Modal Tabs */}
              {editMode && (
                <div className="px-8 flex items-center gap-8 border-b border-slate-100 shrink-0">
                  <button 
                    onClick={() => setModalTab('info')}
                    className={`py-4 text-sm font-bold transition-all relative ${
                      modalTab === 'info' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Thông tin tài khoản
                    {modalTab === 'info' && (
                      <motion.div layoutId="modalTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                    )}
                  </button>
                  <button 
                    onClick={() => setModalTab('audit')}
                    className={`py-4 text-sm font-bold transition-all relative ${
                      modalTab === 'audit' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Lịch sử hoạt động
                    {modalTab === 'audit' && (
                      <motion.div layoutId="modalTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
                    )}
                  </button>
                </div>
              )}

              {/* Modal Body */}
              <div className="p-8 overflow-y-auto flex-1">
                {modalTab === 'info' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  {/* Left Section: Basic Info */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-blue-600">
                      <Users size={16} />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Thông tin cơ bản</h3>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Avatar Upload Placeholder */}
                      <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <div className="w-16 h-16 bg-white rounded-full border border-slate-200 flex items-center justify-center text-slate-300">
                          <Plus size={24} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-700">Ảnh đại diện</p>
                          <p className="text-[10px] text-slate-400">Hỗ trợ png, jpg, jpeg</p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500">Họ và tên *</label>
                        <input 
                          type="text" 
                          disabled={editMode}
                          value={formData.fullName || ''}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="Nguyễn Văn A" 
                          className={`w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all ${
                            editMode ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed' : 'bg-slate-50 border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                          }`} 
                        />
                        {errors.fullName && <p className="text-[10px] text-red-500 font-bold">{errors.fullName}</p>}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500">Giới tính *</label>
                          <div className="flex items-center gap-4 mt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                name="gender" 
                                checked={formData.gender === 'Nam'}
                                onChange={() => setFormData({ ...formData, gender: 'Nam' })}
                                className="w-4 h-4 text-blue-600" 
                              />
                              <span className="text-sm text-slate-600">Nam</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                name="gender" 
                                checked={formData.gender === 'Nữ'}
                                onChange={() => setFormData({ ...formData, gender: 'Nữ' })}
                                className="w-4 h-4 text-blue-600" 
                              />
                              <span className="text-sm text-slate-600">Nữ</span>
                            </label>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500">Ngày sinh *</label>
                          <input 
                            type="date" 
                            value={formData.dob || ''}
                            onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" 
                          />
                          {errors.dob && <p className="text-[10px] text-red-500 font-bold">{errors.dob}</p>}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500">Email *</label>
                        <input 
                          type="email" 
                          disabled={editMode}
                          value={formData.email || ''}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="example@gmail.com" 
                          className={`w-full px-4 py-2.5 border rounded-xl text-sm outline-none transition-all ${
                            editMode ? 'bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed' : 'bg-slate-50 border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                          }`} 
                        />
                        {errors.email && <p className="text-[10px] text-red-500 font-bold">{errors.email}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500">Số điện thoại *</label>
                        <input 
                          type="text" 
                          value={formData.phone || ''}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="090XXXXXXX" 
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" 
                        />
                        {errors.phone && <p className="text-[10px] text-red-500 font-bold">{errors.phone}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500">Địa chỉ</label>
                        <textarea 
                          rows={2}
                          value={formData.address || ''}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          placeholder="Nhập địa chỉ..." 
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all resize-none" 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Section: Work & Permissions */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2 text-blue-600">
                      <ShieldCheck size={16} />
                      <h3 className="text-[10px] font-black uppercase tracking-widest">Công tác & phân quyền</h3>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500">Mã tài khoản</label>
                          <input 
                            type="text" 
                            disabled 
                            value={editMode ? (formData.id || '') : 'Tự động tạo'} 
                            className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed" 
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-slate-500">Tên tài khoản</label>
                          <input 
                            type="text" 
                            value={formData.username || ''}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            placeholder="Mặc định là SĐT" 
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all" 
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500">Vị trí công tác *</label>
                        <select 
                          value={formData.position || ''}
                          onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                        >
                          <option value="">Chọn vị trí</option>
                          <option value="Trưởng phòng">Trưởng phòng</option>
                          <option value="Phó phòng">Phó phòng</option>
                          <option value="Chuyên viên">Chuyên viên</option>
                          <option value="Kỹ thuật viên">Kỹ thuật viên</option>
                        </select>
                        {errors.position && <p className="text-[10px] text-red-500 font-bold">{errors.position}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500">Vai trò hệ thống *</label>
                          <select 
                            value={formData.role || ''}
                            onChange={(e) => {
                              const newRole = e.target.value;
                              setFormData({ 
                                ...formData, 
                                role: newRole,
                                // Auto-lock scope for Enterprise role
                                dataScope: newRole === 'Đại diện Doanh nghiệp' ? 'Chỉ dữ liệu doanh nghiệp' : formData.dataScope
                              });
                            }}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                          >
                            <option value="">Chọn vai trò</option>
                            {roles.map(role => (
                              <option key={role.id} value={role.name}>{role.name}</option>
                            ))}
                          </select>
                        {errors.role && <p className="text-[10px] text-red-500 font-bold">{errors.role}</p>}
                      </div>

                      {!isEnterpriseRole && (
                        <div className="space-y-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Phạm vi dữ liệu (Data Scope)</label>
                          
                          <div className="space-y-3">
                            <label className="flex items-center gap-3 cursor-pointer group">
                              <input 
                                type="radio" 
                                name="dataScopeType" 
                                checked={formData.dataScope === 'Toàn hệ thống'}
                                onChange={() => setFormData({ ...formData, dataScope: 'Toàn hệ thống' })}
                                className="w-4 h-4 text-blue-600 focus:ring-blue-500" 
                              />
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Toàn bộ hệ thống</span>
                                <span className="text-[10px] text-slate-400">Mặc định cho Super Admin/Ban Lãnh đạo</span>
                              </div>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer group">
                              <input 
                                type="radio" 
                                name="dataScopeType" 
                                checked={Array.isArray(formData.dataScope)}
                                onChange={() => setFormData({ ...formData, dataScope: [] })}
                                className="w-4 h-4 text-blue-600 focus:ring-blue-500" 
                              />
                              <div className="flex flex-col">
                                <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Theo Khu công nghiệp / Cụm công nghiệp chỉ định</span>
                                <span className="text-[10px] text-slate-400">Chỉ xem và thao tác dữ liệu thuộc KCN được gán</span>
                              </div>
                            </label>
                          </div>

                          {Array.isArray(formData.dataScope) && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              className="pt-2 space-y-2"
                            >
                              <label className="text-[10px] font-bold text-slate-400 uppercase">Chọn danh sách KCN/CCN:</label>
                              <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                                {zones.map(zone => {
                                  const isChecked = Array.isArray(formData.dataScope) && formData.dataScope.includes(zone.id);
                                  return (
                                    <label key={zone.id} className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded-lg cursor-pointer hover:border-blue-300 transition-all">
                                      <span className="text-xs font-medium text-slate-700">{zone.ten_kcn}</span>
                                      <input 
                                        type="checkbox" 
                                        checked={isChecked}
                                        onChange={() => {
                                          const currentScope = Array.isArray(formData.dataScope) ? formData.dataScope : [];
                                          const newScope = isChecked 
                                            ? currentScope.filter(id => id !== zone.id)
                                            : [...currentScope, zone.id];
                                          setFormData({ ...formData, dataScope: newScope });
                                        }}
                                        className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                      />
                                    </label>
                                  );
                                })}
                              </div>
                              {errors.dataScope && <p className="text-[10px] text-red-500 font-bold">{errors.dataScope}</p>}
                            </motion.div>
                          )}
                        </div>
                      )}

                      {isEnterpriseRole && (
                        <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl">
                          <div className="flex items-center gap-2 text-amber-700 mb-1">
                            <Lock size={14} />
                            <span className="text-xs font-bold uppercase tracking-widest">Phạm vi dữ liệu: Đã khóa</span>
                          </div>
                          <p className="text-[10px] text-amber-600 italic">
                            Đối với vai trò Đại diện Doanh nghiệp, phạm vi dữ liệu được mặc định là "Chỉ dữ liệu của chính doanh nghiệp".
                          </p>
                        </div>
                      )}

                      {/* Security Toggles */}
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 border border-slate-200">
                              <ShieldCheck size={16} />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-700">Kích hoạt tài khoản</span>
                              {currentUser?.id === loggedInUser?.id && (
                                <span className="text-[10px] text-amber-600 font-bold">Bạn không thể tự vô hiệu hóa tài khoản của chính mình.</span>
                              )}
                            </div>
                          </div>
                          <div 
                            onClick={() => {
                              if (currentUser?.id === loggedInUser?.id) return;
                              setFormData({ ...formData, status: formData.status === 'active' ? 'locked' : 'active' });
                            }}
                            className={`w-12 h-6 rounded-full relative transition-colors ${
                              currentUser?.id === loggedInUser?.id ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                            } ${formData.status === 'active' ? 'bg-emerald-500' : 'bg-slate-300'}`}
                          >
                            <motion.div 
                              animate={{ x: formData.status === 'active' ? 24 : 4 }}
                              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 border border-slate-200">
                              <Lock size={16} />
                            </div>
                            <span className="text-sm font-bold text-slate-700">Bảo mật 2 lớp (MFA)</span>
                          </div>
                          <div 
                            onClick={() => setFormData({ ...formData, mfaEnabled: !formData.mfaEnabled })}
                            className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${formData.mfaEnabled ? 'bg-blue-600' : 'bg-slate-300'}`}
                          >
                            <motion.div 
                              animate={{ x: formData.mfaEnabled ? 24 : 4 }}
                              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                  <AuditLogTable 
                    logs={logs.filter(log => log.userEmail === formData.email || log.userName === formData.fullName || log.summary?.includes(formData.fullName || ''))} 
                    showFilters={false} 
                  />
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-8 py-6 bg-slate-50 flex items-center justify-end gap-4 border-t border-slate-100 shrink-0">
                <button 
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={handleSave}
                  className="px-8 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                >
                  {editMode ? 'Lưu thay đổi' : 'Tạo tài khoản'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};


const RBACManagement = ({ onUpdate }: { onUpdate: (role: string) => void }) => {
  const { allUsers: users, roles, setRoles } = useAuth();
  const [originalRoles, setOriginalRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>(MOCK_ROLES[0].id);

  useEffect(() => {
    if (originalRoles.length === 0 && roles.length > 0) {
      setOriginalRoles(JSON.parse(JSON.stringify(roles)));
    }
  }, [roles]);
  
  // Modal states
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  
  // Form states
  const [roleForm, setRoleForm] = useState({ name: '', code: '' });
  const [formError, setFormError] = useState('');

  const selectedRole = roles.find(r => r.id === selectedRoleId) || roles[0];
  const originalRole = originalRoles.find(r => r.id === selectedRoleId);

  const hasChanges = originalRole ? JSON.stringify(selectedRole.permissions) !== JSON.stringify(originalRole.permissions) : false;

  // Sort roles: system first, then custom
  const sortedRoles = [...roles].sort((a, b) => {
    if (a.type === 'system' && b.type === 'custom') return -1;
    if (a.type === 'custom' && b.type === 'system') return 1;
    return a.name.localeCompare(b.name);
  });

  const openCreateModal = () => {
    setEditingRole(null);
    setRoleForm({ name: '', code: '' });
    setFormError('');
    setIsRoleModalOpen(true);
  };

  const openEditModal = (role: Role) => {
    if (role.type === 'system') {
      toast.error('Đây là vai trò mặc định của hệ thống, bạn không thể thay đổi mã hoặc xóa.');
      return;
    }
    setEditingRole(role);
    setRoleForm({ name: role.name, code: role.code });
    setFormError('');
    setIsRoleModalOpen(true);
  };

  const openDeleteModal = (role: Role) => {
    if (role.type === 'system') {
      toast.error('Đây là vai trò mặc định của hệ thống, bạn không thể thay đổi mã hoặc xóa.');
      return;
    }
    if (role.userCount > 0) {
      toast.error('Không thể xóa vai trò này vì đang có người dùng được gán. Vui lòng chuyển quyền cho các người dùng này trước khi thực hiện xóa.');
      return;
    }
    setRoleToDelete(role);
    setIsDeleteModalOpen(true);
  };

  const handleSaveRole = () => {
    if (!roleForm.name || !roleForm.code) {
      setFormError('Vui lòng điền đầy đủ thông tin.');
      return;
    }

    // Check duplicate code
    const isDuplicate = roles.some(r => r.code === roleForm.code && r.id !== editingRole?.id);
    if (isDuplicate) {
      setFormError('Mã vai trò này đã tồn tại. Vui lòng chọn một mã khác.');
      return;
    }

    if (editingRole) {
      // Update
      const updatedRoles = roles.map(r => 
        r.id === editingRole.id ? { ...r, name: roleForm.name, code: roleForm.code } : r
      );
      setRoles(updatedRoles);
      setOriginalRoles(JSON.parse(JSON.stringify(updatedRoles)));
      onUpdate(`Đã cập nhật vai trò: ${roleForm.name}`);
    } else {
      // Create
      const newRole: Role = {
        id: `role-${Date.now()}`,
        name: roleForm.name,
        code: roleForm.code,
        type: 'custom',
        userCount: 0,
        createdAt: new Date().toISOString(),
        permissions: MOCK_ROLES[0].permissions.map(p => ({
          ...p,
          actions: { view: false, create: false, edit: false, delete: false, export: false }
        }))
      };
      const updatedRoles = [...roles, newRole];
      setRoles(updatedRoles);
      setOriginalRoles(JSON.parse(JSON.stringify(updatedRoles)));
      setSelectedRoleId(newRole.id);
      onUpdate(`Đã tạo mới vai trò: ${roleForm.name}`);
    }

    setIsRoleModalOpen(false);
  };

  const togglePermission = (module: string, action: string) => {
    const updatedRoles = roles.map(r => {
      if (r.id === selectedRoleId) {
        return {
          ...r,
          permissions: r.permissions.map(p => {
            if (p.module === module) {
              return {
                ...p,
                actions: {
                  ...p.actions,
                  [action as keyof RolePermission['actions']]: !p.actions[action as keyof RolePermission['actions']]
                }
              };
            }
            return p;
          })
        };
      }
      return r;
    });
    setRoles(updatedRoles);
  };

  const toggleGroupPermissions = (module: string, value: boolean) => {
    const updatedRoles = roles.map(r => {
      if (r.id === selectedRoleId) {
        return {
          ...r,
          permissions: r.permissions.map(p => {
            if (p.module === module) {
              const group = PERMISSION_GROUPS.find(g => g.id === module);
              if (!group) return p;
              const newActions = { ...p.actions };
              group.permissions.forEach(gp => {
                newActions[gp.key as keyof RolePermission['actions']] = value;
              });
              return { ...p, actions: newActions };
            }
            return p;
          })
        };
      }
      return r;
    });
    setRoles(updatedRoles);
  };

  const handleSavePermissions = () => {
    setOriginalRoles(JSON.parse(JSON.stringify(roles)));
    onUpdate(`Cập nhật phân quyền thành công cho vai trò: ${selectedRole.name}`);
  };

  const handleCancelChanges = () => {
    setRoles(JSON.parse(JSON.stringify(originalRoles)));
  };

  const confirmDelete = () => {
    if (roleToDelete) {
      const updatedRoles = roles.filter(r => r.id !== roleToDelete.id);
      setRoles(updatedRoles);
      setOriginalRoles(JSON.parse(JSON.stringify(updatedRoles)));
      if (selectedRoleId === roleToDelete.id) {
        setSelectedRoleId(updatedRoles[0].id);
      }
      onUpdate(`Đã xóa vai trò: ${roleToDelete.name}`);
      setIsDeleteModalOpen(false);
      setRoleToDelete(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full items-start">
      {/* Left Column: Role List */}
      <div className="lg:col-span-4 space-y-4 flex flex-col h-full">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col h-full min-h-[600px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900">Danh sách vai trò</h3>
            <button 
              onClick={openCreateModal}
              className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto pr-2 flex-1 custom-scrollbar">
            {sortedRoles.map((role) => {
              const isActive = selectedRoleId === role.id;
              return (
                <div
                  key={role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`group relative p-4 rounded-xl border transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-blue-50 border-blue-200 shadow-sm' 
                      : 'bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h4 className={`text-sm font-bold ${isActive ? 'text-blue-700' : 'text-slate-900'}`}>
                        {role.name}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${
                          role.type === 'system' ? 'bg-slate-200 text-slate-600' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {role.code}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {role.userCount} người dùng
                        </span>
                      </div>
                    </div>
                    
                    {/* Hover Menu */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity relative">
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(role);
                          }}
                          className={`p-1 rounded-md transition-colors ${role.type === 'system' ? 'text-slate-300 cursor-not-allowed' : 'text-slate-400 hover:bg-slate-200 hover:text-blue-600'}`}
                        >
                          <Edit3 size={14} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            openDeleteModal(role);
                          }}
                          className={`p-1 rounded-md transition-colors ${role.type === 'system' || role.userCount > 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-400 hover:bg-slate-200 hover:text-red-600'}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {isActive && (
                    <motion.div 
                      layoutId="active-indicator"
                      className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-blue-600 rounded-r-full"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Permission Details */}
      <div className="lg:col-span-8 space-y-4">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6 min-h-[600px] flex flex-col">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Chi tiết quyền hạn: {selectedRole.name}</h3>
              <p className="text-xs text-slate-500 mt-1">Thiết lập các quyền hạn cho nhóm vai trò đã chọn</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleCancelChanges}
                disabled={!hasChanges}
                className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
                  hasChanges ? 'text-slate-600 hover:bg-slate-50' : 'text-slate-300 cursor-not-allowed'
                }`}
              >
                Hủy thay đổi
              </button>
              <button 
                onClick={handleSavePermissions}
                disabled={!hasChanges}
                className={`px-4 py-2 text-sm font-bold rounded-lg shadow-lg transition-all ${
                  hasChanges 
                    ? 'bg-blue-600 text-white shadow-blue-600/20 hover:bg-blue-700' 
                    : 'bg-slate-100 text-slate-400 shadow-none cursor-not-allowed'
                }`}
              >
                Lưu phân quyền
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pr-2 flex-1 custom-scrollbar">
            {PERMISSION_GROUPS.map((group) => {
              const rolePerm = selectedRole.permissions.find(p => p.module === group.id);
              const allSelected = group.permissions.every(gp => rolePerm?.actions[gp.key as keyof RolePermission['actions']]);
              
              return (
                <div key={group.id} className="bg-slate-50/50 border border-slate-100 rounded-xl p-4 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">{group.name}</h4>
                    <button 
                      onClick={() => toggleGroupPermissions(group.id, !allSelected)}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-700 transition-colors uppercase"
                    >
                      {allSelected ? 'BỎ CHỌN' : 'CHỌN TẤT CẢ'}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {group.permissions.map((gp) => (
                      <label key={gp.key} className="flex items-center justify-between p-2 bg-white border border-slate-100 rounded-lg cursor-pointer hover:border-blue-200 transition-all group">
                        <span className="text-xs font-medium text-slate-700">{gp.label}</span>
                        <div className="relative flex items-center">
                          <input 
                            type="checkbox" 
                            checked={rolePerm?.actions[gp.key as keyof RolePermission['actions']] || false}
                            onChange={() => togglePermission(group.id, gp.key)}
                            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                          />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Role Create/Edit Modal */}
      <AnimatePresence>
        {isRoleModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">
                  {editingRole ? 'Chỉnh sửa vai trò' : 'Thêm vai trò mới'}
                </h3>
                <button 
                  onClick={() => setIsRoleModalOpen(false)}
                  className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Tên vai trò</label>
                  <input
                    type="text"
                    value={roleForm.name}
                    onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                    placeholder="Ví dụ: Cán bộ kỹ thuật"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Mã vai trò / Tag</label>
                  <input
                    type="text"
                    value={roleForm.code}
                    onChange={(e) => setRoleForm({ ...roleForm, code: e.target.value.toUpperCase() })}
                    placeholder="Ví dụ: TECH_STAFF"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-mono"
                  />
                </div>

                {formError && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 text-sm">
                    <AlertCircle size={16} />
                    <span>{formError}</span>
                  </div>
                )}
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                <button 
                  onClick={() => setIsRoleModalOpen(false)}
                  className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-white rounded-xl transition-colors"
                >
                  Hủy
                </button>
                <button 
                  onClick={handleSaveRole}
                  className="px-6 py-2.5 text-sm font-bold bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-colors"
                >
                  {editingRole ? 'Cập nhật' : 'Lưu vai trò'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-sm overflow-hidden"
            >
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
                  <Trash2 size={32} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-900">Xác nhận xóa?</h3>
                  <p className="text-sm text-slate-500">
                    Bạn có chắc chắn muốn xóa vai trò <span className="font-bold text-slate-900">"{roleToDelete?.name}"</span>? Hành động này không thể hoàn tác.
                  </p>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center gap-3">
                <button 
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="flex-1 py-3 text-sm font-bold text-slate-600 hover:bg-white rounded-xl transition-colors border border-transparent hover:border-slate-200"
                >
                  Hủy
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 text-sm font-bold bg-red-600 text-white rounded-xl shadow-lg shadow-red-600/20 hover:bg-red-700 transition-colors"
                >
                  Xác nhận xóa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const OrganizationalStructure = ({ onUpdate, zones, setZones }: { onUpdate: (msg: string) => void, zones: IndustrialZone[], setZones: React.Dispatch<React.SetStateAction<IndustrialZone[]>> }) => {
  const { allUsers: users } = useAuth();
  const [selectedZone, setSelectedZone] = useState<IndustrialZone | null>(null);
  const [showZoneModal, setShowZoneModal] = useState(false);
  const [editingZone, setEditingZone] = useState<IndustrialZone | null>(null);
  const [showUnitModal, setShowUnitModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<ManagementUnit | null>(null);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [parentUnitId, setParentUnitId] = useState<string | null>(null);
  const [showPersonnelModal, setShowPersonnelModal] = useState(false);
  const [targetDept, setTargetDept] = useState<Department | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'zone' | 'unit' | 'dept', id: string, unitId?: string } | null>(null);

  const provinces = MOCK_MASTER_DATA.find(c => c.code === 'TINH_THANH')?.items || [];

  const handleSaveZone = (zoneData: Partial<IndustrialZone>) => {
    if (editingZone) {
      const updated = zones.map(z => z.id === editingZone.id ? { ...z, ...zoneData } as IndustrialZone : z);
      setZones(updated);
      onUpdate(`Cập nhật KCN: ${zoneData.ten_kcn}`);
    } else {
      const newZone: IndustrialZone = {
        ...zoneData as IndustrialZone,
        id: Math.random().toString(36).substr(2, 9),
        units: [],
        last_updated: new Date().toISOString()
      };
      setZones([newZone, ...zones]);
      onUpdate(`Thêm mới KCN: ${zoneData.ten_kcn}`);
    }
    setShowZoneModal(false);
    setSuccessMessage('Lưu thông tin KCN thành công');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleDeleteZone = (id: string) => {
    const zone = zones.find(z => z.id === id);
    if (zone && zone.units.length > 0) {
      toast.error('Không thể xóa KCN đang có đơn vị quản lý. Vui lòng xóa các đơn vị trực thuộc trước.');
      return;
    }
    setDeleteConfirm({ type: 'zone', id });
  };

  const confirmDeleteZone = (id: string) => {
    const zone = zones.find(z => z.id === id);
    setZones(zones.filter(z => z.id !== id));
    if (selectedZone?.id === id) setSelectedZone(null);
    onUpdate(`Xóa KCN: ${zone?.ten_kcn}`);
    setDeleteConfirm(null);
    toast.success('Đã xoá thẻ thành công');
  };

  const handleSaveUnit = (unitData: Partial<ManagementUnit>) => {
    if (!selectedZone) return;
    let updatedUnits = [...selectedZone.units];
    if (editingUnit) {
      updatedUnits = updatedUnits.map(u => u.id === editingUnit.id ? { ...u, ...unitData } as ManagementUnit : u);
    } else {
      const newUnit: ManagementUnit = {
        ...unitData as ManagementUnit,
        id: 'u' + Math.random().toString(36).substr(2, 5),
        departments: []
      };
      updatedUnits.push(newUnit);
    }
    const updatedZone = { ...selectedZone, units: updatedUnits };
    setZones(zones.map(z => z.id === selectedZone.id ? updatedZone : z));
    setSelectedZone(updatedZone);
    setShowUnitModal(false);
    onUpdate(`${editingUnit ? 'Cập nhật' : 'Thêm'} đơn vị quản lý: ${unitData.name}`);
  };

  const handleDeleteUnit = (id: string) => {
    if (!selectedZone) return;
    const unit = selectedZone.units.find(u => u.id === id);
    if (unit && unit.departments.length > 0) {
      toast.error('Không thể xóa đơn vị đang có phòng ban. Vui lòng xóa các phòng ban trực thuộc trước.');
      return;
    }
    setDeleteConfirm({ type: 'unit', id });
  };

  const confirmDeleteUnit = (id: string) => {
    if (!selectedZone) return;
    const unit = selectedZone.units.find(u => u.id === id);
    const updatedUnits = selectedZone.units.filter(u => u.id !== id);
    const updatedZone = { ...selectedZone, units: updatedUnits };
    setZones(zones.map(z => z.id === selectedZone.id ? updatedZone : z));
    setSelectedZone(updatedZone);
    onUpdate(`Xóa đơn vị quản lý: ${unit?.name}`);
    setDeleteConfirm(null);
    toast.success('Đã xoá thẻ thành công');
  };

  const handleSaveDept = (deptData: Partial<Department>) => {
    if (!selectedZone || !parentUnitId) return;
    const updatedUnits = selectedZone.units.map(u => {
      if (u.id === parentUnitId) {
        let updatedDepts = [...u.departments];
        if (editingDept) {
          updatedDepts = updatedDepts.map(d => d.id === editingDept.id ? { ...d, ...deptData } as Department : d);
        } else {
          const newDept: Department = {
            ...deptData as Department,
            id: 'd' + Math.random().toString(36).substr(2, 5),
            personnelIds: []
          };
          updatedDepts.push(newDept);
        }
        return { ...u, departments: updatedDepts };
      }
      return u;
    });
    const updatedZone = { ...selectedZone, units: updatedUnits };
    setZones(zones.map(z => z.id === selectedZone.id ? updatedZone : z));
    setSelectedZone(updatedZone);
    setShowDeptModal(false);
    onUpdate(`${editingDept ? 'Cập nhật' : 'Thêm'} phòng ban: ${deptData.name}`);
  };

  const handleDeleteDept = (unitId: string, deptId: string) => {
    if (!selectedZone) return;
    const unit = selectedZone.units.find(u => u.id === unitId);
    const dept = unit?.departments.find(d => d.id === deptId);
    if (dept && dept.personnelIds.length > 0) {
      toast.error('Không thể xóa phòng ban đang có nhân sự. Vui lòng chuyển nhân sự sang phòng ban khác trước.');
      return;
    }
    setDeleteConfirm({ type: 'dept', id: deptId, unitId });
  };

  const confirmDeleteDept = (unitId: string, deptId: string) => {
    if (!selectedZone) return;
    const unit = selectedZone.units.find(u => u.id === unitId);
    const dept = unit?.departments.find(d => d.id === deptId);
    
    const updatedUnits = selectedZone.units.map(u => {
      if (u.id === unitId) {
        return { ...u, departments: u.departments.filter(d => d.id !== deptId) };
      }
      return u;
    });
    const updatedZone = { ...selectedZone, units: updatedUnits };
    setZones(zones.map(z => z.id === selectedZone.id ? updatedZone : z));
    setSelectedZone(updatedZone);
    onUpdate(`Xóa phòng ban: ${dept?.name}`);
    setDeleteConfirm(null);
    toast.success('Đã xoá thẻ thành công');
  };

  return (
    <div className="space-y-6">
      {successMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3 text-emerald-700"
        >
          <CheckCircle2 size={20} />
          <span className="text-sm font-bold">{successMessage}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Zone List */}
        <div className="lg:col-span-1 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Danh sách KCN/CCN</h3>
            <button 
              onClick={() => { setEditingZone(null); setShowZoneModal(true); }}
              className="p-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {zones.map(zone => (
              <div 
                key={zone.id}
                onClick={() => setSelectedZone(zone)}
                className={`p-3 rounded-lg cursor-pointer transition-all border group ${
                  selectedZone?.id === zone.id 
                    ? 'bg-blue-50 border-blue-200 shadow-sm' 
                    : 'hover:bg-slate-50 border-transparent'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className={`text-sm font-bold ${selectedZone?.id === zone.id ? 'text-blue-700' : 'text-slate-900'}`}>{zone.ten_kcn}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{zone.ma_kcn}</span>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {!zone.is_example && (
                      <>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setEditingZone(zone); setShowZoneModal(true); }}
                          className="p-1 text-slate-400 hover:text-blue-600"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteZone(zone.id); }}
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded font-medium">{zone.tinh_thanh}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                    zone.trang_thai === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {zone.trang_thai === 'active' ? 'Hoạt động' : 'Tạm ngưng'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Structure Detail */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
          {selectedZone ? (
            <>
              <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                    <Layout size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{selectedZone.ten_kcn}</h3>
                    <p className="text-[10px] text-slate-500">Cơ cấu tổ chức & Phòng ban</p>
                  </div>
                </div>
                <button 
                  onClick={() => { setEditingUnit(null); setShowUnitModal(true); }}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
                >
                  <Plus size={14} />
                  Thêm đơn vị quản lý
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                {selectedZone.units.length > 0 ? (
                  <div className="space-y-6">
                    {selectedZone.units.map(unit => (
                      <div key={unit.id} className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-slate-900 text-white rounded-xl shadow-lg">
                          <div className="flex items-center gap-3">
                            <ShieldCheck size={18} className="text-blue-400" />
                            <div>
                              <p className="text-sm font-bold">{unit.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{unit.code}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => { setEditingUnit(unit); setShowUnitModal(true); }}
                              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button 
                              onClick={() => handleDeleteUnit(unit.id)}
                              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-red-400 hover:text-red-300"
                            >
                              <Trash2 size={14} />
                            </button>
                            <button 
                              onClick={() => { setParentUnitId(unit.id); setEditingDept(null); setShowDeptModal(true); }}
                              className="flex items-center gap-1.5 px-2 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-bold hover:bg-blue-700 transition-colors"
                            >
                              <Plus size={12} />
                              Phòng ban
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6 border-l-2 border-slate-100">
                          {unit.departments.map(dept => (
                            <div key={dept.id} className="bg-slate-50 p-4 rounded-xl border border-slate-200 hover:border-blue-200 transition-all group">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-8 h-8 bg-white rounded-lg border border-slate-200 flex items-center justify-center text-blue-600">
                                    <Users size={16} />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-slate-900">{dept.name}</p>
                                    <p className="text-[10px] text-slate-500 font-mono">{dept.code}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => { setParentUnitId(unit.id); setEditingDept(dept); setShowDeptModal(true); }}
                                    className="p-1 text-slate-400 hover:text-blue-600"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteDept(unit.id, dept.id)}
                                    className="p-1 text-slate-400 hover:text-red-600"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                              <div className="flex items-center justify-between">
                                <div className="flex -space-x-2">
                                  {dept.personnelIds.slice(0, 3).map((pid, i) => {
                                    const personnel = users.find(u => u.id === pid);
                                    return (
                                      <div 
                                        key={pid} 
                                        className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[8px] font-bold text-slate-600"
                                        title={personnel?.fullName}
                                      >
                                        {personnel?.avatar || 'U'}
                                      </div>
                                    );
                                  })}
                                  {dept.personnelIds.length > 3 && (
                                    <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-[8px] font-bold text-slate-400">
                                      +{dept.personnelIds.length - 3}
                                    </div>
                                  )}
                                </div>
                                <button 
                                  onClick={() => { setTargetDept(dept); setShowPersonnelModal(true); }}
                                  className="text-[10px] font-bold text-blue-600 hover:underline"
                                >
                                  Quản lý nhân sự
                                </button>
                              </div>
                            </div>
                          ))}
                          {unit.departments.length === 0 && (
                            <div className="col-span-2 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                              <p className="text-xs text-slate-400 italic">Chưa có phòng ban trực thuộc</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-400">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                      <ShieldCheck size={32} />
                    </div>
                    <p className="text-sm font-medium">KCN này chưa có đơn vị quản lý nào</p>
                    <button 
                      onClick={() => { setEditingUnit(null); setShowUnitModal(true); }}
                      className="mt-4 text-blue-600 font-bold text-xs hover:underline"
                    >
                      Thêm đơn vị quản lý ngay
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <Layout size={40} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Chọn một KCN/CCN</h3>
              <p className="text-sm text-center max-w-xs">Chọn một khu công nghiệp từ danh sách bên trái để xem và quản lý cơ cấu tổ chức chi tiết.</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                    <Trash2 size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Xác nhận xóa</h3>
                    <p className="text-sm text-slate-500">Hành động này không thể hoàn tác.</p>
                  </div>
                </div>
                <p className="text-slate-600 mb-8 font-medium">
                  Bạn có chắc muốn xoá dữ liệu này không?
                </p>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setDeleteConfirm(null)}
                    className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all"
                  >
                    Huỷ
                  </button>
                  <button 
                    onClick={() => {
                      if (deleteConfirm.type === 'zone') {
                        confirmDeleteZone(deleteConfirm.id);
                      } else if (deleteConfirm.type === 'unit') {
                        confirmDeleteUnit(deleteConfirm.id);
                      } else if (deleteConfirm.unitId) {
                        confirmDeleteDept(deleteConfirm.unitId, deleteConfirm.id);
                      }
                    }}
                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                  >
                    Xác nhận
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modals */}
      {showZoneModal && (
        <ZoneModal 
          isOpen={showZoneModal} 
          onClose={() => setShowZoneModal(false)} 
          onSave={handleSaveZone} 
          editingZone={editingZone}
          provinces={provinces}
        />
      )}

      {showUnitModal && (
        <UnitModal 
          isOpen={showUnitModal} 
          onClose={() => setShowUnitModal(false)} 
          onSave={handleSaveUnit} 
          editingUnit={editingUnit}
        />
      )}

      {showDeptModal && (
        <DeptModal 
          isOpen={showDeptModal} 
          onClose={() => setShowDeptModal(false)} 
          onSave={handleSaveDept} 
          editingDept={editingDept}
        />
      )}

      {showPersonnelModal && targetDept && (
        <PersonnelModal 
          isOpen={showPersonnelModal} 
          onClose={() => setShowPersonnelModal(false)} 
          dept={targetDept}
          onUpdate={(newPersonnelIds) => {
            if (!selectedZone) return;
            const updatedUnits = selectedZone.units.map(u => ({
              ...u,
              departments: u.departments.map(d => d.id === targetDept.id ? { ...d, personnelIds: newPersonnelIds } : d)
            }));
            const updatedZone = { ...selectedZone, units: updatedUnits };
            setZones(zones.map(z => z.id === selectedZone.id ? updatedZone : z));
            setSelectedZone(updatedZone);
            onUpdate(`Cập nhật nhân sự phòng ban: ${targetDept.name}`);
          }}
        />
      )}
    </div>
  );
};

// Helper Modals for OrganizationalStructure

const ZoneModal = ({ isOpen, onClose, onSave, editingZone, provinces }: any) => {
  const [formData, setFormData] = useState<Partial<IndustrialZone>>(
    editingZone || { ten_kcn: '', ma_kcn: '', tinh_thanh: '', trang_thai: 'active' }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.ten_kcn) newErrors.ten_kcn = 'Tên KCN không được để trống';
    if (!formData.ma_kcn) newErrors.ma_kcn = 'Mã KCN không được để trống';
    else if (!/^[A-Z0-9_]+$/.test(formData.ma_kcn)) {
      newErrors.ma_kcn = 'Mã KCN chỉ cho phép ký tự viết hoa, số và dấu gạch dưới';
    }
    if (!formData.tinh_thanh) newErrors.tinh_thanh = 'Vui lòng chọn Tỉnh/Thành phố';
    
    if (formData.tong_dien_tich_ha !== undefined && formData.tong_dien_tich_ha <= 0) {
      newErrors.tong_dien_tich_ha = 'Tổng diện tích phải lớn hơn 0';
    }

    if (editingZone && editingZone.land_plots && formData.tong_dien_tich_ha !== undefined) {
      const totalPlotsArea = editingZone.land_plots.reduce((sum: number, plot: any) => sum + (plot.area_ha || 0), 0);
      if (formData.tong_dien_tich_ha < totalPlotsArea) {
        newErrors.tong_dien_tich_ha = `Tổng diện tích KCN không được nhỏ hơn tổng diện tích các Lô đất hiện có (${totalPlotsArea} ha). Vui lòng kiểm tra lại số liệu.`;
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-lg font-bold text-slate-900">{editingZone ? 'Sửa KCN/CCN' : 'Thêm KCN/CCN mới'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tên KCN/CCN (*)</label>
            <input 
              type="text" 
              value={formData.ten_kcn}
              onChange={(e) => setFormData({ ...formData, ten_kcn: e.target.value })}
              placeholder="Ví dụ: KCN VSIP I"
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.ten_kcn ? 'border-red-500' : 'border-slate-200'}`} 
            />
            {errors.ten_kcn && <p className="text-[10px] text-red-500 font-bold">{errors.ten_kcn}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mã KCN (*)</label>
            <input 
              type="text" 
              value={formData.ma_kcn}
              onChange={(e) => setFormData({ ...formData, ma_kcn: e.target.value.toUpperCase() })}
              placeholder="Ví dụ: KCN_VSIP_I"
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.ma_kcn ? 'border-red-500' : 'border-slate-200'}`} 
            />
            {errors.ma_kcn && <p className="text-[10px] text-red-500 font-bold">{errors.ma_kcn}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tỉnh/Thành phố (*)</label>
            <select 
              value={formData.tinh_thanh}
              onChange={(e) => setFormData({ ...formData, tinh_thanh: e.target.value })}
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.tinh_thanh ? 'border-red-500' : 'border-slate-200'}`}
            >
              <option value="">-- Chọn Tỉnh/Thành phố --</option>
              {provinces.map((p: any) => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>
            {errors.tinh_thanh && <p className="text-[10px] text-red-500 font-bold">{errors.tinh_thanh}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng diện tích (ha) (*)</label>
            <input 
              type="number" 
              value={formData.tong_dien_tich_ha || ''}
              onChange={(e) => setFormData({ ...formData, tong_dien_tich_ha: parseFloat(e.target.value) || 0 })}
              placeholder="Ví dụ: 1500"
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.tong_dien_tich_ha ? 'border-red-500' : 'border-slate-200'}`} 
            />
            {errors.tong_dien_tich_ha && <p className="text-[10px] text-red-500 font-bold">{errors.tong_dien_tich_ha}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Trạng thái</label>
            <select 
              value={formData.trang_thai}
              onChange={(e) => setFormData({ ...formData, trang_thai: e.target.value as any })}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="active">Hoạt động</option>
              <option value="inactive">Tạm ngưng</option>
            </select>
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Hủy</button>
          <button 
            onClick={() => validate() && onSave(formData)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Lưu thông tin
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const UnitModal = ({ isOpen, onClose, onSave, editingUnit }: any) => {
  const [formData, setFormData] = useState<Partial<ManagementUnit>>(
    editingUnit || { name: '', code: '' }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Tên đơn vị không được để trống';
    if (!formData.code) newErrors.code = 'Mã đơn vị không được để trống';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-lg font-bold text-slate-900">{editingUnit ? 'Sửa đơn vị quản lý' : 'Thêm đơn vị quản lý'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tên đơn vị quản lý (*)</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ví dụ: Ban Quản lý KCN VSIP I"
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.name ? 'border-red-500' : 'border-slate-200'}`} 
            />
            {errors.name && <p className="text-[10px] text-red-500 font-bold">{errors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mã đơn vị (*)</label>
            <input 
              type="text" 
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="Ví dụ: BQL_VSIP_I"
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.code ? 'border-red-500' : 'border-slate-200'}`} 
            />
            {errors.code && <p className="text-[10px] text-red-500 font-bold">{errors.code}</p>}
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Hủy</button>
          <button 
            onClick={() => validate() && onSave(formData)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Lưu đơn vị
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const DeptModal = ({ isOpen, onClose, onSave, editingDept }: any) => {
  const [formData, setFormData] = useState<Partial<Department>>(
    editingDept || { name: '', code: '' }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Tên phòng ban không được để trống';
    if (!formData.code) newErrors.code = 'Mã phòng ban không được để trống';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-lg font-bold text-slate-900">{editingDept ? 'Sửa phòng ban' : 'Thêm phòng ban mới'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tên phòng ban (*)</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ví dụ: Phòng Tài nguyên & Môi trường"
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.name ? 'border-red-500' : 'border-slate-200'}`} 
            />
            {errors.name && <p className="text-[10px] text-red-500 font-bold">{errors.name}</p>}
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mã phòng ban (*)</label>
            <input 
              type="text" 
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="Ví dụ: P_TNMT"
              className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.code ? 'border-red-500' : 'border-slate-200'}`} 
            />
            {errors.code && <p className="text-[10px] text-red-500 font-bold">{errors.code}</p>}
          </div>
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Hủy</button>
          <button 
            onClick={() => validate() && onSave(formData)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Lưu phòng ban
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const PersonnelModal = ({ isOpen, onClose, dept, onUpdate }: any) => {
  const { allUsers: users } = useAuth();
  const [selectedIds, setSelectedIds] = useState<string[]>(dept.personnelIds);
  const [searchQuery, setSearchQuery] = useState('');

  const availablePersonnel = users.filter(u => 
    u.role !== 'Super Admin' && 
    (u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const togglePersonnel = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Quản lý nhân sự</h3>
            <p className="text-xs text-slate-500">{dept.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm nhân sự theo tên hoặc email..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {availablePersonnel.map(person => (
            <div 
              key={person.id}
              onClick={() => togglePersonnel(person.id)}
              className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                selectedIds.includes(person.id)
                  ? 'bg-blue-50 border-blue-200'
                  : 'hover:bg-slate-50 border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-600">
                  {person.avatar || person.fullName[0]}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{person.fullName}</p>
                  <p className="text-[10px] text-slate-500">{person.email} • {person.role}</p>
                </div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                selectedIds.includes(person.id)
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'border-slate-200'
              }`}>
                {selectedIds.includes(person.id) && <CheckCircle2 size={12} />}
              </div>
            </div>
          ))}
        </div>
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">Đã chọn: <span className="text-blue-600 font-bold">{selectedIds.length}</span> nhân sự</span>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700">Hủy</button>
            <button 
              onClick={() => { onUpdate(selectedIds); onClose(); }}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
            >
              Cập nhật danh sách
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const StructureConfig = ({ onUpdate }: { onUpdate: () => void }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <Layout size={20} className="text-blue-600" />
        Bố cục trang chủ (Dashboard)
      </h3>
      <div className="space-y-4">
        <p className="text-sm text-slate-500">Kéo thả để sắp xếp thứ tự hiển thị các widget trên Dashboard điều hành.</p>
        <div className="space-y-2">
          {['Tổng quan diện tích', 'Tỷ lệ lấp đầy', 'Bản đồ nhiệt KCN', 'Biểu đồ tăng trưởng', 'Cảnh báo môi trường'].map((widget, i) => (
            <div 
              key={i} 
              onClick={onUpdate}
              className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 cursor-move hover:border-blue-300 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-white rounded border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-400">{i + 1}</div>
                <span className="text-sm font-medium text-slate-700">{widget}</span>
              </div>
              <MoreVertical size={16} className="text-slate-300 group-hover:text-slate-500" />
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
        <Settings size={20} className="text-blue-600" />
        Cấu hình Menu Sidebar
      </h3>
      <div className="space-y-4">
        <p className="text-sm text-slate-500">Bật/tắt các phân hệ chức năng trên thanh điều hướng chính.</p>
        <div className="space-y-2">
          {[
            { label: 'Dashboard Điều hành', enabled: true },
            { label: 'Bản đồ GIS', enabled: true },
            { label: 'Khu công nghiệp', enabled: true },
            { label: 'Doanh nghiệp', enabled: true },
            { label: 'Hồ sơ pháp lý', enabled: true },
            { label: 'Cổng G2B', enabled: false },
            { label: 'AI Chatbot', enabled: true },
          ].map((menu, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-sm font-medium text-slate-700">{menu.label}</span>
              <div 
                onClick={onUpdate}
                className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${menu.enabled ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${menu.enabled ? 'right-1' : 'left-1'}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const MasterDataCategoryModal = ({ 
  show, 
  onClose, 
  onSave, 
  category, 
  existingCodes 
}: { 
  show: boolean; 
  onClose: () => void; 
  onSave: (cat: Partial<MasterDataCategory>) => void; 
  category: MasterDataCategory | null;
  existingCodes: string[];
}) => {
  const [formData, setFormData] = useState<Partial<MasterDataCategory>>({
    name: '',
    code: '',
    module: 'system',
    moduleName: 'Hệ thống',
    description: '',
    status: 'active'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (category) {
      setFormData(category);
    } else {
      setFormData({ name: '', code: '', module: 'system', moduleName: 'Hệ thống', description: '', status: 'active' });
    }
    setErrors({});
  }, [category, show]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = 'Tên danh mục là bắt buộc';
    if (!formData.code) newErrors.code = 'Mã danh mục là bắt buộc';
    else if (!/^[A-Z0-9_]+$/.test(formData.code)) newErrors.code = 'Mã chỉ được chứa chữ hoa, số và dấu gạch dưới';
    else if (!category && existingCodes.includes(formData.code)) newErrors.code = 'Mã danh mục đã tồn tại';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave(formData);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-lg font-black text-slate-900">{category ? 'Sửa danh mục' : 'Thêm danh mục mới'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên danh mục</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="VD: Loại lô đất"
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                  errors.name ? 'border-red-500 ring-4 ring-red-500/10' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                }`}
              />
              {errors.name && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã danh mục</label>
              <input 
                type="text" 
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                disabled={!!category}
                placeholder="VD: LOAI_LO_DAT"
                className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                  errors.code ? 'border-red-500 ring-4 ring-red-500/10' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                } ${category ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
              {errors.code && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.code}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thuộc phân hệ</label>
            <select 
              value={formData.moduleName}
              onChange={(e) => {
                const val = e.target.value;
                setFormData({ 
                  ...formData, 
                  moduleName: val,
                  module: val === 'Hệ thống' ? 'system' : 'business'
                });
              }}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
            >
              <option value="Hệ thống">Hệ thống</option>
              <option value="Quản lý KCN">Quản lý KCN</option>
              <option value="Quản lý Doanh nghiệp">Quản lý Doanh nghiệp</option>
              <option value="Hạ tầng">Hạ tầng</option>
              <option value="Dịch vụ">Dịch vụ</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mô tả</label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Nhập mô tả cho danh mục này..."
              rows={3}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all resize-none"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-700">Trạng thái kích hoạt</p>
              <p className="text-[10px] text-slate-500">Cho phép sử dụng danh mục này</p>
            </div>
            <div 
              onClick={() => setFormData({ ...formData, status: formData.status === 'active' ? 'inactive' : 'active' })}
              className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${formData.status === 'active' ? 'bg-blue-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${formData.status === 'active' ? 'right-1' : 'left-1'}`} />
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
          >
            Hủy bỏ
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Lưu danh mục
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const SharedCategories = ({ onUpdate }: { onUpdate: (cat: string) => void }) => {
  const [categories, setCategories] = useState<MasterDataCategory[]>(MOCK_MASTER_DATA);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<MasterDataCategory | null>(null);
  const [sortConfig, setSortConfig] = useState<{ key: keyof MasterDataCategory; direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCat, setEditingCat] = useState<MasterDataCategory | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ show: boolean; cat: MasterDataCategory | null }>({ show: false, cat: null });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const filteredCategories = useMemo(() => {
    let result = categories.filter(cat => 
      cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cat.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (sortConfig) {
      result.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];
        if (valA === undefined || valB === undefined) return 0;
        if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [categories, searchQuery, sortConfig]);

  // Grouping by module
  const groupedCategories = useMemo(() => {
    const groups: Record<string, MasterDataCategory[]> = {};
    filteredCategories.forEach(cat => {
      if (!groups[cat.moduleName]) groups[cat.moduleName] = [];
      groups[cat.moduleName].push(cat);
    });
    return groups;
  }, [filteredCategories]);

  // Pagination
  const totalPages = Math.ceil(filteredCategories.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedCategories = filteredCategories.slice(startIndex, startIndex + rowsPerPage);

  const handleSort = (key: keyof MasterDataCategory) => {
    setSortConfig(prev => ({
      key,
      direction: prev?.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleSaveCategory = (catData: Partial<MasterDataCategory>) => {
    if (editingCat) {
      setCategories(prev => prev.map(c => c.id === editingCat.id ? { ...c, ...catData } as MasterDataCategory : c));
      onUpdate(`Cập nhật danh mục: ${catData.name}`);
      setSuccessMessage('Cập nhật danh mục thành công');
    } else {
      const newCat: MasterDataCategory = {
        id: `cat-${Date.now()}`,
        name: catData.name!,
        code: catData.code!,
        module: catData.moduleName === 'Hệ thống' ? 'system' : 'business',
        moduleName: catData.moduleName!,
        description: catData.description || '',
        status: catData.status || 'active',
        recordCount: 0,
        items: []
      };
      setCategories(prev => [...prev, newCat]);
      onUpdate(`Thêm danh mục mới: ${newCat.name}`);
      setSuccessMessage('Thêm danh mục thành công');
    }
    setShowCatModal(false);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleDeleteCategory = (cat: MasterDataCategory) => {
    if (cat.recordCount > 0) {
      toast.error(`Không thể xóa danh mục "${cat.name}" vì đang chứa ${cat.recordCount} giá trị chi tiết. Vui lòng xóa hết các giá trị bên trong trước.`);
      return;
    }
    setShowDeleteConfirm({ show: true, cat });
  };

  const confirmDelete = () => {
    if (!showDeleteConfirm.cat) return;
    setCategories(prev => prev.filter(c => c.id !== showDeleteConfirm.cat?.id));
    onUpdate(`Xóa danh mục: ${showDeleteConfirm.cat.name}`);
    setSuccessMessage('Xóa danh mục thành công');
    setShowDeleteConfirm({ show: false, cat: null });
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  if (selectedCategory) {
    return (
      <MasterDataDetail 
        category={selectedCategory} 
        onBack={() => setSelectedCategory(null)} 
        onUpdate={onUpdate}
        onUpdateCategory={(updatedCat) => {
          setCategories(prev => prev.map(c => c.id === updatedCat.id ? updatedCat : c));
          setSelectedCategory(updatedCat);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Success Toast */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 right-8 z-[110] bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-xl flex items-center gap-3"
          >
            <CheckCircle2 size={20} />
            <span className="font-bold text-sm">{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Tìm kiếm tên hoặc mã danh mục..." 
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
          />
        </div>
        <button 
          onClick={() => { setEditingCat(null); setShowCatModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
        >
          <Plus size={16} />
          Thêm danh mục
        </button>
      </div>

      {/* Categories Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th 
                  className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-blue-600 transition-colors"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-2">
                    Tên danh mục
                    {sortConfig?.key === 'name' && (sortConfig.direction === 'asc' ? <ChevronRight size={12} className="-rotate-90" /> : <ChevronRight size={12} className="rotate-90" />)}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-blue-600 transition-colors"
                  onClick={() => handleSort('code')}
                >
                  Mã danh mục
                </th>
                <th 
                  className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer hover:text-blue-600 transition-colors"
                  onClick={() => handleSort('moduleName')}
                >
                  Thuộc phân hệ
                </th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Số lượng bản ghi</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.keys(groupedCategories).map((moduleName) => (
                <React.Fragment key={moduleName}>
                  {/* Group Header */}
                  <tr className="bg-slate-50/50">
                    <td colSpan={6} className="px-6 py-2 text-[10px] font-black text-blue-500 uppercase tracking-widest">
                      Nhóm: {moduleName}
                    </td>
                  </tr>
                  {groupedCategories[moduleName].map((cat) => (
                    <tr 
                      key={cat.id} 
                      onClick={() => setSelectedCategory(cat)}
                      className="hover:bg-slate-50 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-slate-900">{cat.name}</span>
                        {cat.description && <p className="text-[10px] text-slate-400 mt-0.5">{cat.description}</p>}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-blue-600">{cat.code}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{cat.moduleName}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-900">{cat.recordCount}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                          cat.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}>
                          {cat.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              setEditingCat(cat);
                              setShowCatModal(true);
                            }}
                            className="p-1.5 hover:bg-blue-50 text-blue-600 rounded-md transition-colors"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={(e) => { 
                              e.stopPropagation(); 
                              handleDeleteCategory(cat);
                            }}
                            className="p-1.5 hover:bg-red-50 text-red-600 rounded-md transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                          <ChevronRight size={16} className="text-slate-300" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-500">
              Hiển thị <span className="font-bold text-slate-900">{startIndex + 1}</span> - <span className="font-bold text-slate-900">{Math.min(startIndex + rowsPerPage, filteredCategories.length)}</span> trên <span className="font-bold text-slate-900">{filteredCategories.length}</span> danh mục
            </span>
            <select 
              value={rowsPerPage}
              onChange={(e) => { setRowsPerPage(Number(e.target.value)); setCurrentPage(1); }}
              className="bg-white border border-slate-200 rounded px-2 py-1 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-bold text-slate-600 px-2">Trang {currentPage} / {totalPages || 1}</span>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="p-2 rounded-lg hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRightIcon size={16} />
            </button>
          </div>
        </div>
      </div>

      <MasterDataCategoryModal 
        show={showCatModal}
        onClose={() => setShowCatModal(false)}
        onSave={handleSaveCategory}
        category={editingCat}
        existingCodes={categories.map(c => c.code)}
      />

      {/* Delete Category Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm.show && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Xác nhận xóa danh mục?</h3>
              <p className="text-slate-500 text-sm mb-8">
                Bạn có chắc chắn muốn xóa danh mục <span className="font-bold text-slate-900">"{showDeleteConfirm.cat?.name}"</span>? Hành động này không thể hoàn tác.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowDeleteConfirm({ show: false, cat: null })}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                >
                  Xác nhận xóa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MasterDataItemModal = ({ 
  show, 
  onClose, 
  onSave, 
  item, 
  existingCodes 
}: { 
  show: boolean; 
  onClose: () => void; 
  onSave: (item: Partial<MasterDataItem>) => void; 
  item: MasterDataItem | null;
  existingCodes: string[];
}) => {
  const [formData, setFormData] = useState<Partial<MasterDataItem>>({
    code: '',
    name: '',
    status: 'active'
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (item) {
      setFormData(item);
    } else {
      setFormData({ code: '', name: '', status: 'active' });
    }
    setErrors({});
  }, [item, show]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.code) newErrors.code = 'Mã giá trị là bắt buộc';
    else if (!/^[A-Z0-9_]+$/.test(formData.code)) newErrors.code = 'Mã chỉ được chứa chữ hoa, số và dấu gạch dưới';
    else if (!item && existingCodes.includes(formData.code)) newErrors.code = 'Mã giá trị đã tồn tại';

    if (!formData.name) newErrors.name = 'Tên hiển thị là bắt buộc';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave(formData);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="text-lg font-black text-slate-900">{item ? 'Sửa giá trị' : 'Thêm giá trị mới'}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã giá trị (Code)</label>
            <input 
              type="text" 
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              disabled={!!item}
              placeholder="VD: DAT_CONG_NGHIEP"
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                errors.code ? 'border-red-500 ring-4 ring-red-500/10' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              } ${item ? 'opacity-50 cursor-not-allowed' : ''}`}
            />
            {errors.code && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.code}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên hiển thị</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="VD: Đất công nghiệp"
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm focus:outline-none transition-all ${
                errors.name ? 'border-red-500 ring-4 ring-red-500/10' : 'border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
              }`}
            />
            {errors.name && <p className="text-[10px] font-bold text-red-500 mt-1">{errors.name}</p>}
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <p className="text-sm font-bold text-slate-700">Trạng thái kích hoạt</p>
              <p className="text-[10px] text-slate-500">Cho phép sử dụng trong hệ thống</p>
            </div>
            <div 
              onClick={() => setFormData({ ...formData, status: formData.status === 'active' ? 'inactive' : 'active' })}
              className={`w-10 h-5 rounded-full relative cursor-pointer transition-colors ${formData.status === 'active' ? 'bg-blue-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${formData.status === 'active' ? 'right-1' : 'left-1'}`} />
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
          >
            Hủy bỏ
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            Lưu thông tin
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const MasterDataDetail = ({ 
  category, 
  onBack, 
  onUpdate, 
  onUpdateCategory 
}: { 
  category: MasterDataCategory, 
  onBack: () => void, 
  onUpdate: (msg: string) => void, 
  onUpdateCategory: (cat: MasterDataCategory) => void 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterDataItem | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ show: boolean; item: MasterDataItem | null }>({ show: false, item: null });

  const items = category.items || [];

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveItem = (itemData: Partial<MasterDataItem>) => {
    let updatedItems: MasterDataItem[];
    const now = new Date().toISOString().split('T')[0];

    if (editingItem) {
      // Update
      updatedItems = items.map(item => 
        item.id === editingItem.id 
          ? { ...item, ...itemData, updatedAt: now } as MasterDataItem 
          : item
      );
      onUpdate(`Cập nhật giá trị "${itemData.name}" trong danh mục ${category.name}`);
      setSuccessMessage('Cập nhật giá trị thành công');
    } else {
      // Create
      const newItem: MasterDataItem = {
        id: `${category.id}-${Date.now()}`,
        code: itemData.code!,
        name: itemData.name!,
        status: itemData.status || 'active',
        createdAt: now,
        updatedAt: now
      };
      updatedItems = [...items, newItem];
      onUpdate(`Thêm giá trị mới "${newItem.name}" vào danh mục ${category.name}`);
      setSuccessMessage('Thêm giá trị thành công');
    }

    onUpdateCategory({
      ...category,
      items: updatedItems,
      recordCount: updatedItems.length
    });
    setShowModal(false);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleDeleteItem = (item: MasterDataItem) => {
    // Logic check if item is in use (Mock logic)
    const isInUse = Math.random() > 0.7; // 30% chance it's in use for demo

    if (isInUse) {
      toast.error(`Không thể xóa giá trị "${item.name}" vì dữ liệu này đang được sử dụng trong các module khác. Vui lòng chuyển trạng thái sang "Ngừng hoạt động" nếu không muốn sử dụng nữa.`);
      return;
    }

    setShowDeleteConfirm({ show: true, item });
  };

  const confirmDelete = () => {
    if (!showDeleteConfirm.item) return;
    const updatedItems = items.filter(i => i.id !== showDeleteConfirm.item?.id);
    onUpdateCategory({
      ...category,
      items: updatedItems,
      recordCount: updatedItems.length
    });
    onUpdate(`Xóa giá trị "${showDeleteConfirm.item.name}" khỏi danh mục ${category.name}`);
    setSuccessMessage('Xóa giá trị thành công');
    setShowDeleteConfirm({ show: false, item: null });
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-slate-600"
          >
            <ChevronLeft size={20} />
          </button>
          <div>
            <h3 className="text-xl font-bold text-slate-900">{category.name}</h3>
            <p className="text-sm text-slate-500">Mã: <span className="font-mono text-blue-600">{category.code}</span> • Phân hệ: {category.moduleName}</p>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {successMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 right-8 z-[110] bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-xl flex items-center gap-3"
          >
            <CheckCircle2 size={20} />
            <span className="font-bold text-sm">{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm giá trị..." 
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button 
            onClick={() => { setEditingItem(null); setShowModal(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20"
          >
            <Plus size={14} />
            Thêm giá trị
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã giá trị</th>
                <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên hiển thị</th>
                <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày cập nhật</th>
                <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4 font-mono text-xs text-blue-600">{item.code}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{item.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                        item.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 font-mono">{item.updatedAt}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => { setEditingItem(item); setShowModal(true); }}
                          className="p-1.5 hover:bg-white text-slate-400 hover:text-blue-600 rounded-md shadow-sm transition-all"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDeleteItem(item)}
                          className="p-1.5 hover:bg-white text-slate-400 hover:text-red-600 rounded-md shadow-sm transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <AlertCircle size={48} strokeWidth={1} />
                      <p className="text-sm font-medium">Chưa có dữ liệu chi tiết cho danh mục này</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MasterDataItemModal 
        show={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSaveItem}
        item={editingItem}
        existingCodes={items.map(i => i.code)}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm.show && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-8 text-center"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center text-red-600 mx-auto mb-6">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">Xác nhận xóa?</h3>
              <p className="text-slate-500 text-sm mb-8">
                Bạn có chắc chắn muốn xóa giá trị <span className="font-bold text-slate-900">"{showDeleteConfirm.item?.name}"</span>? Hành động này không thể hoàn tác.
              </p>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowDeleteConfirm({ show: false, item: null })}
                  className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 py-3 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                >
                  Xác nhận xóa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ChangeDetailModal = ({ log, onClose }: { log: AuditLog, onClose: () => void }) => {
  if (!log.details) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-lg font-black text-slate-900">Chi tiết thay đổi dữ liệu</h3>
            <p className="text-xs text-slate-500 mt-1">
              ID: <span className="font-mono text-blue-600">{log.id}</span> • {log.summary}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white rounded-xl text-slate-400 hover:text-slate-600 transition-all shadow-sm"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                Dữ liệu cũ (Old Value)
              </h4>
              <div className="space-y-2">
                {Array.isArray(log.details) ? log.details.map((detail, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100 min-h-[60px]">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{detail.field}</p>
                    <p className="text-sm text-slate-600">{detail.oldValue || <span className="italic text-slate-400">Trống</span>}</p>
                  </div>
                )) : (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 min-h-[60px]">
                    <p className="text-sm text-slate-600">{log.details}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                Dữ liệu mới (New Value)
              </h4>
              <div className="space-y-2">
                {Array.isArray(log.details) ? log.details.map((detail, i) => {
                  const isChanged = detail.oldValue !== detail.newValue;
                  return (
                    <div 
                      key={i} 
                      className={`p-3 rounded-xl border min-h-[60px] transition-all ${
                        isChanged ? 'bg-blue-50 border-blue-100 ring-1 ring-blue-200' : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <p className={`text-[10px] font-bold uppercase mb-1 ${isChanged ? 'text-blue-500' : 'text-slate-400'}`}>
                        {detail.field}
                      </p>
                      <p className={`text-sm font-medium ${isChanged ? 'text-blue-700' : 'text-slate-600'}`}>
                        {detail.newValue || <span className="italic text-slate-400">Trống</span>}
                      </p>
                    </div>
                  );
                }) : (
                  <div className="p-3 bg-blue-50 rounded-xl border border-blue-100 ring-1 ring-blue-200 min-h-[60px]">
                    <p className="text-sm font-medium text-blue-700">{log.details}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button 
            onClick={onClose}
            className="px-8 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
          >
            Đóng cửa sổ
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const AuditLogTable = ({ logs, showFilters = true }: { logs: AuditLog[], showFilters?: boolean }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const modules = Array.from(new Set(logs.map(l => l.module)));
  const actions = ['Thêm mới', 'Cập nhật', 'Xóa', 'Phân quyền', 'Tải xuống tài liệu', 'Phê duyệt', 'Đăng nhập'];

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchesSearch = 
        log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.ipAddress.includes(searchQuery);
      
      const matchesModule = moduleFilter === 'all' || log.module === moduleFilter;
      const matchesAction = actionFilter === 'all' || log.action === actionFilter;
      
      let matchesDate = true;
      if (startDate && endDate) {
        const logDate = new Date(log.timestamp.split(' ')[0]);
        const start = new Date(startDate);
        const end = new Date(endDate);
        matchesDate = logDate >= start && logDate <= end;
      }

      return matchesSearch && matchesModule && matchesAction && matchesDate;
    });
  }, [logs, searchQuery, moduleFilter, actionFilter, startDate, endDate]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {showFilters && (
        <div className="p-6 border-b border-slate-200 space-y-4 bg-slate-50/50">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm log..." 
                className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
              />
            </div>
            
            <select 
              value={moduleFilter}
              onChange={(e) => setModuleFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">Tất cả phân hệ</option>
              {modules.map(m => <option key={m} value={m}>{m}</option>)}
            </select>

            <select 
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">Tất cả hành động</option>
              {actions.map(a => <option key={a} value={a}>{a}</option>)}
            </select>

            <div className="flex items-center gap-2">
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="flex-1 px-2 py-2 bg-white border border-slate-200 rounded-lg text-[10px] focus:outline-none" 
              />
              <span className="text-slate-400">-</span>
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="flex-1 px-2 py-2 bg-white border border-slate-200 rounded-lg text-[10px] focus:outline-none" 
              />
            </div>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Người thực hiện</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Phân hệ</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Hành động</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung tóm tắt</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLogs.map((log) => (
              <tr 
                key={log.id} 
                onClick={() => log.details && setSelectedLog(log)}
                className={`hover:bg-slate-50/50 transition-colors group ${log.details ? 'cursor-pointer' : ''}`}
              >
                <td className="px-6 py-3 text-xs text-slate-500 font-mono">{log.timestamp}</td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-[10px]">
                      {log.userName.charAt(0)}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-900">{log.userName}</span>
                      <span className="text-[10px] text-slate-400">{log.userEmail}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3">
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold">
                    {log.module}
                  </span>
                </td>
                <td className="px-6 py-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    log.action === 'Thêm mới' ? 'bg-emerald-100 text-emerald-700' :
                    log.action === 'Cập nhật' ? 'bg-blue-100 text-blue-700' :
                    log.action === 'Xóa' ? 'bg-red-100 text-red-700' :
                    log.action === 'Phân quyền' ? 'bg-purple-100 text-purple-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {log.action}
                  </span>
                </td>
                <td className="px-6 py-3 text-xs text-slate-700 max-w-xs truncate">{log.summary}</td>
                <td className="px-6 py-3">
                  {log.details && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLog(log);
                      }}
                      className="text-[10px] font-bold text-blue-600 hover:underline"
                    >
                      Xem chi tiết
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {selectedLog && (
          <ChangeDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

const NotificationSLASettings = ({ onLog }: { onLog: (action: string, category: string) => void }) => {
  const [activeSubTab, setActiveSubTab] = useState<'sla' | 'templates' | 'gateway'>('sla');
  const [slaRules, setSlaRules] = useState<SLARule[]>(MOCK_SLA_RULES);
  const [templates, setTemplates] = useState<NotificationTemplate[]>(MOCK_NOTIFICATION_TEMPLATES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSla, setEditingSla] = useState<Partial<SLARule> | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<Partial<NotificationTemplate> | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string, type: 'sla' | 'template', name: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;

    if (deleteConfirm.type === 'sla') {
      setSlaRules(prev => prev.map(r => r.id === deleteConfirm.id ? { ...r, status: 'inactive' } : r));
      onLog(`Vô hiệu hóa quy tắc SLA: ${deleteConfirm.name}`, 'SLA');
      toast.success('Đã vô hiệu hóa quy tắc SLA thành công');
    } else {
      setTemplates(prev => prev.filter(t => t.id !== deleteConfirm.id));
      onLog(`Xóa mẫu thông báo: ${deleteConfirm.name}`, 'Thông báo');
      toast.success('Đã xóa mẫu thông báo thành công');
    }
    setDeleteConfirm(null);
  };

  const handleSaveSla = () => {
    const newErrors: Record<string, string> = {};
    if (!editingSla?.ticketType) newErrors.ticketType = 'Loại Ticket không được để trống';
    if (!editingSla?.commitmentTime || editingSla.commitmentTime <= 0) newErrors.commitmentTime = 'Thời gian cam kết phải lớn hơn 0';
    if (editingSla?.reminderTime !== undefined && editingSla.reminderTime < 0) newErrors.reminderTime = 'Thời gian nhắc nhở không được âm';
    if (editingSla?.commitmentTime && editingSla?.reminderTime && editingSla.reminderTime > editingSla.commitmentTime) {
      newErrors.reminderTime = 'Thời điểm nhắc trước hạn không được lớn hơn tổng thời gian cam kết xử lý.';
    }
    if (editingSla?.escalationAction && editingSla.escalationAction.length > 200) {
      newErrors.escalationAction = 'Hành động leo thang không được vượt quá 200 ký tự';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newRule: SLARule = {
      id: editingSla?.id || `SLA-${Math.floor(Math.random() * 1000)}`,
      ticketType: editingSla?.ticketType || '',
      commitmentTime: editingSla?.commitmentTime || 0,
      reminderTime: editingSla?.reminderTime || 0,
      escalationAction: editingSla?.escalationAction || '',
      status: editingSla?.status || 'active',
      createdAt: editingSla?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (editingSla?.id) {
      setSlaRules(slaRules.map(r => r.id === editingSla.id ? newRule : r));
      onLog(`Cập nhật quy tắc SLA: ${newRule.ticketType}`, 'SLA');
    } else {
      setSlaRules([...slaRules, newRule]);
      onLog(`Thêm mới quy tắc SLA: ${newRule.ticketType}`, 'SLA');
    }

    setIsModalOpen(false);
    setEditingSla(null);
    setErrors({});
    toast.success('Lưu quy tắc SLA thành công');
  };

  const handleSaveTemplate = () => {
    const newErrors: Record<string, string> = {};
    if (!editingTemplate?.name) newErrors.name = 'Tên mẫu không được để trống';
    if (!editingTemplate?.content) newErrors.content = 'Nội dung không được để trống';
    
    // SLA message limit: 200 chars
    const isSlaTemplate = editingTemplate?.eventGroup?.toLowerCase().includes('sla') || 
                         editingTemplate?.name?.toLowerCase().includes('sla');
    
    if (isSlaTemplate && (editingTemplate?.content?.length || 0) > 200) {
      newErrors.content = 'Tin nhắn SLA không được vượt quá 200 ký tự';
    }

    if (editingTemplate?.channel === 'SMS' && (editingTemplate.content?.length || 0) > 160) {
      // Warning only, but let's show it
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newTemplate: NotificationTemplate = {
      id: editingTemplate?.id || `TMP-${Math.floor(Math.random() * 1000)}`,
      name: editingTemplate?.name || '',
      eventGroup: editingTemplate?.eventGroup || 'G2B Ticket',
      channel: editingTemplate?.channel || 'Email',
      subject: editingTemplate?.subject,
      content: editingTemplate?.content || '',
      status: editingTemplate?.status || 'active',
      variables: editingTemplate?.variables || [],
      createdAt: editingTemplate?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (editingTemplate?.id) {
      setTemplates(templates.map(t => t.id === editingTemplate.id ? newTemplate : t));
      onLog(`Cập nhật mẫu thông báo: ${newTemplate.name}`, 'Thông báo');
    } else {
      setTemplates([...templates, newTemplate]);
      onLog(`Thêm mới mẫu thông báo: ${newTemplate.name}`, 'Thông báo');
    }

    setIsModalOpen(false);
    setEditingTemplate(null);
    setErrors({});
    toast.success('Lưu mẫu thông báo thành công');
  };

  const toggleStatus = (id: string, type: 'sla' | 'template') => {
    if (type === 'sla') {
      const rule = slaRules.find(r => r.id === id);
      if (rule) {
        const newStatus = rule.status === 'active' ? 'inactive' : 'active';
        if (window.confirm(`Bạn có chắc chắn muốn ${newStatus === 'active' ? 'kích hoạt' : 'vô hiệu hóa'} quy tắc SLA này?`)) {
          setSlaRules(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
          onLog(`Thay đổi trạng thái SLA ${rule.ticketType} sang ${newStatus}`, 'SLA');
          toast.success(`Đã ${newStatus === 'active' ? 'kích hoạt' : 'vô hiệu hóa'} quy tắc SLA`);
        }
      }
    } else {
      const template = templates.find(t => t.id === id);
      if (template) {
        const newStatus = template.status === 'active' ? 'inactive' : 'active';
        setTemplates(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
        onLog(`Thay đổi trạng thái mẫu thông báo ${template.name} sang ${newStatus}`, 'Thông báo');
      }
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-6 border-b border-slate-200 pb-px">
        <button 
          onClick={() => setActiveSubTab('sla')}
          className={`px-4 py-2 text-sm font-bold transition-all relative ${activeSubTab === 'sla' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Cấu hình SLA
          {activeSubTab === 'sla' && <motion.div layoutId="subtab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveSubTab('templates')}
          className={`px-4 py-2 text-sm font-bold transition-all relative ${activeSubTab === 'templates' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Mẫu thông báo
          {activeSubTab === 'templates' && <motion.div layoutId="subtab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
        <button 
          onClick={() => setActiveSubTab('gateway')}
          className={`px-4 py-2 text-sm font-bold transition-all relative ${activeSubTab === 'gateway' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Notification Gateway
          {activeSubTab === 'gateway' && <motion.div layoutId="subtab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
        </button>
      </div>

      {activeSubTab === 'gateway' ? (
        <NotificationMonitoring />
      ) : (
        <>
          <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-900">
          {activeSubTab === 'sla' ? 'Danh sách quy tắc SLA' : 'Danh sách mẫu thông báo'}
        </h3>
        <button 
          onClick={() => {
            if (activeSubTab === 'sla') {
              setEditingSla({ status: 'active', commitmentTime: 0, reminderTime: 0 });
              setEditingTemplate(null);
            } else {
              setEditingTemplate({ status: 'active', channel: 'Email', variables: ['[Ten_Doanh_Nghiep]', '[Ma_Ticket]'] });
              setEditingSla(null);
            }
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus size={18} />
          Thêm mới
        </button>
      </div>

      {activeSubTab === 'sla' ? (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Loại Ticket</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Thời gian cam kết</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nhắc trước hạn</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Hành động leo thang</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Trạng thái</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {slaRules.map(rule => (
                <tr key={rule.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-900">{rule.ticketType}</div>
                    <div className="text-[10px] text-slate-400 font-mono uppercase">{rule.id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock size={14} className="text-slate-400" />
                      <span className="text-sm font-medium">{rule.commitmentTime} giờ</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    {rule.reminderTime} giờ
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">
                    {rule.escalationAction}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <button 
                        onClick={() => toggleStatus(rule.id, 'sla')}
                        className={`transition-colors ${rule.status === 'active' ? 'text-emerald-500' : 'text-slate-300'}`}
                      >
                        {rule.status === 'active' ? <ToggleRight size={28} /> : <ToggleLeft size={28} />}
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => {
                          setEditingSla(rule);
                          setIsModalOpen(true);
                        }}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => setDeleteConfirm({ id: rule.id, type: 'sla', name: rule.ticketType })}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Xóa quy tắc SLA"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map(template => (
            <div key={template.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4 hover:shadow-md transition-all group relative">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      template.channel === 'Email' ? 'bg-blue-50 text-blue-600' :
                      template.channel === 'SMS' ? 'bg-orange-50 text-orange-600' :
                      'bg-purple-50 text-purple-600'
                    }`}>
                      {template.channel}
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{template.eventGroup}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{template.name}</h4>
                </div>
                <button 
                  onClick={() => toggleStatus(template.id, 'template')}
                  className={`transition-colors ${template.status === 'active' ? 'text-emerald-500' : 'text-slate-300'}`}
                >
                  {template.status === 'active' ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                </button>
              </div>
              
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 min-h-[100px]">
                {template.subject && (
                  <div className="text-xs font-bold text-slate-700 mb-1 truncate">Tiêu đề: {template.subject}</div>
                )}
                <p className="text-xs text-slate-500 line-clamp-4 whitespace-pre-wrap">{template.content}</p>
              </div>

              <div className="flex flex-wrap gap-1">
                {template.variables.slice(0, 3).map(v => (
                  <span key={v} className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-mono">{v}</span>
                ))}
                {template.variables.length > 3 && (
                  <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[9px] font-mono">+{template.variables.length - 3}</span>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-50">
                <button 
                  onClick={() => {
                    setEditingTemplate(template);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => setDeleteConfirm({ id: template.id, type: 'template', name: template.name })}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  title="Xóa mẫu thông báo"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
    )}

      {/* Modal for SLA / Template */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  {activeSubTab === 'sla' ? (
                    <Clock size={18} className="text-blue-600" />
                  ) : (
                    <FileText size={18} className="text-blue-600" />
                  )}
                  {editingSla?.id || editingTemplate?.id ? 'Cập nhật' : 'Thêm mới'} {activeSubTab === 'sla' ? 'quy tắc SLA' : 'mẫu thông báo'}
                </h3>
                <button 
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingSla(null);
                    setEditingTemplate(null);
                    setErrors({});
                  }}
                  className="p-1 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {activeSubTab === 'sla' ? (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Loại Ticket (*)</label>
                      <input 
                        type="text" 
                        value={editingSla?.ticketType || ''}
                        onChange={(e) => setEditingSla({ ...editingSla, ticketType: e.target.value })}
                        placeholder="Ví dụ: Sự cố hạ tầng điện"
                        className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.ticketType ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.ticketType && <p className="text-[10px] text-red-500 font-bold">{errors.ticketType}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thời gian cam kết (giờ) (*)</label>
                        <input 
                          type="number" 
                          value={editingSla?.commitmentTime || ''}
                          onChange={(e) => setEditingSla({ ...editingSla, commitmentTime: parseFloat(e.target.value) || 0 })}
                          className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.commitmentTime ? 'border-red-500' : 'border-slate-200'}`}
                        />
                        {errors.commitmentTime && <p className="text-[10px] text-red-500 font-bold">{errors.commitmentTime}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nhắc trước hạn (giờ)</label>
                        <input 
                          type="number" 
                          value={editingSla?.reminderTime || ''}
                          onChange={(e) => setEditingSla({ ...editingSla, reminderTime: parseFloat(e.target.value) || 0 })}
                          className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.reminderTime ? 'border-red-500' : 'border-slate-200'}`}
                        />
                        {errors.reminderTime && <p className="text-[10px] text-red-500 font-bold">{errors.reminderTime}</p>}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hành động khi trễ hạn</label>
                        <span className={`text-[10px] font-bold ${(editingSla?.escalationAction?.length || 0) > 200 ? 'text-red-500' : 'text-slate-400'}`}>
                          {editingSla?.escalationAction?.length || 0}/200 ký tự
                        </span>
                      </div>
                      <textarea 
                        value={editingSla?.escalationAction || ''}
                        onChange={(e) => setEditingSla({ ...editingSla, escalationAction: e.target.value })}
                        placeholder="Ví dụ: Tự động CC email cho Trưởng phòng"
                        rows={3}
                        className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.escalationAction ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.escalationAction && <p className="text-[10px] text-red-500 font-bold">{errors.escalationAction}</p>}
                      <p className="text-[10px] text-slate-400 italic font-medium">
                        * Lưu ý: Các thay đổi sẽ chỉ áp dụng cho các Ticket phát sinh sau thời điểm cập nhật.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Kênh gửi (*)</label>
                        <select 
                          value={editingTemplate?.channel || 'Email'}
                          onChange={(e) => setEditingTemplate({ ...editingTemplate, channel: e.target.value as any })}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        >
                          <option value="Email">Email</option>
                          <option value="SMS">SMS</option>
                          <option value="Push">Push Notification</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nhóm sự kiện</label>
                        <input 
                          type="text" 
                          value={editingTemplate?.eventGroup || ''}
                          onChange={(e) => setEditingTemplate({ ...editingTemplate, eventGroup: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tên mẫu (*)</label>
                      <input 
                        type="text" 
                        value={editingTemplate?.name || ''}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate, name: e.target.value })}
                        className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.name ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.name && <p className="text-[10px] text-red-500 font-bold">{errors.name}</p>}
                    </div>

                    {editingTemplate?.channel === 'Email' && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tiêu đề Email</label>
                        <input 
                          type="text" 
                          value={editingTemplate?.subject || ''}
                          onChange={(e) => setEditingTemplate({ ...editingTemplate, subject: e.target.value })}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nội dung (*)</label>
                        {editingTemplate?.channel === 'SMS' ? (
                          <span className={`text-[10px] font-bold ${(editingTemplate.content?.length || 0) > 160 ? 'text-red-500' : 'text-slate-400'}`}>
                            {editingTemplate.content?.length || 0}/160 ký tự
                          </span>
                        ) : (editingTemplate?.eventGroup?.toLowerCase().includes('sla') || editingTemplate?.name?.toLowerCase().includes('sla')) ? (
                          <span className={`text-[10px] font-bold ${(editingTemplate.content?.length || 0) > 200 ? 'text-red-500' : 'text-slate-400'}`}>
                            {editingTemplate.content?.length || 0}/200 ký tự
                          </span>
                        ) : null}
                      </div>
                      <textarea 
                        value={editingTemplate?.content || ''}
                        onChange={(e) => setEditingTemplate({ ...editingTemplate, content: e.target.value })}
                        rows={6}
                        className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.content ? 'border-red-500' : 'border-slate-200'}`}
                      />
                      {errors.content && <p className="text-[10px] text-red-500 font-bold">{errors.content}</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Biến động khả dụng (Nhấn để chèn)</label>
                      <div className="flex flex-wrap gap-2">
                        {['[Ten_Doanh_Nghiep]', '[Ma_Ticket]', '[Thoi_Gian]', '[SLA_Time]', '[Ket_Qua]'].map(v => (
                          <button 
                            key={v}
                            onClick={() => setEditingTemplate({ ...editingTemplate, content: (editingTemplate.content || '') + v })}
                            className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-mono hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingSla(null);
                    setEditingTemplate(null);
                    setErrors({});
                  }}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Hủy
                </button>
                <button 
                  onClick={activeSubTab === 'sla' ? handleSaveSla : handleSaveTemplate}
                  disabled={activeSubTab === 'sla' && (editingSla?.commitmentTime || 0) <= 0}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Lưu cấu hình
                </button>
              </div>
            </motion.div>
          </div>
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
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <AlertTriangle size={18} className="text-red-500" />
                  Xác nhận xóa
                </h3>
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="p-1 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                  <Trash2 size={32} className="text-red-500" />
                </div>
                <div className="space-y-2">
                  <p className="text-slate-600">
                    Bạn có chắc chắn muốn xóa {deleteConfirm.type === 'sla' ? 'quy tắc SLA' : 'mẫu thông báo'}:
                  </p>
                  <p className="font-black text-slate-900 text-lg">
                    {deleteConfirm.name}
                  </p>
                  {deleteConfirm.type === 'sla' && (
                    <p className="text-xs text-slate-400 italic">
                      Lưu ý: Hệ thống sẽ áp dụng cơ chế xóa mềm (Soft-delete) để bảo toàn dữ liệu báo cáo lịch sử.
                    </p>
                  )}
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={handleConfirmDelete}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all"
                >
                  Đồng ý xóa
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SecurityAudit = ({ logs }: { logs: AuditLog[] }) => {
  const [activeSubTab, setActiveSubTab] = useState<'audit' | 'login' | 'policy'>('audit');
  const [loginLogs, setLoginLogs] = useState<LoginLog[]>([
    { id: '1', user: 'Nguyễn Văn A', email: 'admin@smartipm.vn', ip: '14.232.12.45', device: 'Windows 11', browser: 'Chrome 122.0', time: '2026-03-23 10:45:12', status: 'success' },
    { id: '2', user: 'Trần Thị B', email: 'b.tran@gmail.com', ip: '14.232.12.45', device: 'macOS Sonoma', browser: 'Safari 17.2', time: '2026-03-23 10:30:05', status: 'success' },
    { id: '3', user: 'Lê Văn C', email: 'c.le@smartipm.vn', ip: '113.161.x.x', device: 'iPhone 15 Pro', browser: 'Safari Mobile', time: '2026-03-23 09:15:44', status: 'failed' },
    { id: '4', user: 'Nguyễn Văn A', email: 'admin@smartipm.vn', ip: '14.232.12.45', device: 'Windows 11', browser: 'Chrome 122.0', time: '2026-03-23 08:00:21', status: 'success' },
    { id: '5', user: 'Phạm Minh D', email: 'd.pham@enterprise.vn', ip: '103.x.x.x', device: 'Android 14', browser: 'Chrome Mobile', time: '2026-03-23 07:45:55', status: 'success' },
    { id: '6', user: 'Lê Văn C', email: 'c.le@smartipm.vn', ip: '113.161.x.x', device: 'iPhone 15 Pro', browser: 'Safari Mobile', time: '2026-03-22 23:15:44', status: 'failed' },
    { id: '7', user: 'Trần Thị B', email: 'b.tran@gmail.com', ip: '14.232.12.45', device: 'macOS Sonoma', browser: 'Safari 17.2', time: '2026-03-22 21:30:05', status: 'success' },
  ]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lần đăng nhập cuối</p>
          <p className="text-2xl font-black text-slate-900">10:45 AM</p>
          <p className="text-xs text-emerald-600 flex items-center gap-1">
            <CheckCircle2 size={12} />
            Thành công từ IP 14.232.x.x
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cảnh báo bảo mật</p>
          <p className="text-2xl font-black text-amber-600">02</p>
          <p className="text-xs text-slate-500">Trong 24 giờ qua</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-2">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Dung lượng Log</p>
          <p className="text-2xl font-black text-slate-900">1.2 GB</p>
          <p className="text-xs text-blue-600 cursor-pointer hover:underline">Tối ưu hóa ngay</p>
        </div>
      </div>

      {/* Sub-tabs for Security & Audit */}
      <div className="flex items-center gap-1 bg-slate-200/50 p-1 rounded-xl w-fit">
        <button 
          onClick={() => setActiveSubTab('audit')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeSubTab === 'audit' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Nhật ký hoạt động
        </button>
        <button 
          onClick={() => setActiveSubTab('login')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeSubTab === 'login' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Lịch sử đăng nhập
        </button>
        <button 
          onClick={() => setActiveSubTab('policy')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${activeSubTab === 'policy' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Chính sách bảo mật
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'audit' && (
          <motion.div 
            key="audit"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <AuditLogTable logs={logs} />
          </motion.div>
        )}

        {activeSubTab === 'login' && (
          <motion.div 
            key="login"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <LoginHistory logs={loginLogs} />
          </motion.div>
        )}

        {activeSubTab === 'policy' && (
          <motion.div 
            key="policy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6"
          >
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck size={18} className="text-blue-600" />
              Chính sách bảo mật
            </h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 border border-slate-200">
                      <Lock size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">Bắt buộc MFA</p>
                      <p className="text-[10px] text-slate-500">Cho tất cả quản trị viên</p>
                    </div>
                  </div>
                  <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 border border-slate-200">
                      <History size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">Thời hạn mật khẩu</p>
                      <p className="text-[10px] text-slate-500">Yêu cầu đổi sau 90 ngày</p>
                    </div>
                  </div>
                  <div className="w-12 h-6 bg-slate-300 rounded-full relative cursor-pointer">
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 border border-slate-200">
                      <ShieldCheck size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-700">Khóa tài khoản</p>
                      <p className="text-[10px] text-slate-500">Sau 5 lần nhập sai</p>
                    </div>
                  </div>
                  <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Giới hạn truy cập IP</h4>
                <div className="flex items-center gap-2">
                  <input type="text" placeholder="192.168.1.x" className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-blue-500" />
                  <button className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                    <Plus size={14} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['14.232.x.x', '103.x.x.x'].map(ip => (
                    <span key={ip} className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold flex items-center gap-1">
                      {ip}
                      <XCircle size={10} className="cursor-pointer hover:text-red-500" />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const LoginHistory = ({ logs }: { logs: LoginLog[] }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'failed'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateError, setDateError] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    if (dateError) return [];

    return logs.filter(log => {
      const matchesSearch = 
        log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.ip.includes(searchQuery);
      
      const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
      
      let matchesDate = true;
      if (startDate && endDate) {
        const logDate = new Date(log.time.split(' ')[0]);
        const start = new Date(startDate);
        const end = new Date(endDate);
        matchesDate = logDate >= start && logDate <= end;
      } else if (startDate) {
        const logDate = new Date(log.time.split(' ')[0]);
        const start = new Date(startDate);
        matchesDate = logDate >= start;
      } else if (endDate) {
        const logDate = new Date(log.time.split(' ')[0]);
        const end = new Date(endDate);
        matchesDate = logDate <= end;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [logs, searchQuery, statusFilter, startDate, endDate, dateError]);

  const handleDateChange = (type: 'start' | 'end', value: string) => {
    if (type === 'start') {
      setStartDate(value);
      if (endDate && value > endDate) {
        setDateError('Ngày kết thúc không được nhỏ hơn ngày bắt đầu');
      } else {
        setDateError(null);
      }
    } else {
      setEndDate(value);
      if (startDate && value < startDate) {
        setDateError('Ngày kết thúc không được nhỏ hơn ngày bắt đầu');
      } else {
        setDateError(null);
      }
    }
  };

  const exportToCSV = () => {
    const headers = ['Thời gian', 'Người dùng', 'Email', 'Địa chỉ IP', 'Thiết bị', 'Trình duyệt', 'Trạng thái'];
    const rows = filteredLogs.map(log => [
      log.time,
      log.user,
      log.email,
      log.ip,
      log.device,
      log.browser,
      log.status === 'success' ? 'Thành công' : 'Thất bại'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `login_history_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200 space-y-4 bg-slate-50/50">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <History size={16} className="text-blue-600" />
            Lịch sử đăng nhập hệ thống
          </h3>
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={14} />
            Xuất dữ liệu
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tên người dùng, IP..." 
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20" 
            />
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="date" 
                value={startDate}
                onChange={(e) => handleDateChange('start', e.target.value)}
                className={`w-full pl-9 pr-3 py-2 bg-white border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${dateError ? 'border-red-500' : 'border-slate-200'}`} 
              />
            </div>
            <span className="text-slate-400">-</span>
            <div className="relative flex-1">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="date" 
                value={endDate}
                onChange={(e) => handleDateChange('end', e.target.value)}
                className={`w-full pl-9 pr-3 py-2 bg-white border rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${dateError ? 'border-red-500' : 'border-slate-200'}`} 
              />
            </div>
          </div>

          <div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="success">Thành công</option>
              <option value="failed">Thất bại</option>
            </select>
          </div>
        </div>

        {dateError && (
          <div className="flex items-center gap-2 text-red-500 text-[10px] font-bold">
            <AlertTriangle size={12} />
            <span>{dateError}</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên người dùng / Email</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Địa chỉ IP</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thiết bị & Trình duyệt</th>
              <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-3 text-xs text-slate-500 font-mono">{log.time}</td>
                  <td className="px-6 py-3">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-900">{log.user}</span>
                      <span className="text-[10px] text-slate-400">{log.email}</span>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-xs text-slate-500">{log.ip}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Monitor size={12} className="text-slate-400" />
                        <span className="text-[10px] font-medium">{log.device}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Globe size={12} className="text-slate-400" />
                        <span className="text-[10px] font-medium">{log.browser}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      log.status === 'success' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {log.status === 'success' ? 'Thành công' : 'Thất bại'}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center gap-3 text-slate-400">
                    <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center">
                      <Search size={24} />
                    </div>
                    <p className="text-sm font-medium">Không tìm thấy dữ liệu lịch sử đăng nhập phù hợp</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const GISManagement = ({ onLog }: { onLog: (action: string, module: string) => void }) => {
  const [phase, setPhase] = useState<'upload' | 'mapping' | 'processing' | 'success'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileFields, setFileFields] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState(0);

  const SYSTEM_FIELDS = [
    { id: 'plot_code', label: 'Mã Lô đất', required: true },
    { id: 'zone_name', label: 'Tên KCN', required: true },
    { id: 'area_ha', label: 'Diện tích (ha)', required: true },
    { id: 'usage_type', label: 'Loại hình sử dụng', required: false },
    { id: 'status', label: 'Trạng thái', required: false },
    { id: 'geometry', label: 'Dữ liệu Hình học (Geometry)', required: true },
  ];

  const handleFile = (selectedFile: File) => {
    setError(null);
    const extension = selectedFile.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['zip', 'geojson', 'json'];
    
    if (!allowedExtensions.includes(extension || '')) {
      setError('Định dạng file không hợp lệ. Vui lòng sử dụng .zip (Shapefile) hoặc .geojson, .json.');
      return;
    }

    // Mock size limit (e.g., 50MB)
    if (selectedFile.size > 50 * 1024 * 1024) {
      setError('File vượt quá dung lượng cho phép (50MB). Vui lòng kiểm tra lại.');
      return;
    }

    setFile(selectedFile);
    
    // Simulate reading file fields
    setTimeout(() => {
      if (extension === 'zip') {
        setFileFields(['FID', 'Shape', 'Ma_Lo_Dat', 'Ten_KCN', 'Dien_Tich', 'Loai_Hinh', 'Trang_Thai']);
      } else {
        setFileFields(['id', 'geometry', 'plotCode', 'zoneName', 'area', 'type', 'status']);
      }
      setPhase('mapping');
    }, 1000);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const startProcessing = () => {
    setPhase('processing');
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 15;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(() => {
          setPhase('success');
          onLog(`Tải lên dữ liệu GIS: ${file?.name}`, 'GIS');
        }, 500);
      }
      setProgress(p);
    }, 300);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Cập nhật dữ liệu không gian</h2>
          <p className="text-sm text-slate-500">Tải lên file Shapefile hoặc GeoJSON để cập nhật Layer bản đồ</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${phase === 'upload' ? 'bg-blue-600 text-white' : 'bg-emerald-100 text-emerald-600'}`}>
            {phase === 'upload' ? '1' : <CheckCircle size={16} />}
          </div>
          <div className="w-8 h-px bg-slate-200" />
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${phase === 'mapping' ? 'bg-blue-600 text-white' : phase === 'upload' ? 'bg-slate-100 text-slate-400' : 'bg-emerald-100 text-emerald-600'}`}>
            {phase === 'mapping' ? '2' : phase === 'upload' ? '2' : <CheckCircle size={16} />}
          </div>
          <div className="w-8 h-px bg-slate-200" />
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${phase === 'processing' ? 'bg-blue-600 text-white' : phase === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
            {phase === 'success' ? <CheckCircle size={16} /> : '3'}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
              }}
              className={`relative border-2 border-dashed rounded-3xl p-12 transition-all flex flex-col items-center justify-center text-center ${
                isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 mb-6">
                <UploadCloud size={40} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">Kéo thả file vào đây</h3>
              <p className="text-sm text-slate-500 mb-8 max-w-sm">
                Hỗ trợ định dạng .zip (Shapefile) hoặc .geojson, .json. Dung lượng tối đa 50MB.
              </p>
              
              <label className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm cursor-pointer hover:bg-slate-800 transition-all shadow-lg">
                Chọn file từ máy tính
                <input type="file" className="hidden" onChange={handleUpload} accept=".zip,.geojson,.json" />
              </label>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600"
                >
                  <AlertCircle size={20} />
                  <span className="text-sm font-bold">{error}</span>
                </motion.div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                  <ShieldCheck size={20} />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Bảo mật dữ liệu</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Dữ liệu được mã hóa và kiểm tra an toàn trước khi xử lý vào hệ thống.</p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                  <Activity size={20} />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Xử lý tự động</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Hệ thống tự động nhận diện các đối tượng không gian và vẽ lên bản đồ.</p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-3">
                <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                  <Database size={20} />
                </div>
                <h4 className="text-sm font-bold text-slate-900">Lưu trữ tập trung</h4>
                <p className="text-xs text-slate-500 leading-relaxed">Tích hợp trực tiếp vào cơ sở dữ liệu GIS của tỉnh và các KCN.</p>
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'mapping' && (
          <motion.div
            key="mapping"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                    <ListTree size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Ghép nối dữ liệu (Field Mapping)</h3>
                    <p className="text-[10px] text-slate-500">Ánh xạ các trường từ file {file?.name} vào hệ thống</p>
                  </div>
                </div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {fileFields.length} trường được tìm thấy
                </div>
              </div>

              <div className="p-0">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trường Hệ thống</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Ánh xạ</th>
                      <th className="px-8 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trường trong File</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {SYSTEM_FIELDS.map((field) => (
                      <tr key={field.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-8 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-700">
                              {field.label}
                              {field.required && <span className="text-red-500 ml-1">*</span>}
                            </span>
                            <span className="text-[10px] text-slate-400">ID: {field.id}</span>
                          </div>
                        </td>
                        <td className="px-8 py-4 text-center">
                          <ArrowRight size={16} className="mx-auto text-slate-300" />
                        </td>
                        <td className="px-8 py-4">
                          <select 
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            value={mapping[field.id] || ''}
                            onChange={(e) => setMapping({ ...mapping, [field.id]: e.target.value })}
                          >
                            <option value="">-- Chọn trường --</option>
                            {fileFields.map(f => (
                              <option key={f} value={f}>{f}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button 
                onClick={() => setPhase('upload')}
                className="px-6 py-3 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Quay lại
              </button>
              <button 
                onClick={startProcessing}
                disabled={SYSTEM_FIELDS.filter(f => f.required).some(f => !mapping[f.id])}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Tiến hành xử lý & Vẽ bản đồ
              </button>
            </div>
          </motion.div>
        )}

        {phase === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-12 flex flex-col items-center justify-center text-center space-y-8"
          >
            <div className="relative w-32 h-32">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle className="text-slate-100 stroke-current" strokeWidth="8" fill="transparent" r="40" cx="50" cy="50" />
                <circle 
                  className="text-blue-600 stroke-current transition-all duration-300" 
                  strokeWidth="8" 
                  strokeDasharray={251.2} 
                  strokeDashoffset={251.2 - (251.2 * progress) / 100} 
                  strokeLinecap="round" 
                  fill="transparent" 
                  r="40" 
                  cx="50" 
                  cy="50" 
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-black text-slate-900">{Math.round(progress)}%</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Đang xử lý dữ liệu không gian...</h3>
              <p className="text-sm text-slate-500 max-w-sm">
                Hệ thống đang phân tích các tọa độ và ánh xạ thuộc tính. Vui lòng không đóng trình duyệt.
              </p>
            </div>

            <div className="w-full max-w-md space-y-4">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span>Trạng thái: {progress < 30 ? 'Đang đọc file' : progress < 70 ? 'Đang ánh xạ thuộc tính' : 'Đang vẽ đa giác'}</span>
                <span>{Math.round(progress)} / 100</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </motion.div>
        )}

        {phase === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-12 flex flex-col items-center justify-center text-center space-y-6"
          >
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mb-2">
              <CheckCircle size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-900">Cập nhật dữ liệu thành công!</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Hệ thống đã hoàn tất việc vẽ hàng loạt các đối tượng không gian từ file <strong>{file?.name}</strong> lên bản đồ.
              </p>
            </div>
            
            <div className="flex items-center gap-4 pt-4">
              <button 
                onClick={() => setPhase('upload')}
                className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all"
              >
                Tải file khác
              </button>
              <button 
                onClick={() => window.location.href = '/map'}
                className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2"
              >
                <Map size={18} />
                Xem trên Bản đồ
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BarChart3 = ({ size, className }: { size?: number, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size || 24} 
    height={size || 24} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M3 3v18h18" />
    <path d="M18 17V9" />
    <path d="M13 17V5" />
    <path d="M8 17v-3" />
  </svg>
);
