import React, { useState, useEffect } from 'react';
import { 
  X, 
  Save, 
  Search, 
  Scan, 
  Building2, 
  FileText, 
  Briefcase, 
  Users, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Globe,
  ShieldCheck,
  Edit2,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Enterprise, IndustrialZone } from '../types';
import { MOCK_ZONES, MOCK_ENTERPRISES } from '../data/mockData';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';
import { auditService } from '../services/auditService';

interface EnterpriseFormProps {
  enterprise?: Enterprise;
  onClose: () => void;
  onSave: (enterprise: Enterprise) => void;
}

export const EnterpriseForm: React.FC<EnterpriseFormProps> = ({ enterprise, onClose, onSave }) => {
  const { user } = useAuth();
  const isEditing = !!enterprise;
  
  const [formData, setFormData] = useState<Partial<Enterprise>>(
    enterprise || {
      name: '',
      legalRepresentative: '',
      taxCode: '',
      industrialZoneId: '',
      industrialZoneName: '',
      industry: '',
      status: 'active',
      capitalType: 'FDI',
      nationality: '',
      landArea: 0,
      activeProjectsCount: 0,
      activeLeaseContractsCount: 0,
      ercNumber: '',
      ercIssueDate: '',
      ercIssuer: '',
      registeredCapitalVND: 0,
      registeredCapitalUSD: 0,
      laborVN: 0,
      laborForeign: 0,
      headquarters: '',
      email: '',
      hotline: '',
      type: 'Công ty TNHH', // Default type
      position: 'Giám đốc'
    }
  );

  const [isFetching, setIsFetching] = useState(false);
  const [isLocked, setIsLocked] = useState(isEditing); // Lock fields if editing or after successful fetch
  const [showManualHint, setShowManualHint] = useState(false);

  const handleInputChange = (field: keyof Enterprise, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateMST = (mst: string) => {
    const mstRegex = /^(\d{10}|\d{13})$/;
    return mstRegex.test(mst);
  };

  const handleFetchData = async () => {
    if (!formData.taxCode) {
      toast.error('Vui lòng nhập Mã số thuế để truy xuất dữ liệu');
      return;
    }

    if (!validateMST(formData.taxCode)) {
      toast.error('Mã số thuế không đúng định dạng (10 hoặc 13 chữ số). Vui lòng kiểm tra lại.');
      return;
    }

    setIsFetching(true);
    setShowManualHint(false);

    // Simulate API call to National Business Registration Portal
    setTimeout(() => {
      // US 06.03: Handle timeouts or connection errors
      // Simulate a failure for specific MST or randomly
      const isFailure = formData.taxCode === '9999999999'; 
      
      if (isFailure) {
        toast.error('Kết nối với Cổng thông tin Quốc gia bị gián đoạn hoặc phản hồi chậm. Vui lòng thử lại sau hoặc nhập liệu thủ công.');
        setShowManualHint(true);
        setIsLocked(false);
        setIsFetching(false);
        return;
      }

      // Mock success for a specific MST or just simulate success
      if (formData.taxCode === '0101010101') {
        const fetchedData = {
          name: 'CÔNG TY TNHH CÔNG NGHỆ AIS VIỆT NAM',
          type: 'Công ty TNHH',
          ercNumber: 'ERC-2024-999',
          ercIssueDate: '2024-01-15',
          ercIssuer: 'Sở Kế hoạch và Đầu tư TP. Hà Nội',
          headquarters: 'Số 1, Đường Đại Cồ Việt, Quận Hai Bà Trưng, Hà Nội',
          legalRepresentative: 'Nguyễn Văn A'
        };
        setFormData(prev => ({ ...prev, ...fetchedData }));
        setIsLocked(true);
        toast.success('Truy xuất dữ liệu thành công từ Cổng thông tin Quốc gia');
      } else {
        toast.error('Không tìm thấy dữ liệu cho Mã số thuế này. Vui lòng nhập thủ công');
        setIsLocked(false);
        setShowManualHint(true);
      }
      setIsFetching(false);
    }, 1500);
  };

  const validateForm = () => {
    if (!formData.taxCode || !formData.name) {
      toast.error('Vui lòng điền đầy đủ các trường bắt buộc (MST, Tên doanh nghiệp)');
      return false;
    }

    if (!validateMST(formData.taxCode)) {
      toast.error('Mã số thuế không đúng định dạng (10 hoặc 13 chữ số).');
      return false;
    }

    // Check for duplicate MST (only when adding new)
    if (!isEditing) {
      const isDuplicate = MOCK_ENTERPRISES.some(e => e.taxCode === formData.taxCode);
      if (isDuplicate) {
        toast.error('Mã số thuế này đã tồn tại trong hệ thống. Vui lòng kiểm tra lại.');
        return false;
      }
    }

    // Check status change constraint
    if (isEditing && (formData.status === 'suspended' || formData.status === 'locked')) {
      // In a real app, we'd check for "Giải thể/Phá sản" specifically, 
      // but let's use 'locked' as a proxy for that for this demo.
      if (enterprise!.activeProjectsCount > 0 || enterprise!.activeLeaseContractsCount > 0) {
        toast.error('Không thể chuyển trạng thái Giải thể/Phá sản do doanh nghiệp đang có Dự án/Hợp đồng còn hiệu lực. Vui lòng thanh lý toàn bộ thực thể phụ thuộc trước khi thao tác');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;

    const finalData: Enterprise = {
      ...formData as Enterprise,
      id: formData.id || `ent-${Date.now()}`,
      industrialZoneName: MOCK_ZONES.find(z => z.id === formData.industrialZoneId)?.ten_kcn || formData.industrialZoneName || '',
      updatedAt: new Date().toISOString(),
      createdAt: formData.createdAt || new Date().toISOString()
    };

    // Audit Log
    const details: any[] = [];
    if (isEditing && enterprise) {
      if (enterprise.name !== finalData.name) details.push({ field: 'Tên DN', oldValue: enterprise.name, newValue: finalData.name });
      if (enterprise.status !== finalData.status) details.push({ field: 'Trạng thái', oldValue: enterprise.status, newValue: finalData.status });
      if (enterprise.industrialZoneId !== finalData.industrialZoneId) details.push({ field: 'Khu công nghiệp', oldValue: enterprise.industrialZoneName, newValue: finalData.industrialZoneName });
    }

    auditService.addLog({
      userId: user?.id || 'unknown',
      userName: user?.fullName || 'Anonymous',
      userEmail: user?.email,
      action: isEditing ? 'Cập nhật' : 'Thêm mới',
      module: 'Quản lý Doanh nghiệp',
      summary: `${isEditing ? 'Cập nhật' : 'Thêm mới'} Doanh nghiệp: ${finalData.name}`,
      status: 'success',
      recordId: finalData.id,
      details: details.length > 0 ? details : undefined
    });

    onSave(finalData);
    toast.success(isEditing ? 'Cập nhật hồ sơ thành công' : 'Thêm mới hồ sơ thành công');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl my-auto overflow-hidden flex flex-col max-h-[95vh]"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
              {isEditing ? <Edit2 size={24} /> : <Plus size={24} />}
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                {isEditing ? 'Cập nhật hồ sơ Doanh nghiệp' : 'Khai báo hồ sơ Doanh nghiệp mới'}
              </h2>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                {isEditing ? `MST: ${enterprise.taxCode}` : 'Hỗ trợ truy xuất dữ liệu tự động & OCR'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          {/* Nhóm 1: Pháp lý & Định danh */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <ShieldCheck size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Nhóm 1: Pháp lý & Định danh</h3>
            </div>

            {showManualHint && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3"
              >
                <AlertCircle className="text-amber-600 shrink-0" size={20} />
                <div>
                  <p className="text-xs font-bold text-amber-900 uppercase tracking-tight">Chế độ nhập liệu thủ công</p>
                  <p className="text-xs text-amber-700 mt-1">Hệ thống đã mở khóa các trường thông tin. Vui lòng tự điền dữ liệu theo Giấy đăng ký doanh nghiệp.</p>
                </div>
              </motion.div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 col-span-2 md:col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  Mã số thuế <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <FileText size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text"
                      value={formData.taxCode}
                      onChange={(e) => handleInputChange('taxCode', e.target.value)}
                      disabled={isEditing}
                      placeholder="Nhập 10 hoặc 13 số"
                      className={`w-full pl-12 pr-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-60 ${
                        formData.taxCode && !validateMST(formData.taxCode) ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200'
                      }`}
                    />
                    {formData.taxCode && !validateMST(formData.taxCode) && (
                      <p className="absolute -bottom-5 left-0 text-[9px] text-red-500 font-bold uppercase tracking-tighter">
                        Định dạng MST không hợp lệ (10 hoặc 13 số)
                      </p>
                    )}
                  </div>
                  {!isEditing && (
                    <>
                      <button 
                        onClick={handleFetchData}
                        disabled={isFetching}
                        className="flex items-center gap-2 px-4 py-3 bg-blue-50 text-blue-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-blue-100 transition-all border border-blue-100 whitespace-nowrap"
                      >
                        {isFetching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                        Truy xuất
                      </button>
                      <button 
                        className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-all border border-slate-200"
                        title="Scan/Upload Giấy ĐKDN (OCR)"
                      >
                        <Scan size={20} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="space-y-2 col-span-2 md:col-span-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên Doanh nghiệp <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Building2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    readOnly={isLocked && !isEditing}
                    placeholder="Tên đầy đủ theo giấy phép"
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all read-only:bg-slate-100/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số Giấy ĐKDN (ERC)</label>
                <input 
                  type="text"
                  value={formData.ercNumber}
                  onChange={(e) => handleInputChange('ercNumber', e.target.value)}
                  readOnly={isLocked && !isEditing}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all read-only:bg-slate-100/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày cấp</label>
                  <input 
                    type="date"
                    value={formData.ercIssueDate}
                    onChange={(e) => handleInputChange('ercIssueDate', e.target.value)}
                    readOnly={isLocked && !isEditing}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all read-only:bg-slate-100/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nơi cấp</label>
                  <input 
                    type="text"
                    value={formData.ercIssuer}
                    onChange={(e) => handleInputChange('ercIssuer', e.target.value)}
                    readOnly={isLocked && !isEditing}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all read-only:bg-slate-100/50"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Nhóm 2: Phân loại & Quy mô */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Briefcase size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Nhóm 2: Phân loại & Quy mô</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại hình doanh nghiệp</label>
                <select 
                  value={formData.type}
                  onChange={(e) => handleInputChange('type', e.target.value)}
                  disabled={isLocked && !isEditing}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-60"
                >
                  <option value="Công ty TNHH">Công ty TNHH</option>
                  <option value="Công ty Cổ phần">Công ty Cổ phần</option>
                  <option value="TNHH 1TV">TNHH 1TV</option>
                  <option value="Doanh nghiệp Tư nhân">Doanh nghiệp Tư nhân</option>
                  <option value="Công ty Hợp danh">Công ty Hợp danh</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nguồn vốn</label>
                <select 
                  value={formData.capitalType}
                  onChange={(e) => handleInputChange('capitalType', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="FDI">FDI (Vốn nước ngoài)</option>
                  <option value="DDI">DDI (Vốn trong nước)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quốc tịch nhà đầu tư</label>
                <div className="relative">
                  <Globe size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text"
                    value={formData.nationality}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                    placeholder="VD: Hàn Quốc, Việt Nam..."
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vốn điều lệ (VND)</label>
                <input 
                  type="number"
                  value={formData.registeredCapitalVND}
                  onChange={(e) => handleInputChange('registeredCapitalVND', Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngành nghề kinh doanh chính</label>
                <input 
                  type="text"
                  value={formData.industry}
                  onChange={(e) => handleInputChange('industry', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng số lao động dự kiến</label>
                <div className="relative">
                  <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="number"
                    value={(formData.laborVN || 0) + (formData.laborForeign || 0)}
                    onChange={(e) => handleInputChange('laborVN', Number(e.target.value))}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Khu công nghiệp</label>
                <select 
                  value={formData.industrialZoneId}
                  onChange={(e) => handleInputChange('industrialZoneId', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="">-- Chọn KCN --</option>
                  {MOCK_ZONES.map(z => <option key={z.id} value={z.id}>{z.ten_kcn}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái hoạt động</label>
                <select 
                  value={formData.status}
                  onChange={(e) => handleInputChange('status', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                  <option value="active">Đang hoạt động</option>
                  <option value="implementing">Đang xây dựng</option>
                  <option value="suspended">Tạm ngừng kinh doanh</option>
                  <option value="locked">Giải thể/Phá sản</option>
                </select>
              </div>
            </div>
          </section>

          {/* Nhóm 3: Liên hệ & Đại diện */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <User size={18} className="text-blue-600" />
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Nhóm 3: Liên hệ & Đại diện</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên Người đại diện pháp luật</label>
                <div className="relative">
                  <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text"
                    value={formData.legalRepresentative}
                    onChange={(e) => handleInputChange('legalRepresentative', e.target.value)}
                    readOnly={isLocked && !isEditing}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all read-only:bg-slate-100/50"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chức vụ</label>
                <input 
                  type="text"
                  value={formData.position}
                  onChange={(e) => handleInputChange('position', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số điện thoại</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="tel"
                    value={formData.hotline}
                    onChange={(e) => handleInputChange('hotline', e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2 col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Địa chỉ trụ sở chính</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text"
                    value={formData.headquarters}
                    onChange={(e) => handleInputChange('headquarters', e.target.value)}
                    readOnly={isLocked && !isEditing}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none transition-all read-only:bg-slate-100/50"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2 text-amber-600">
            <AlertCircle size={16} />
            <span className="text-[10px] font-bold uppercase tracking-tight">Dữ liệu sẽ được ghi nhận vào Nhật ký kiểm toán</span>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-6 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
            >
              Hủy bỏ
            </button>
            <button 
              onClick={handleSubmit}
              className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
            >
              <Save size={18} />
              {isEditing ? 'Cập nhật hồ sơ' : 'Lưu hồ sơ'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
