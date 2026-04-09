import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Info, 
  Building2, 
  Maximize2, 
  FileText, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp,
  CheckCircle2,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { IndustrialZone, UserRole } from '../types';
import { MOCK_LAND_PLOTS } from '../data/mockData';
import { auditService } from '../services/auditService';
import { useAuth } from '../AuthContext';

interface IndustrialZoneFormProps {
  zone?: IndustrialZone | null;
  onSave: (zone: IndustrialZone) => void;
  onCancel: () => void;
}

interface FormErrors {
  ten_kcn?: string;
  tong_dien_tich_ha?: string;
  tong_von_dau_tu?: string;
  mst?: string;
  email?: string;
}

export const IndustrialZoneForm: React.FC<IndustrialZoneFormProps> = ({ 
  zone, 
  onSave, 
  onCancel 
}) => {
  const [formData, setFormData] = useState<Partial<IndustrialZone>>({
    ten_kcn: '',
    ma_kcn: 'Hệ thống tự động sinh mã',
    trang_thai: 'draft',
    huyen_thi_xa: '',
    tinh_thanh: 'Quảng Ninh',
    tong_dien_tich_ha: 0,
    dien_tich_trong_ha: 0,
    tong_von_dau_tu: 0,
    so_quyet_dinh: '',
    ngay_ban_hanh: '',
    thoi_han_du_an: '',
    chu_dau_tu: '',
    mst: '',
    email: '',
    phone: '',
    ...zone
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [activeSections, setActiveSections] = useState<string[]>(['general', 'scale', 'investor']);
  const [showWarning, setShowWarning] = useState(false);

  const toggleSection = (section: string) => {
    setActiveSections(prev => 
      prev.includes(section) ? prev.filter(s => s !== section) : [...prev, section]
    );
  };

  const validateField = (name: string, value: any) => {
    let error = '';
    if (name === 'ten_kcn' && !value) error = 'Tên KCN không được bỏ trống';
    if (name === 'tong_dien_tich_ha' && value <= 0) error = 'Diện tích phải là số dương';
    if (name === 'tong_von_dau_tu' && value <= 0) error = 'Vốn đầu tư phải là số dương';
    if (name === 'mst' && value && !/^\d{10}(\d{3})?$/.test(value)) error = 'MST phải đúng định dạng 10 hoặc 13 số';
    if (name === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Email không đúng định dạng';
    
    setErrors(prev => ({ ...prev, [name]: error }));
    return !error;
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    validateField(e.target.name, e.target.value);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'number' ? (parseFloat(value) || 0) : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const [showAreaWarning, setShowAreaWarning] = useState(false);
  const [minRequiredArea, setMinRequiredArea] = useState(0);

  const validateAreaConstraint = () => {
    if (!zone) return true;
    
    // Calculate total area of existing land plots in this zone
    const childPlots = MOCK_LAND_PLOTS.filter(p => p.zoneId === zone.id);
    const totalChildArea = childPlots.reduce((sum, p) => sum + p.area_ha, 0);
    
    if ((formData.tong_dien_tich_ha || 0) < totalChildArea) {
      setMinRequiredArea(totalChildArea);
      setShowAreaWarning(true);
      return false;
    }
    return true;
  };

  const handleSubmit = (status: 'draft' | 'active') => {
    // Validate all required fields
    const isTenValid = validateField('ten_kcn', formData.ten_kcn);
    const isAreaValid = validateField('tong_dien_tich_ha', formData.tong_dien_tich_ha);
    
    if (!isTenValid || !isAreaValid) return;

    // US 05.03: Area Constraint Violation
    if (!validateAreaConstraint()) return;

    // Check if area changed for published zone
    if (zone && zone.trang_thai !== 'draft' && formData.tong_dien_tich_ha !== zone.tong_dien_tich_ha) {
      setShowWarning(true);
      return;
    }

    save(status);
  };

  const { user } = useAuth();

  const save = (status: 'draft' | 'active') => {
    const finalZone: IndustrialZone = {
      id: zone?.id || Math.random().toString(36).substr(2, 9),
      ten_kcn: formData.ten_kcn!,
      ma_kcn: zone?.ma_kcn || `KCN_${formData.ten_kcn!.toUpperCase().replace(/\s+/g, '_')}`,
      trang_thai: status,
      huyen_thi_xa: formData.huyen_thi_xa || '',
      tinh_thanh: formData.tinh_thanh || 'Quảng Ninh',
      tong_dien_tich_ha: formData.tong_dien_tich_ha || 0,
      dien_tich_trong_ha: formData.dien_tich_trong_ha || 0,
      tong_von_dau_tu: formData.tong_von_dau_tu || 0,
      so_quyet_dinh: formData.so_quyet_dinh || '',
      ngay_ban_hanh: formData.ngay_ban_hanh || '',
      thoi_han_du_an: formData.thoi_han_du_an || '',
      chu_dau_tu: formData.chu_dau_tu || '',
      mst: formData.mst || '',
      email: formData.email || '',
      phone: formData.phone || '',
      last_updated: new Date().toISOString(),
      ds_nha_dau_tu: zone?.ds_nha_dau_tu || [],
      toa_do: zone?.toa_do || { lat: 21.0, lng: 107.2 }
    };

    // Audit Logging
    const details: any[] = [];
    if (zone) {
      if (zone.ten_kcn !== finalZone.ten_kcn) details.push({ field: 'Tên KCN', oldValue: zone.ten_kcn, newValue: finalZone.ten_kcn });
      if (zone.trang_thai !== finalZone.trang_thai) details.push({ field: 'Trạng thái', oldValue: zone.trang_thai, newValue: finalZone.trang_thai });
      if (zone.tong_dien_tich_ha !== finalZone.tong_dien_tich_ha) details.push({ field: 'Diện tích', oldValue: zone.tong_dien_tich_ha, newValue: finalZone.tong_dien_tich_ha });
    }

    auditService.addLog({
      userId: user?.id || 'unknown',
      userName: user?.fullName || 'Anonymous',
      userEmail: user?.email,
      action: zone ? 'Cập nhật' : 'Thêm mới',
      module: 'Quản lý KCN',
      summary: `${zone ? 'Cập nhật' : 'Thêm mới'} Khu công nghiệp: ${finalZone.ten_kcn}`,
      status: 'success',
      recordId: finalZone.id,
      details: details.length > 0 ? details : undefined
    });

    onSave(finalZone);
  };

  const isFormValid = !errors.ten_kcn && !errors.tong_dien_tich_ha && formData.ten_kcn && formData.tong_dien_tich_ha! > 0;

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              {zone ? 'Chỉnh sửa Hồ sơ KCN' : 'Thêm mới Khu công nghiệp'}
            </h2>
            <p className="text-xs text-slate-500">Vui lòng điền đầy đủ các thông tin bắt buộc (*)</p>
          </div>
          <button onClick={onCancel} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} className="text-slate-500" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Section 1: General Info */}
          <FormSection 
            id="general" 
            title="Nhóm 1 - Thông tin chung" 
            icon={<Info size={18} />} 
            isOpen={activeSections.includes('general')} 
            onToggle={() => toggleSection('general')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Tên Khu công nghiệp" required error={errors.ten_kcn}>
                <input 
                  type="text" 
                  name="ten_kcn"
                  value={formData.ten_kcn} 
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all ${errors.ten_kcn ? 'border-red-500' : 'border-slate-200'}`}
                  placeholder="Nhập tên KCN..."
                />
              </FormField>
              <FormField label="Mã Khu công nghiệp">
                <input 
                  type="text" 
                  value={formData.ma_kcn} 
                  disabled 
                  className="w-full px-4 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm text-slate-500 cursor-not-allowed"
                />
              </FormField>
              <FormField label="Trạng thái vòng đời">
                <select 
                  name="trang_thai"
                  value={formData.trang_thai} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="draft">Bản nháp</option>
                  <option value="active">Đang hoạt động</option>
                  <option value="implementing">Đang triển khai / GPMB</option>
                  <option value="suspended">Tạm ngưng</option>
                  <option value="locked">Bị khóa</option>
                </select>
              </FormField>
              <FormField label="Tỉnh / Thành phố">
                <select 
                  name="tinh_thanh"
                  value={formData.tinh_thanh} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="Hà Nội">Hà Nội</option>
                  <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                  <option value="Hải Phòng">Hải Phòng</option>
                  <option value="Đà Nẵng">Đà Nẵng</option>
                  <option value="Cần Thơ">Cần Thơ</option>
                  <option value="Quảng Ninh">Quảng Ninh</option>
                  <option value="Bắc Ninh">Bắc Ninh</option>
                  <option value="Bình Dương">Bình Dương</option>
                  <option value="Đồng Nai">Đồng Nai</option>
                  <option value="Long An">Long An</option>
                  <option value="Bắc Giang">Bắc Giang</option>
                  <option value="Hải Dương">Hải Dương</option>
                  <option value="Hưng Yên">Hưng Yên</option>
                  <option value="Thái Nguyên">Thái Nguyên</option>
                  <option value="Vĩnh Phúc">Vĩnh Phúc</option>
                </select>
              </FormField>
              <FormField label="Địa bàn (Huyện/Thị xã)">
                <input 
                  type="text" 
                  name="huyen_thi_xa"
                  value={formData.huyen_thi_xa} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ví dụ: TX. Quảng Yên"
                />
              </FormField>
            </div>
          </FormSection>

          {/* Section 2: Scale & Legal */}
          <FormSection 
            id="scale" 
            title="Nhóm 2 - Quy mô & Pháp lý" 
            icon={<Maximize2 size={18} />} 
            isOpen={activeSections.includes('scale')} 
            onToggle={() => toggleSection('scale')}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField label="Tổng diện tích (ha)" required error={errors.tong_dien_tich_ha}>
                <input 
                  type="number" 
                  name="tong_dien_tich_ha"
                  value={formData.tong_dien_tich_ha} 
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all ${errors.tong_dien_tich_ha ? 'border-red-500' : 'border-slate-200'}`}
                />
              </FormField>
              <FormField label="Tổng vốn đầu tư (tỷ VNĐ)" error={errors.tong_von_dau_tu}>
                <input 
                  type="number" 
                  name="tong_von_dau_tu"
                  value={formData.tong_von_dau_tu} 
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </FormField>
              <FormField label="Số Quyết định thành lập">
                <input 
                  type="text" 
                  name="so_quyet_dinh"
                  value={formData.so_quyet_dinh} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Số QĐ..."
                />
              </FormField>
              <FormField label="Ngày ban hành">
                <input 
                  type="date" 
                  name="ngay_ban_hanh"
                  value={formData.ngay_ban_hanh} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </FormField>
              <FormField label="Thời hạn dự án">
                <input 
                  type="text" 
                  name="thoi_han_du_an"
                  value={formData.thoi_han_du_an} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Ví dụ: 50 năm"
                />
              </FormField>
            </div>
          </FormSection>

          {/* Section 3: Investor */}
          <FormSection 
            id="investor" 
            title="Nhóm 3 - Chủ đầu tư" 
            icon={<Building2 size={18} />} 
            isOpen={activeSections.includes('investor')} 
            onToggle={() => toggleSection('investor')}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Tên Doanh nghiệp">
                <input 
                  type="text" 
                  name="chu_dau_tu"
                  value={formData.chu_dau_tu} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Nhập tên chủ đầu tư..."
                />
              </FormField>
              <FormField label="Mã số thuế" error={errors.mst}>
                <input 
                  type="text" 
                  name="mst"
                  value={formData.mst} 
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all ${errors.mst ? 'border-red-500' : 'border-slate-200'}`}
                  placeholder="10 hoặc 13 số"
                />
              </FormField>
              <FormField label="Email liên hệ" error={errors.email}>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email} 
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`w-full px-4 py-2 bg-slate-50 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all ${errors.email ? 'border-red-500' : 'border-slate-200'}`}
                  placeholder="example@domain.com"
                />
              </FormField>
              <FormField label="Số điện thoại">
                <input 
                  type="text" 
                  name="phone"
                  value={formData.phone} 
                  onChange={handleChange}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="SĐT liên hệ..."
                />
              </FormField>
            </div>
          </FormSection>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
          >
            Hủy bỏ
          </button>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => handleSubmit('draft')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
            >
              <FileText size={16} />
              Lưu nháp
            </button>
            <button 
              onClick={() => handleSubmit('active')}
              disabled={!isFormValid}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all shadow-lg ${
                isFormValid 
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
              }`}
            >
              <Send size={16} />
              Xuất bản
            </button>
          </div>
        </div>

        {/* Warning Modal */}
        <AnimatePresence>
          {showWarning && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl space-y-6"
              >
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-600">
                  <AlertCircle size={32} />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-black text-slate-900">Cảnh báo thay đổi diện tích</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Việc thay đổi <strong>Diện tích quy hoạch</strong> có thể làm sai lệch dữ liệu hiển thị trên Bản đồ GIS. Bạn có chắc chắn muốn lưu?
                  </p>
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowWarning(false)}
                    className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    onClick={() => {
                      setShowWarning(false);
                      save('active');
                    }}
                    className="flex-1 px-4 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20"
                  >
                    Xác nhận lưu
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
        {/* Area Warning Modal */}
        <AnimatePresence>
          {showAreaWarning && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4"
              >
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                  <AlertCircle size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Xung đột Tổng diện tích</h3>
                  <p className="text-sm text-slate-600 mt-2">
                    Tổng diện tích KCN không được nhỏ hơn tổng diện tích các Lô đất hiện có ({minRequiredArea.toFixed(2)} ha). Vui lòng kiểm tra lại số liệu.
                  </p>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setShowAreaWarning(false)}
                    className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-slate-800 transition-all"
                  >
                    Đã hiểu
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const FormSection = ({ id, title, icon, isOpen, onToggle, children }: { id: string, title: string, icon: React.ReactNode, isOpen: boolean, onToggle: () => void, children: React.ReactNode }) => (
  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
    <button 
      onClick={onToggle}
      className="w-full px-6 py-4 flex items-center justify-between bg-slate-50/50 hover:bg-slate-50 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="text-blue-600">{icon}</div>
        <span className="font-bold text-slate-900">{title}</span>
      </div>
      {isOpen ? <ChevronUp size={20} className="text-slate-400" /> : <ChevronDown size={20} className="text-slate-400" />}
    </button>
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="overflow-hidden"
        >
          <div className="p-6 border-t border-slate-100">
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const FormField = ({ label, required, error, children }: { label: string, required?: boolean, error?: string, children: React.ReactNode }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
      {label}
      {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && (
      <motion.p 
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="text-[10px] font-bold text-red-500 flex items-center gap-1"
      >
        <AlertCircle size={10} />
        {error}
      </motion.p>
    )}
  </div>
);
