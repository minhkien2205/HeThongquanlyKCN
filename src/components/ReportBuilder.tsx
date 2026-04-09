import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Play, 
  Save, 
  Layout, 
  Table, 
  AlertCircle, 
  CheckCircle2, 
  ChevronDown, 
  GripVertical,
  X,
  Database,
  Search,
  Info,
  AlertTriangle,
  Loader2,
  FileText,
  Settings2,
  ShieldAlert
} from 'lucide-react';
import { toast } from 'sonner';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from '../AuthContext';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface DataField {
  id: string;
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  table: string;
  description: string;
}

interface DataSource {
  id: string;
  name: string;
  description: string;
  fields: DataField[];
}

interface PreviewRow {
  [key: string]: any;
}

interface ReportConfig {
  sourceId: string;
  fields: DataField[];
  version: string;
  configHash: string;
}

interface ReportMetadata {
  name: string;
  category: string;
  sharedScope: 'PRIVATE' | 'ZONE' | 'SYSTEM';
}

interface ReportBuilderProps {
  initialReport?: any;
  onSaveSuccess?: () => void;
}

// --- Mock Data ---
const DATA_SOURCES: DataSource[] = [
  {
    id: 'revenue',
    name: 'Doanh thu & Tài chính',
    description: 'Dữ liệu về doanh thu, thuế và các khoản đóng góp của doanh nghiệp.',
    fields: [
      { id: 'ent_id', name: 'Mã doanh nghiệp', type: 'string', table: 'enterprises', description: 'Mã số thuế hoặc mã định danh duy nhất.' },
      { id: 'ent_name', name: 'Tên doanh nghiệp', type: 'string', table: 'enterprises', description: 'Tên đầy đủ của doanh nghiệp.' },
      { id: 'rev_amount', name: 'Doanh thu tháng', type: 'number', table: 'revenue_logs', description: 'Tổng doanh thu trong tháng báo cáo.' },
      { id: 'tax_paid', name: 'Thuế đã nộp', type: 'number', table: 'revenue_logs', description: 'Số tiền thuế đã nộp vào ngân sách.' },
      { id: 'report_date', name: 'Ngày báo cáo', type: 'date', table: 'revenue_logs', description: 'Thời điểm ghi nhận dữ liệu.' },
      { id: 'zone_id', name: 'KCN ID', type: 'string', table: 'enterprises', description: 'Mã khu công nghiệp quản lý.' },
    ]
  },
  {
    id: 'environment',
    name: 'Quan trắc Môi trường',
    description: 'Dữ liệu từ các trạm quan trắc AQI, nước thải và tiếng ồn.',
    fields: [
      { id: 'sensor_id', name: 'Mã cảm biến', type: 'string', table: 'iot_sensors', description: 'Mã định danh thiết bị IoT.' },
      { id: 'aqi_index', name: 'Chỉ số AQI', type: 'number', table: 'env_logs', description: 'Chỉ số chất lượng không khí.' },
      { id: 'temp', name: 'Nhiệt độ cảm biến', type: 'number', table: 'iot_sensors', description: 'Nhiệt độ đo được tại trạm.' },
      { id: 'waste_water', name: 'Nồng độ nước thải', type: 'number', table: 'env_logs', description: 'Chỉ số ô nhiễm nguồn nước.' },
      { id: 'measured_at', name: 'Thời gian đo', type: 'date', table: 'env_logs', description: 'Thời điểm cảm biến gửi dữ liệu.' },
    ]
  },
  {
    id: 'infrastructure',
    name: 'Hạ tầng Kỹ thuật',
    description: 'Dữ liệu về bảo trì, vận hành hệ thống điện nước và giao thông.',
    fields: [
      { id: 'infra_id', name: 'Mã tài sản', type: 'string', table: 'assets', description: 'Mã định danh tài sản hạ tầng.' },
      { id: 'infra_name', name: 'Tên tài sản', type: 'string', table: 'assets', description: 'Tên gọi tài sản (Trạm biến áp, Cống...).' },
      { id: 'maint_status', name: 'Trạng thái bảo trì', type: 'string', table: 'maintenance_logs', description: 'Tình trạng vận hành hiện tại.' },
      { id: 'last_check', name: 'Lần kiểm tra cuối', type: 'date', table: 'maintenance_logs', description: 'Ngày bảo trì gần nhất.' },
    ]
  }
];

// --- Components ---

export const ReportBuilder: React.FC<ReportBuilderProps> = ({ initialReport, onSaveSuccess }) => {
  const { user } = useAuth();
  const [selectedSourceId, setSelectedSourceId] = useState<string>(initialReport?.config?.sourceId || DATA_SOURCES[0].id);
  const [selectedFields, setSelectedFields] = useState<DataField[]>(initialReport?.config?.fields || []);
  const [previewData, setPreviewData] = useState<PreviewRow[]>([]);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hasRunPreview, setHasRunPreview] = useState(false);

  // US 13.09: Metadata & Versioning State
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isConflictDialogOpen, setIsConflictDialogOpen] = useState(false);
  const [isVersionDialogOpen, setIsVersionDialogOpen] = useState(false);
  const [metadata, setMetadata] = useState<ReportMetadata>({
    name: initialReport?.title || '',
    category: initialReport?.category || 'Kinh doanh',
    sharedScope: initialReport?.sharedScope || 'PRIVATE'
  });
  const [isSaving, setIsSaving] = useState(false);
  const [currentVersion, setCurrentVersion] = useState(initialReport?.version || '1.0');
  const [configHash, setConfigHash] = useState(initialReport?.configHash || '');

  const currentSource = useMemo(() => 
    DATA_SOURCES.find(s => s.id === selectedSourceId) || DATA_SOURCES[0]
  , [selectedSourceId]);

  // US 13.08: Xóa trắng khi Đổi Nguồn
  useEffect(() => {
    if (!initialReport || selectedSourceId !== initialReport.config?.sourceId) {
      setSelectedFields([]);
      setPreviewData([]);
      setPreviewError(null);
      setHasRunPreview(false);
    }
  }, [selectedSourceId, initialReport]);

  const availableFields = useMemo(() => {
    return currentSource.fields.filter(f => 
      !selectedFields.find(sf => sf.id === f.id) &&
      (f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
       f.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [currentSource, selectedFields, searchQuery]);

  // US 13.08: Rào chắn Chặn Tràn Cột (Max 30)
  const addField = (field: DataField) => {
    if (selectedFields.length >= 30) {
      toast.warning("Vượt quá giới hạn cấu trúc. Một báo cáo chỉ được phép chứa tối đa 30 trường dữ liệu để đảm bảo hiệu năng hiển thị.", {
        icon: <AlertTriangle className="text-amber-500" />,
        className: "bg-amber-50 border-amber-200"
      });
      return;
    }
    setSelectedFields([...selectedFields, field]);
  };

  const removeField = (fieldId: string) => {
    setSelectedFields(selectedFields.filter(f => f.id !== fieldId));
  };

  // US 13.08: Động cơ Xem trước Động
  const runPreview = async () => {
    if (selectedFields.length === 0) {
      toast.error("Vui lòng chọn ít nhất một trường dữ liệu để xem trước.");
      return;
    }

    setIsPreviewLoading(true);
    setPreviewError(null);
    setPreviewData([]);

    // US 13.08: Rào chắn Chống Nổ Dữ Liệu do Thiếu Liên Kết
    // Simulate schema check (e.g. mixing environment sensors with revenue logs)
    const tables = new Set(selectedFields.map(f => f.table));
    const hasIncompatibleTables = 
      (tables.has('iot_sensors') || tables.has('env_logs')) && 
      (tables.has('revenue_logs') || tables.has('maintenance_logs'));

    // US 13.08: Rào chắn Ngắt mạch Timeout (5s)
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('TIMEOUT')), 5000)
    );

    const fetchPromise = new Promise<PreviewRow[]>((resolve, reject) => {
      setTimeout(() => {
        if (hasIncompatibleTables) {
          reject(new Error('SCHEMA_MISMATCH'));
          return;
        }

        // US 13.08: Chặn Đứng Vượt Quyền Qua Preview
        // Simulate backend overriding KCN_ID from JWT
        console.log(`[Backend] Overwriting KCN_ID with user's actual zone: ${user?.zoneId || 'VSIP_1'}`);
        console.log(`[Backend] Injecting Tenant_ID: ${user?.tenantId || 'T_001'}`);

        // Simulate empty state
        if (Math.random() < 0.1) {
          resolve([]);
          return;
        }

        // Generate 50 rows of sample data
        const rows: PreviewRow[] = Array.from({ length: 50 }).map((_, i) => {
          const row: PreviewRow = {};
          selectedFields.forEach(f => {
            if (f.type === 'number') row[f.id] = Math.floor(Math.random() * 1000000);
            else if (f.type === 'date') row[f.id] = new Date().toISOString().split('T')[0];
            else if (f.type === 'boolean') row[f.id] = Math.random() > 0.5;
            else row[f.id] = `${f.name} Sample ${i + 1}`;
          });
          return row;
        });
        resolve(rows);
      }, 1500);
    });

    try {
      const result = await Promise.race([fetchPromise, timeoutPromise]) as PreviewRow[];
      setPreviewData(result);
      setHasRunPreview(true);
    } catch (error: any) {
      if (error.message === 'TIMEOUT') {
        setPreviewError('TIMEOUT');
        toast.error("Dữ liệu xem trước quá phức tạp. Vui lòng giảm bớt Trường dữ liệu hoặc thêm Bộ lọc mặc định.", {
          duration: 5000
        });
      } else if (error.message === 'SCHEMA_MISMATCH') {
        setPreviewError('SCHEMA_MISMATCH');
        toast.error("Lỗi cấu trúc: Các trường dữ liệu được chọn không có mối liên hệ.", {
          className: "bg-red-50 border-red-200 text-red-700",
          icon: <AlertCircle className="text-red-500" />
        });
      } else {
        toast.error("Đã xảy ra lỗi khi tải dữ liệu xem trước.");
      }
    } finally {
      setIsPreviewLoading(false);
    }
  };

  // US 13.09: Động cơ Lưu trữ Chuỗi cấu hình (JSON Serialization)
  const validateXSS = (data: any): boolean => {
    const jsonStr = JSON.stringify(data);
    const xssPattern = /<script|<iframe|javascript:|on\w+=/i;
    return !xssPattern.test(jsonStr);
  };

  const handleSaveClick = () => {
    // US 13.09: Ràng buộc Chạy thử Trước khi Lưu
    if (!hasRunPreview) {
      toast.error("Vui lòng nhấn 'Chạy thử báo cáo' để hệ thống xác thực cấu trúc truy vấn trước khi lưu.", {
        icon: <AlertTriangle className="text-amber-500" />
      });
      return;
    }

    if (initialReport) {
      setIsVersionDialogOpen(true);
    } else {
      setIsSaveDialogOpen(true);
    }
  };

  const executeSave = async (saveType: 'NEW' | 'UPDATE' | 'VERSION') => {
    setIsSaving(true);
    
    // Simulate Backend Processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    // US 13.09: Chặn Đứng Mã Độc trong Cấu hình
    if (!validateXSS({ ...metadata, fields: selectedFields })) {
      toast.error("Phát hiện mã độc XSS trong cấu hình. Yêu cầu bị từ chối và đã được ghi vào Security Alert Log.", {
        className: "bg-red-50 border-red-200 text-red-700",
        icon: <ShieldAlert className="text-red-500" />
      });
      setIsSaving(false);
      return;
    }

    // US 13.09: Bắt Lỗi Xung Đột Lưu Trữ (Conflict Detection)
    if (saveType === 'UPDATE' && Math.random() < 0.3) { // 30% chance of conflict
      setIsConflictDialogOpen(true);
      setIsSaving(false);
      return;
    }

    // US 13.09: Template Versioning Logic
    let nextVersion = currentVersion;
    if (saveType === 'VERSION') {
      const [major, minor] = currentVersion.split('.').map(Number);
      nextVersion = `${major}.${minor + 1}`;
    } else if (saveType === 'NEW') {
      nextVersion = '1.0';
    }

    const payload = {
      title: metadata.name,
      category: metadata.category,
      sharedScope: metadata.sharedScope,
      version: nextVersion,
      config: {
        sourceId: selectedSourceId,
        fields: selectedFields
      },
      updatedBy: user?.username,
      updatedAt: new Date().toISOString()
    };

    console.log(`[Audit Trail] User ${user?.username} saved report configuration:`, payload);
    
    toast.success(saveType === 'NEW' ? "Lưu cấu hình báo cáo thành công!" : `Đã cập nhật báo cáo lên phiên bản v${nextVersion}`, {
      icon: <CheckCircle2 className="text-emerald-500" />
    });

    setIsSaving(false);
    setIsSaveDialogOpen(false);
    setIsVersionDialogOpen(false);
    if (onSaveSuccess) onSaveSuccess();
  };

  const isMetadataValid = metadata.name.trim().length > 0 && metadata.category.trim().length > 0;

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Header - Simplified for Tab View */}
      <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center">
            <Settings2 size={16} />
          </div>
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight">Cấu hình báo cáo động</h2>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={runPreview}
            disabled={isPreviewLoading}
            className={cn(
              "flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
              isPreviewLoading 
                ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                : "bg-slate-900 text-white hover:bg-blue-600 shadow-lg shadow-slate-200"
            )}
          >
            {isPreviewLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            Chạy thử
          </button>
          <button 
            onClick={handleSaveClick}
            className="flex items-center gap-2 px-6 py-2 bg-white border border-slate-200 text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
          >
            <Save size={14} />
            Lưu
          </button>
        </div>
      </div>

      {/* US 13.09: Modals */}
      <AnimatePresence>
        {/* Save New Report Modal */}
        {isSaveDialogOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSaveDialogOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                    <Save size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Lưu mẫu báo cáo mới</h3>
                </div>
                <p className="text-sm text-slate-500 font-medium">Đóng gói cấu hình và chia sẻ với các cán bộ khác</p>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên báo cáo</label>
                  <input 
                    type="text" 
                    value={metadata.name}
                    onChange={(e) => setMetadata({ ...metadata, name: e.target.value })}
                    placeholder="Ví dụ: Báo cáo Doanh thu KCN Yên Phong Q1/2024"
                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-blue-500 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Danh mục</label>
                    <select 
                      value={metadata.category}
                      onChange={(e) => setMetadata({ ...metadata, category: e.target.value })}
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-blue-500 transition-all appearance-none"
                    >
                      <option value="Kinh doanh">Kinh doanh</option>
                      <option value="Môi trường">Môi trường</option>
                      <option value="Hạ tầng">Hạ tầng</option>
                      <option value="An ninh">An ninh</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quyền chia sẻ</label>
                    <select 
                      value={metadata.sharedScope}
                      onChange={(e) => setMetadata({ ...metadata, sharedScope: e.target.value as any })}
                      className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:border-blue-500 transition-all appearance-none"
                    >
                      <option value="PRIVATE">Cá nhân</option>
                      <option value="ZONE">Khu công nghiệp</option>
                      {/* US 13.09: Propagation RBAC Guard - Chặn hiển thị quyền vượt cấp */}
                      {user?.role === 'Super Admin' && <option value="SYSTEM">Toàn hệ thống</option>}
                    </select>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex gap-3">
                  <Info className="text-blue-500 shrink-0" size={18} />
                  <p className="text-[10px] text-blue-700 font-medium leading-relaxed">
                    Báo cáo sẽ được lưu thành phiên bản <b>v1.0</b>. Mọi thay đổi sau này sẽ được quản lý qua cơ chế Versioning.
                  </p>
                </div>
              </div>

              <div className="p-8 bg-slate-50 flex items-center justify-end gap-3">
                <button 
                  onClick={() => setIsSaveDialogOpen(false)}
                  className="px-6 py-3 text-sm font-black text-slate-500 uppercase tracking-widest hover:text-slate-700 transition-all"
                >
                  Hủy
                </button>
                <button 
                  onClick={() => executeSave('NEW')}
                  disabled={!isMetadataValid || isSaving}
                  className={cn(
                    "px-8 py-3 rounded-2xl text-sm font-black uppercase tracking-widest transition-all shadow-lg",
                    (!isMetadataValid || isSaving)
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                      : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-200"
                  )}
                >
                  {isSaving ? <Loader2 className="animate-spin" size={18} /> : "Xác nhận lưu"}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Versioning Choice Modal */}
        {isVersionDialogOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsVersionDialogOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <Settings2 size={20} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Cập nhật cấu hình</h3>
                </div>
                <p className="text-sm text-slate-500 font-medium">Hệ thống phát hiện bạn đang chỉnh sửa mẫu báo cáo hiện có.</p>
              </div>

              <div className="p-8 space-y-4">
                <button 
                  onClick={() => executeSave('VERSION')}
                  className="w-full p-6 bg-slate-50 border border-slate-200 rounded-3xl text-left hover:border-blue-500 hover:bg-blue-50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-black text-slate-900 uppercase tracking-tight">Lưu cập nhật (Tạo Version v1.1)</span>
                    <ChevronDown className="-rotate-90 text-slate-400 group-hover:text-blue-500" size={18} />
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Ghi đè bản hiện tại bằng phiên bản mới. Những người đang dùng báo cáo này sẽ thấy giao diện mới ở lần mở tiếp theo.
                  </p>
                </button>

                <button 
                  onClick={() => {
                    setIsVersionDialogOpen(false);
                    setIsSaveDialogOpen(true);
                  }}
                  className="w-full p-6 bg-slate-50 border border-slate-200 rounded-3xl text-left hover:border-indigo-500 hover:bg-indigo-50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-black text-slate-900 uppercase tracking-tight">Lưu thành bản sao mới</span>
                    <ChevronDown className="-rotate-90 text-slate-400 group-hover:text-indigo-500" size={18} />
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Giữ nguyên mẫu báo cáo cũ và tạo ra một bản sao mới hoàn toàn với tên gọi khác.
                  </p>
                </button>
              </div>

              <div className="p-8 bg-slate-50 flex justify-center">
                <button 
                  onClick={() => setIsVersionDialogOpen(false)}
                  className="text-xs font-black text-slate-400 uppercase tracking-widest hover:text-slate-600"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Conflict Error Modal */}
        {isConflictDialogOpen && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-red-900/20 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-[40px] shadow-2xl p-10 text-center"
            >
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldAlert size={40} />
              </div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">409 Conflict: Xung đột lưu trữ</h3>
              <p className="text-sm text-slate-500 leading-relaxed mb-8">
                Cấu hình này vừa được cập nhật bởi một người dùng khác (v1.1). Để tránh ghi đè mù, vui lòng làm mới trang để nhận bản cập nhật mới nhất.
              </p>
              <button 
                onClick={() => window.location.reload()}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-red-600 transition-all"
              >
                Làm mới trang ngay
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar: Field Selection */}
        <div className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0">
          <div className="p-6 border-b border-slate-100">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Nguồn dữ liệu</label>
            <div className="relative">
              <select 
                value={selectedSourceId}
                onChange={(e) => setSelectedSourceId(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 appearance-none transition-all"
              >
                {DATA_SOURCES.map(source => (
                  <option key={source.id} value={source.id}>{source.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
            </div>
            <p className="mt-2 text-[10px] text-slate-400 leading-relaxed italic">
              {currentSource.description}
            </p>
          </div>

          <div className="p-6 flex-1 overflow-y-auto">
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm trường dữ liệu..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-blue-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Trường khả dụng</h3>
              {availableFields.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-xs text-slate-400 italic">Không tìm thấy trường nào</p>
                </div>
              ) : (
                availableFields.map(field => (
                  <motion.div
                    key={field.id}
                    layoutId={field.id}
                    className="p-3 bg-white border border-slate-100 rounded-2xl hover:border-blue-200 hover:bg-blue-50/30 cursor-pointer group transition-all"
                    onClick={() => addField(field)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-slate-700 group-hover:text-blue-600">{field.name}</span>
                      <Plus size={14} className="text-slate-300 group-hover:text-blue-500" />
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-1">{field.description}</p>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Main Content: Configuration & Preview */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Configuration Area */}
          <div className="p-8 bg-slate-50 border-b border-slate-200 shrink-0">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight">Cấu trúc báo cáo</h2>
                <p className="text-xs text-slate-400 font-medium">Kéo thả hoặc chọn các trường để thiết lập cột hiển thị</p>
              </div>
              <div className={cn(
                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                selectedFields.length >= 25 ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
              )}>
                {selectedFields.length} / 30 Trường
              </div>
            </div>

            <div className="flex flex-wrap gap-3 min-h-[120px] p-6 bg-white border-2 border-dashed border-slate-200 rounded-[32px] items-start content-start">
              {selectedFields.length === 0 ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 py-4">
                  <Layout size={32} className="mb-2 opacity-50" />
                  <p className="text-xs font-bold">Chưa có trường nào được chọn</p>
                </div>
              ) : (
                <AnimatePresence mode="popLayout">
                  {selectedFields.map((field, index) => (
                    <motion.div
                      key={field.id}
                      layout
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="flex items-center gap-2 pl-2 pr-1 py-1 bg-slate-900 text-white rounded-xl shadow-lg shadow-slate-200 group"
                    >
                      <GripVertical size={14} className="text-slate-500 cursor-grab active:cursor-grabbing" />
                      <span className="text-[10px] font-black uppercase tracking-wider">{field.name}</span>
                      <button 
                        onClick={() => removeField(field.id)}
                        className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Preview Area */}
          <div className="flex-1 flex flex-col bg-white overflow-hidden">
            <div className="px-8 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Table size={18} className="text-slate-400" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">Xem trước báo cáo</h3>
              </div>
              {previewData.length > 0 && (
                <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-bold italic">
                  <Info size={12} />
                  Đang hiển thị 50 dòng dữ liệu mẫu
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-8">
              {isPreviewLoading ? (
                /* US 13.08: Chỉ báo Tiến trình (Skeleton) */
                <div className="space-y-4">
                  <div className="flex gap-4 mb-8">
                    {selectedFields.map((_, i) => (
                      <div key={i} className="h-10 w-32 bg-slate-100 rounded-xl animate-pulse shrink-0" />
                    ))}
                  </div>
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="flex gap-4">
                      {selectedFields.map((_, j) => (
                        <div key={j} className="h-8 w-32 bg-slate-50 rounded-lg animate-pulse shrink-0" />
                      ))}
                    </div>
                  ))}
                </div>
              ) : previewError ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-12">
                  <div className={cn(
                    "w-20 h-20 rounded-full flex items-center justify-center mb-6",
                    previewError === 'TIMEOUT' ? "bg-amber-50 text-amber-500" : "bg-red-50 text-red-500"
                  )}>
                    {previewError === 'TIMEOUT' ? <Loader2 size={40} className="animate-spin" /> : <AlertCircle size={40} />}
                  </div>
                  <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">
                    {previewError === 'TIMEOUT' ? 'Yêu cầu quá hạn' : 'Lỗi cấu trúc dữ liệu'}
                  </h4>
                  <p className="text-sm text-slate-500 max-w-md mb-8">
                    {previewError === 'TIMEOUT' 
                      ? 'Hệ thống mất quá nhiều thời gian để xử lý cấu trúc này. Vui lòng giảm bớt số lượng trường hoặc thêm các điều kiện lọc để tối ưu hóa.'
                      : 'Các trường dữ liệu bạn chọn thuộc các bảng không có mối quan hệ trực tiếp (Foreign Key). Vui lòng kiểm tra lại thiết kế báo cáo.'}
                  </p>
                  <button 
                    onClick={runPreview}
                    className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black hover:scale-105 transition-all"
                  >
                    Thử lại
                  </button>
                </div>
              ) : previewData.length === 0 ? (
                /* US 13.08: Trạng thái Xem trước Rỗng */
                <div className="h-full flex flex-col items-center justify-center text-center p-12">
                  {selectedFields.length === 0 ? (
                    <>
                      <div className="w-20 h-20 bg-slate-50 text-slate-200 rounded-full flex items-center justify-center mb-6">
                        <Database size={40} />
                      </div>
                      <h4 className="text-lg font-black text-slate-300 uppercase tracking-tight">Chưa có dữ liệu xem trước</h4>
                      <p className="text-sm text-slate-400 mt-2">Thiết lập cấu trúc báo cáo và nhấn "Chạy thử" để xem kết quả</p>
                    </>
                  ) : (
                    <>
                      <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle2 size={40} />
                      </div>
                      <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">Cấu trúc hợp lệ</h4>
                      <p className="text-sm text-slate-500 mt-2">Không có dữ liệu mẫu nào khớp với bộ lọc hiện tại.</p>
                    </>
                  )}
                </div>
              ) : (
                /* US 13.08: Động cơ Dịch & Trực quan hóa Bảng Động */
                <div className="inline-block min-w-full align-middle">
                  <table className="min-w-full border-separate border-spacing-0">
                    <thead>
                      <tr>
                        {selectedFields.map((field, i) => (
                          <th 
                            key={field.id}
                            className={cn(
                              "sticky top-0 z-10 px-6 py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest text-left",
                              i === 0 ? "rounded-tl-2xl" : "",
                              i === selectedFields.length - 1 ? "rounded-tr-2xl" : ""
                            )}
                          >
                            {field.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {previewData.map((row, rowIndex) => (
                        <tr key={rowIndex} className="hover:bg-slate-50 transition-colors">
                          {selectedFields.map((field, colIndex) => (
                            <td 
                              key={field.id}
                              className={cn(
                                "px-6 py-4 text-xs font-medium text-slate-600 border-b border-slate-100",
                                rowIndex === previewData.length - 1 && colIndex === 0 ? "rounded-bl-2xl" : "",
                                rowIndex === previewData.length - 1 && colIndex === selectedFields.length - 1 ? "rounded-br-2xl" : ""
                              )}
                            >
                              {field.type === 'number' ? row[field.id].toLocaleString() : String(row[field.id])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
