import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  MapPin, 
  Settings2, 
  FileText, 
  Link as LinkIcon,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Plus,
  Edit,
  Activity
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { InfrastructureAsset, AssetGroup, AssetStatus } from './AssetInventory';
import { toast } from 'sonner';

interface AssetFormProps {
  asset?: InfrastructureAsset | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (asset: Partial<InfrastructureAsset>) => void;
}

const MOCK_EXISTING_CODES = ['TBA-001', 'CN-042', 'DEN-125', 'PCCC-05', 'VT-022', 'XLNT-01'];

export const AssetForm: React.FC<AssetFormProps> = ({ asset, isOpen, onClose, onSave }) => {
  const isEdit = !!asset?.id;
  
  const [formData, setFormData] = useState<Partial<InfrastructureAsset>>({
    code: '',
    name: '',
    description: '',
    group: 'Điện',
    zone: 'KCN Yên Phong',
    designCapacity: 0,
    unit: '',
    location: { lat: 21.195, lng: 105.985 },
    status: 'Tốt'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isCheckingCode, setIsCheckingCode] = useState(false);

  useEffect(() => {
    if (asset && asset.id) {
      setFormData(asset);
    } else {
      setFormData({
        code: `AST-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        name: '',
        description: '',
        group: 'Điện',
        zone: 'KCN Yên Phong',
        designCapacity: 0,
        unit: '',
        location: { lat: 21.195, lng: 105.985 },
        status: 'Tốt'
      });
    }
    setErrors({});
  }, [asset, isOpen]);

  const validateCode = (code: string) => {
    if (!code) return "Mã tài sản là bắt buộc";
    if (!isEdit && MOCK_EXISTING_CODES.includes(code)) {
      return "Mã tài sản đã tồn tại. Vui lòng sử dụng mã khác hoặc để hệ thống tự sinh.";
    }
    return "";
  };

  const handleBlurCode = () => {
    if (!formData.code) return;
    setIsCheckingCode(true);
    setTimeout(() => {
      const error = validateCode(formData.code!);
      setErrors(prev => ({ ...prev, code: error }));
      setIsCheckingCode(false);
    }, 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Final validation
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = "Tên tài sản là bắt buộc";
    if (!formData.code) newErrors.code = "Mã tài sản là bắt buộc";
    if (formData.designCapacity === undefined || formData.designCapacity <= 0) newErrors.designCapacity = "Công suất thiết kế phải lớn hơn 0";
    if (!formData.unit) newErrors.unit = "Đơn vị đo là bắt buộc";
    
    const codeError = validateCode(formData.code!);
    if (codeError) newErrors.code = codeError;

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Vui lòng kiểm tra lại thông tin nhập liệu");
      return;
    }

    onSave(formData);
    toast.success(`${isEdit ? 'Cập nhật' : 'Thêm mới'} tài sản thành công!`);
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
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[1100]"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-[550px] bg-white shadow-2xl z-[1101] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                  {isEdit ? <Edit size={24} /> : <Plus size={24} />}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">
                    {isEdit ? 'Cập nhật Tài sản' : 'Thêm Tài sản mới'}
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5">
                    Hồ sơ Master Data Hạ tầng
                  </p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-900 hover:bg-white rounded-xl transition-all"
              >
                <X size={24} />
              </button>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              {/* Section 1: Basic Info */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Settings2 size={16} className="text-blue-600" />
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Thông tin định danh</h4>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Thuộc KCN/CCN <span className="text-red-500">*</span></label>
                    <select 
                      value={formData.zone}
                      onChange={(e) => setFormData({ ...formData, zone: e.target.value })}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    >
                      <option>KCN Yên Phong</option>
                      <option>KCN Quế Võ</option>
                      <option>KCN Tiên Sơn</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Mã tài sản <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <input 
                          type="text"
                          value={formData.code}
                          onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                          onBlur={handleBlurCode}
                          placeholder="Ví dụ: TBA-001"
                          className={`w-full px-4 py-3 bg-white border ${errors.code ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'} rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                        />
                        {isCheckingCode && (
                          <div className="absolute right-4 top-1/2 -translate-y-1/2">
                            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                          </div>
                        )}
                        {!isCheckingCode && formData.code && !errors.code && (
                          <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500" size={18} />
                        )}
                      </div>
                      {errors.code && (
                        <p className="text-[10px] text-red-500 font-bold flex items-center gap-1 mt-1">
                          <AlertCircle size={12} /> {errors.code}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Nhóm hạ tầng <span className="text-red-500">*</span></label>
                      <select 
                        value={formData.group}
                        onChange={(e) => setFormData({ ...formData, group: e.target.value as AssetGroup })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      >
                        <option>Điện</option>
                        <option>Nước</option>
                        <option>Giao thông</option>
                        <option>Môi trường</option>
                        <option>Viễn thông</option>
                        <option>PCCC</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Tên tài sản <span className="text-red-500">*</span></label>
                    <input 
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Ví dụ: Trạm biến áp T1"
                      className={`w-full px-4 py-3 bg-white border ${errors.name ? 'border-red-300' : 'border-slate-200'} rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                    />
                    {errors.name && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.name}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Mô tả ngắn</label>
                    <textarea 
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Mô tả vị trí hoặc chức năng của tài sản..."
                      rows={3}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Technical Specs */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <Activity size={16} className="text-blue-600" />
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Thông số & Công suất gốc</h4>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Công suất thiết kế <span className="text-red-500">*</span></label>
                    <input 
                      type="number"
                      value={formData.designCapacity}
                      onChange={(e) => setFormData({ ...formData, designCapacity: Number(e.target.value) })}
                      className={`w-full px-4 py-3 bg-white border ${errors.designCapacity ? 'border-red-300' : 'border-slate-200'} rounded-xl text-sm font-black text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                    />
                    {errors.designCapacity && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.designCapacity}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Đơn vị đo <span className="text-red-500">*</span></label>
                    <input 
                      type="text"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      placeholder="Ví dụ: kVA, m3/h..."
                      className={`w-full px-4 py-3 bg-white border ${errors.unit ? 'border-red-300' : 'border-slate-200'} rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                    />
                    {errors.unit && <p className="text-[10px] text-red-500 font-bold mt-1">{errors.unit}</p>}
                  </div>
                </div>
              </div>

              {/* Section 3: GIS Positioning */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <MapPin size={16} className="text-blue-600" />
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Định vị GIS (GPS)</h4>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Vĩ độ (Latitude)</label>
                    <input 
                      type="number"
                      step="0.000001"
                      value={formData.location?.lat}
                      onChange={(e) => setFormData({ ...formData, location: { ...formData.location!, lat: Number(e.target.value) } })}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Kinh độ (Longitude)</label>
                    <input 
                      type="number"
                      step="0.000001"
                      value={formData.location?.lng}
                      onChange={(e) => setFormData({ ...formData, location: { ...formData.location!, lng: Number(e.target.value) } })}
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-mono font-bold text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Attachments */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                  <FileText size={16} className="text-blue-600" />
                  <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Hồ sơ & Bản vẽ kỹ thuật</h4>
                </div>

                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-between group cursor-pointer hover:bg-blue-100 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                      <LinkIcon size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-black text-blue-900 uppercase tracking-tight">Liên kết Epic 10 (DMS)</p>
                      <p className="text-[10px] text-blue-600 font-bold">Tải lên Bản vẽ hoàn công, HDSD...</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-blue-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </form>

            {/* Footer Actions */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
              <button 
                type="button"
                onClick={onClose}
                className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-50 transition-all"
              >
                HỦY BỎ
              </button>
              <button 
                onClick={handleSubmit}
                className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-xl text-xs font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
              >
                <Save size={18} /> LƯU HỒ SƠ
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
