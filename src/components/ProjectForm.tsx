import React, { useState, useRef } from 'react';
import { 
  X, 
  Save, 
  Plus,
  FileText, 
  Upload, 
  AlertCircle, 
  CheckCircle2, 
  Building2, 
  DollarSign, 
  Maximize2,
  Calendar,
  History,
  FileCheck,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { InvestmentProject, ProjectStatus, AuditLog } from '../types';
import { MOCK_ENTERPRISES, MOCK_ZONES, MOCK_LAND_PLOTS, MOCK_AUDIT_LOGS } from '../data/mockData';
import { useConfig } from '../ConfigContext';
import { toast } from 'sonner';
import { auditService } from '../services/auditService';
import { useAuth } from '../AuthContext';

interface ProjectFormProps {
  project?: InvestmentProject | null;
  mode: 'create' | 'license' | 'adjust';
  onSave: (project: InvestmentProject) => void;
  onCancel: () => void;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ 
  project, 
  mode, 
  onSave, 
  onCancel 
}) => {
  const { config } = useConfig();
  const [formData, setFormData] = useState<Partial<InvestmentProject>>({
    name: project?.name || '',
    investorId: project?.investorId || '',
    investorName: project?.investorName || '',
    totalInvestmentUSD: project?.totalInvestmentUSD || 0,
    landAreaHa: project?.landAreaHa || 0,
    status: mode === 'create' ? 'contact' : (project?.status || 'contact'),
    ircNumber: project?.ircNumber || '',
    ircIssueDate: project?.ircIssueDate || '',
    issuingAuthority: project?.issuingAuthority || 'Ban Quản lý KCN Quảng Ninh',
    objective: project?.objective || '',
    industrialZoneId: project?.industrialZoneId || '',
    landPlotIds: project?.landPlotIds || [],
    revisionReason: '',
    adjustmentDate: new Date().toISOString().split('T')[0],
    ircRevision: mode === 'adjust' ? (project?.ircRevision || 0) + 1 : (project?.ircRevision || 0),
    ...project
  });

  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    // US 06.06: Security Checks
    const allowedFormats = config.parameters?.allowedFileFormats || ['.pdf'];
    const maxSizeBytes = (config.parameters?.maxUploadSizeMB || 50) * 1024 * 1024;
    
    const fileExt = `.${selectedFile.name.split('.').pop()?.toLowerCase()}`;
    
    if (!allowedFormats.includes(fileExt)) {
      toast.error(`Tệp tin không hợp lệ. Chỉ chấp nhận định dạng: ${allowedFormats.join(', ')}`);
      return;
    }

    if (selectedFile.size > maxSizeBytes) {
      toast.error(`Tệp tin vượt quá dung lượng tối đa ${config.parameters?.maxUploadSizeMB}MB.`);
      return;
    }

    setFile(selectedFile);
    simulateUpload();
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          toast.success('Tải lên Giấy chứng nhận đầu tư thành công.');
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const validate = () => {
    if (!formData.name) {
      toast.error('Vui lòng nhập Tên Dự án.');
      return false;
    }
    if (!formData.investorId) {
      toast.error('Vui lòng chọn Chủ đầu tư.');
      return false;
    }

    if (mode === 'license' || (mode === 'adjust' && formData.status === 'irc_granted')) {
      if (!formData.ircNumber || !formData.ircIssueDate || !formData.objective || !formData.industrialZoneId) {
        toast.error('Vui lòng nhập đầy đủ thông tin IRC (Số, Ngày cấp, Mục tiêu, Vị trí).');
        return false;
      }
      if (!file && !project?.ircNumber) {
        toast.error('Bắt buộc upload tệp tin Giấy chứng nhận đầu tư bản gốc (.PDF).');
        return false;
      }
    }

    if (mode === 'adjust') {
      if (!formData.revisionReason) {
        toast.error('Vui lòng nhập Lý do điều chỉnh.');
        return false;
      }

      // US 06.06: Time Paradox Check
      if (formData.adjustmentDate && project?.ircIssueDate) {
        if (new Date(formData.adjustmentDate) < new Date(project.ircIssueDate)) {
          toast.error('Ngày điều chỉnh không hợp lý (không được diễn ra trước Ngày cấp phép lần đầu).');
          return false;
        }
      }

      // US 06.06: Integrity Check (Capital)
      if (formData.totalInvestmentUSD !== undefined && project?.implementedCapitalUSD !== undefined) {
        if (formData.totalInvestmentUSD < project.implementedCapitalUSD) {
          toast.error('Vốn đăng ký điều chỉnh không hợp lệ do thấp hơn số vốn nhà đầu tư đã thực giải ngân.');
          return false;
        }
      }
    }

    return true;
  };

  const { user } = useAuth();

  const handleSave = () => {
    if (!validate()) return;

    const finalProject = {
      ...project,
      ...formData,
      id: project?.id || `p-${Date.now()}`,
      createdAt: project?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as InvestmentProject;

    const details: any[] = [];
    if (project) {
      if (project.name !== finalProject.name) details.push({ field: 'Tên dự án', oldValue: project.name, newValue: finalProject.name });
      if (project.status !== finalProject.status) details.push({ field: 'Trạng thái', oldValue: project.status, newValue: finalProject.status });
      if (project.totalInvestmentUSD !== finalProject.totalInvestmentUSD) details.push({ field: 'Tổng vốn đầu tư (USD)', oldValue: project.totalInvestmentUSD, newValue: finalProject.totalInvestmentUSD });
    }

    auditService.addLog({
      userId: user?.id || 'unknown',
      userName: user?.fullName || 'Anonymous',
      userEmail: user?.email,
      action: mode === 'create' ? 'Khởi tạo Dự án' : mode === 'license' ? 'Cấp phép IRC' : 'Điều chỉnh dự án',
      module: 'Quản lý Dự án',
      summary: `${mode === 'create' ? 'Khởi tạo' : mode === 'license' ? 'Cấp phép' : 'Điều chỉnh'} dự án: ${finalProject.name}`,
      status: 'success',
      recordId: finalProject.id,
      details: details.length > 0 ? details : undefined
    });

    // US 06.06: GIS Trigger
    if (mode === 'adjust') {
      const areaChanged = formData.landAreaHa !== project?.landAreaHa;
      const plotsChanged = JSON.stringify(formData.landPlotIds) !== JSON.stringify(project?.landPlotIds);
      
      if (areaChanged || plotsChanged) {
        toast.info('Hệ thống đã gửi thông báo đến Admin GIS để cập nhật ranh giới không gian.');
      }
    }

    onSave(finalProject);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-8 py-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/20">
              {mode === 'create' ? <Plus size={24} /> : mode === 'license' ? <FileCheck size={24} /> : <History size={24} />}
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                {mode === 'create' ? 'Khởi tạo Dự án mới' : mode === 'license' ? 'Cấp Giấy chứng nhận đầu tư (IRC)' : 'Điều chỉnh Giấy chứng nhận đầu tư'}
              </h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                {mode === 'adjust' ? `Phiên bản điều chỉnh lần ${formData.ircRevision}` : 'Hệ thống quản lý vòng đời dự án'}
              </p>
            </div>
          </div>
          <button 
            onClick={onCancel}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Basic Info */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Building2 size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Thông tin cơ bản</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 col-span-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Tên Dự án <span className="text-red-500">*</span></label>
                <input 
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                  placeholder="Nhập tên dự án đầy đủ..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Chủ đầu tư <span className="text-red-500">*</span></label>
                <select 
                  value={formData.investorId}
                  onChange={(e) => {
                    const ent = MOCK_ENTERPRISES.find(ent => ent.id === e.target.value);
                    setFormData({...formData, investorId: e.target.value, investorName: ent?.name || ''});
                  }}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700"
                >
                  <option value="">-- Chọn Chủ đầu tư --</option>
                  {MOCK_ENTERPRISES.map(ent => (
                    <option key={ent.id} value={ent.id}>{ent.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Trạng thái Pipeline</label>
                <div className="px-4 py-3 bg-slate-100 border border-slate-200 rounded-2xl font-bold text-slate-500 flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${formData.status === 'contact' ? 'bg-slate-400' : 'bg-blue-600'}`} />
                  {formData.status === 'contact' ? 'Bước 1: Tiếp xúc' : 'Bước 4: Cấp IRC'}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Tổng vốn dự kiến (Triệu USD)</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="number"
                    value={formData.totalInvestmentUSD}
                    onChange={(e) => setFormData({...formData, totalInvestmentUSD: parseFloat(e.target.value) || 0})}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Nhu cầu sử dụng đất (ha)</label>
                <div className="relative">
                  <Maximize2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="number"
                    value={formData.landAreaHa}
                    onChange={(e) => setFormData({...formData, landAreaHa: parseFloat(e.target.value) || 0})}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* IRC Info - Hidden in Create mode unless status is IRC */}
          {(mode === 'license' || mode === 'adjust' || formData.status === 'irc_granted') && (
            <motion.section 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-6"
            >
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <FileText size={18} className="text-blue-600" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Thông tin Giấy chứng nhận đầu tư (IRC)</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Số Giấy chứng nhận <span className="text-red-500">*</span></label>
                  <input 
                    type="text"
                    value={formData.ircNumber}
                    onChange={(e) => setFormData({...formData, ircNumber: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                    placeholder="Ví dụ: 1234567890/GCNĐKĐT"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Ngày cấp lần đầu <span className="text-red-500">*</span></label>
                  <input 
                    type="date"
                    value={formData.ircIssueDate}
                    onChange={(e) => setFormData({...formData, ircIssueDate: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                  />
                </div>

                <div className="space-y-2 col-span-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Mục tiêu hoạt động <span className="text-red-500">*</span></label>
                  <textarea 
                    value={formData.objective}
                    onChange={(e) => setFormData({...formData, objective: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                    placeholder="Mô tả mục tiêu dự án..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Khu công nghiệp <span className="text-red-500">*</span></label>
                  <select 
                    value={formData.industrialZoneId}
                    onChange={(e) => setFormData({...formData, industrialZoneId: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold text-slate-700"
                  >
                    <option value="">-- Chọn KCN --</option>
                    {MOCK_ZONES.map(zone => (
                      <option key={zone.id} value={zone.id}>{zone.ten_kcn}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Lô đất liên kết</label>
                  <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-2xl min-h-[50px]">
                    {MOCK_LAND_PLOTS.filter(p => p.zoneId === formData.industrialZoneId).map(plot => (
                      <button
                        key={plot.id}
                        onClick={() => {
                          const current = formData.landPlotIds || [];
                          if (current.includes(plot.id)) {
                            setFormData({...formData, landPlotIds: current.filter(id => id !== plot.id)});
                          } else {
                            setFormData({...formData, landPlotIds: [...current, plot.id]});
                          }
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                          formData.landPlotIds?.includes(plot.id)
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-slate-500 border border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {plot.code}
                      </button>
                    ))}
                    {MOCK_LAND_PLOTS.filter(p => p.zoneId === formData.industrialZoneId).length === 0 && (
                      <span className="text-xs text-slate-400 italic">Vui lòng chọn KCN trước</span>
                    )}
                  </div>
                </div>
              </div>

              {/* File Upload */}
              <div className="space-y-4">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Tệp tin IRC bản gốc (PDF) <span className="text-red-500">*</span></label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer ${
                    file ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <input 
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf"
                  />
                  {file ? (
                    <>
                      <div className="p-4 bg-emerald-100 text-emerald-600 rounded-2xl">
                        <CheckCircle2 size={32} />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-emerald-900">{file.name}</p>
                        <p className="text-xs text-emerald-600">{(file.size / 1024 / 1024).toFixed(2)} MB • Sẵn sàng</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="p-4 bg-slate-200 text-slate-500 rounded-2xl">
                        <Upload size={32} />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-slate-700">Click hoặc kéo thả file vào đây</p>
                        <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
                          Dung lượng tối đa {config.parameters?.maxUploadSizeMB}MB • {config.parameters?.allowedFileFormats.join(', ')}
                        </p>
                      </div>
                    </>
                  )}
                </div>
                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold text-blue-600 uppercase tracking-widest">
                      <span>Đang tải lên...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        className="h-full bg-blue-600"
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.section>
          )}

          {/* Adjustment Info */}
          {mode === 'adjust' && (
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 p-6 bg-amber-50 rounded-3xl border border-amber-100"
            >
              <div className="flex items-center gap-2 border-b border-amber-200 pb-2">
                <History size={18} className="text-amber-600" />
                <h3 className="text-sm font-black text-amber-900 uppercase tracking-widest">Nghiệp vụ Điều chỉnh</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-amber-700 uppercase tracking-widest ml-1">Ngày cấp điều chỉnh <span className="text-red-500">*</span></label>
                  <input 
                    type="date"
                    value={formData.adjustmentDate}
                    onChange={(e) => setFormData({...formData, adjustmentDate: e.target.value})}
                    className="w-full px-4 py-3 bg-white border border-amber-200 rounded-2xl focus:ring-2 focus:ring-amber-500 outline-none font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-amber-700 uppercase tracking-widest ml-1">Lần điều chỉnh</label>
                  <div className="px-4 py-3 bg-amber-100/50 border border-amber-200 rounded-2xl font-black text-amber-900">
                    Lần {formData.ircRevision}
                  </div>
                </div>

                <div className="space-y-2 col-span-2">
                  <label className="text-xs font-black text-amber-700 uppercase tracking-widest ml-1">Lý do điều chỉnh <span className="text-red-500">*</span></label>
                  <textarea 
                    value={formData.revisionReason}
                    onChange={(e) => setFormData({...formData, revisionReason: e.target.value})}
                    rows={2}
                    className="w-full px-4 py-3 bg-white border border-amber-200 rounded-2xl focus:ring-2 focus:ring-amber-500 outline-none font-medium"
                    placeholder="Ví dụ: Tăng vốn đầu tư từ 100M lên 150M USD..."
                  />
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-white/60 rounded-2xl border border-amber-200">
                <ShieldAlert className="text-amber-600 shrink-0" size={20} />
                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                  <span className="font-black uppercase tracking-tight">Lưu ý:</span> Khi lưu thành công, phiên bản hiện tại sẽ được lưu vào lịch sử (Read-only). Phiên bản mới này sẽ trở thành dữ liệu hiện hành của dự án.
                </p>
              </div>
            </motion.section>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-4">
          <button 
            onClick={onCancel}
            className="px-6 py-3 text-slate-500 font-bold hover:bg-slate-200 rounded-2xl transition-all"
          >
            Hủy bỏ
          </button>
          <button 
            onClick={handleSave}
            disabled={isUploading}
            className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-2xl font-black shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            <Save size={20} />
            {mode === 'create' ? 'Khởi tạo Dự án' : mode === 'license' ? 'Cấp phép IRC' : 'Lưu điều chỉnh'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
