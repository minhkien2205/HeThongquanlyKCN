import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Lock, 
  Unlock, 
  Save, 
  ArrowLeft, 
  Search, 
  Maximize2, 
  Minimize2, 
  ZoomIn, 
  ZoomOut, 
  RotateCw,
  RefreshCw,
  ShieldAlert,
  Database,
  Search as SearchIcon,
  Activity,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { OCRRecord, ExtractionField } from '../types';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';

interface AIOCRExtractionProps {
  record: OCRRecord;
  onBack: () => void;
  onSave: (updatedRecord: OCRRecord) => void;
}

export const AIOCRExtraction: React.FC<AIOCRExtractionProps> = ({ record, onBack, onSave }) => {
  const { user, logAudit } = useAuth();
  const [fields, setFields] = useState<ExtractionField[]>(record.extractionFields || []);
  const [isSaving, setIsSaving] = useState(false);
  const [isLockedByOther, setIsLockedByOther] = useState(false);
  const [lockOwner, setLockOwner] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  
  // Track which fields have been focused/interacted with
  const [interactedFields, setInteractedFields] = useState<Set<string>>(new Set());

  useEffect(() => {
    // US 11.03 (a): Data Scope Check
    if (user) {
      const userScope = user.dataScope;
      const recordKcnId = record.industrialZoneId;
      
      if (user.role === 'Super Admin') {
        setIsAuthorized(true);
      } else if (recordKcnId && userScope) {
        const scopes = Array.isArray(userScope) ? userScope : [userScope];
        if (scopes.includes(recordKcnId) || scopes.includes('ALL')) {
          setIsAuthorized(true);
        } else {
          setIsAuthorized(false);
          toast.error('Lỗi 403: Bạn không có quyền truy cập hồ sơ thuộc Khu công nghiệp này.');
        }
      } else {
        // For demo, if no scope defined, allow view but warn
        setIsAuthorized(true);
      }
    }

    // US 11.03 (b): Concurrent Edit Protection (Mock)
    if (record.isLocked && record.lockedBy !== user?.fullName) {
      setIsLockedByOther(true);
      setLockOwner(record.lockedBy || 'Chuyên viên khác');
      toast.warning(`Hồ sơ đang được rà soát bởi [${record.lockedBy}]. Bạn không thể chỉnh sửa lúc này.`);
    }
  }, [user, record]);

  const handleFieldChange = (id: string, value: string) => {
    if (isLockedByOther) return;
    setFields(prev => prev.map(f => f.id === id ? { ...f, verifiedValue: value, isReviewed: true } : f));
  };

  const handleFieldFocus = (id: string) => {
    setInteractedFields(prev => new Set(prev).add(id));
  };

  const validateAndSave = async () => {
    // US 11.03 (g): Block save if low-confidence fields haven't been reviewed
    const lowConfidenceFields = fields.filter(f => f.confidence < 90);
    const unreviewedLowConfidence = lowConfidenceFields.filter(f => !interactedFields.has(f.id));

    if (unreviewedLowConfidence.length > 0) {
      toast.error("Vui lòng rà soát thủ công các trường dữ liệu có độ tin cậy thấp trước khi lưu.", {
        description: `Còn ${unreviewedLowConfidence.length} trường cần kiểm tra.`
      });
      return;
    }

    setIsSaving(true);
    
    // US 11.03 (d): Two-layer storage
    const verified_data: Record<string, string> = {};
    fields.forEach(f => {
      verified_data[f.label] = f.verifiedValue || f.aiValue;
    });

    // US 11.03 (e): Feedback Loop for KPI (Simulated)
    let diffCount = 0;
    fields.forEach(f => {
      if (f.verifiedValue && f.verifiedValue !== f.aiValue) {
        diffCount++;
      }
    });
    const accuracy = ((fields.length - diffCount) / fields.length) * 100;

    const updatedRecord: OCRRecord = {
      ...record,
      extractionFields: fields,
      verified_data,
      ocrResult: 'Thành công',
      updatedAt: new Date().toISOString()
    };

    // Simulate API calls
    await new Promise(resolve => setTimeout(resolve, 1500));

    // US 11.03 (f): Sync to Elasticsearch (Simulated)
    console.log('Syncing to Elasticsearch:', verified_data);
    toast.success('Đã đồng bộ dữ liệu sang bộ máy tìm kiếm Full-text search.');

    await logAudit('Xác nhận dữ liệu OCR', {
      recordId: record.id,
      accuracy,
      fieldsCount: fields.length,
      diffCount
    });

    setIsSaving(false);
    onSave(updatedRecord);
    toast.success('Đã xác nhận và lưu hồ sơ thành công.');
  };

  if (isAuthorized === false) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 rounded-[2.5rem] border border-slate-200">
        <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center text-red-600 mb-6">
          <ShieldAlert size={40} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-widest">Truy cập bị chặn</h2>
        <p className="text-slate-500 font-bold mt-2">Bạn không có quyền truy cập vào hồ sơ này (Error 403)</p>
        <button 
          onClick={onBack}
          className="mt-8 px-8 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-800 transition-all"
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-full bg-slate-50 rounded-[2.5rem] border border-slate-200 shadow-inner">
      {/* Header */}
      <div className="px-8 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-600"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="h-8 w-px bg-slate-100 mx-2" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">{record.recordName}</h3>
              <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-black uppercase tracking-tighter">
                {record.recordCode}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter mt-0.5">
              {record.fileName} • {record.fileSize} • Upload bởi {record.uploader}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isLockedByOther ? (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
              <Lock size={16} />
              <span className="text-xs font-black uppercase tracking-widest">Đang được rà soát bởi {lockOwner}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-600 rounded-xl border border-green-100">
              <Unlock size={16} />
              <span className="text-xs font-black uppercase tracking-widest">Phiên làm việc đã được khóa cho bạn</span>
            </div>
          )}
          
          <button 
            onClick={validateAndSave}
            disabled={isSaving || isLockedByOther}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Xác nhận & Lưu
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: PDF Viewer (Mock) */}
        <div className="flex-1 bg-slate-800 relative overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-md border border-slate-700 rounded-2xl px-4 py-2 flex items-center gap-4 z-10">
            <button onClick={() => setZoom(prev => Math.max(50, prev - 10))} className="text-slate-400 hover:text-white transition-all"><ZoomOut size={18} /></button>
            <span className="text-[10px] font-black text-white w-12 text-center">{zoom}%</span>
            <button onClick={() => setZoom(prev => Math.min(200, prev + 10))} className="text-slate-400 hover:text-white transition-all"><ZoomIn size={18} /></button>
            <div className="w-px h-4 bg-slate-700" />
            <button onClick={() => setRotation(prev => (prev + 90) % 360)} className="text-slate-400 hover:text-white transition-all"><RotateCw size={18} /></button>
            <div className="w-px h-4 bg-slate-700" />
            <button className="text-slate-400 hover:text-white transition-all"><Maximize2 size={18} /></button>
          </div>

          {/* Document Content */}
          <div className="flex-1 flex items-center justify-center p-12 overflow-auto custom-scrollbar-dark">
            <motion.div 
              style={{ scale: zoom / 100, rotate: rotation }}
              className="bg-white shadow-2xl w-[600px] aspect-[1/1.414] relative p-12 flex flex-col gap-8"
            >
              {/* Mock PDF Content */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-4">
                <div className="w-20 h-20 bg-slate-100 rounded-lg flex items-center justify-center text-slate-300">
                  <FileText size={40} />
                </div>
                <div className="text-right">
                  <h1 className="text-xl font-black text-slate-900 uppercase tracking-tighter">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</h1>
                  <p className="text-xs font-bold text-slate-600">Độc lập - Tự do - Hạnh phúc</p>
                </div>
              </div>

              <div className="text-center py-8">
                <h2 className="text-2xl font-black text-slate-900 uppercase tracking-widest">{record.recordName}</h2>
                <p className="text-sm font-bold text-slate-600 mt-2">Số: {record.documentNumber}</p>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-1 h-4 bg-slate-100 rounded" />
                  <div className="col-span-2 h-4 bg-slate-200 rounded" />
                </div>
                <div className="grid grid-cols-4 gap-4">
                  <div className="col-span-2 h-4 bg-slate-100 rounded" />
                  <div className="col-span-2 h-4 bg-slate-200 rounded" />
                </div>
                <div className="h-20 bg-slate-50 rounded-xl border border-dashed border-slate-200 flex items-center justify-center text-slate-300 text-xs font-bold">
                  [Nội dung hồ sơ pháp lý]
                </div>
                <div className="grid grid-cols-2 gap-8 mt-12">
                  <div className="space-y-2">
                    <div className="h-3 w-24 bg-slate-100 rounded" />
                    <div className="h-3 w-32 bg-slate-100 rounded" />
                  </div>
                  <div className="text-center space-y-4">
                    <p className="text-[10px] font-bold text-slate-400">Hà Nội, ngày 15 tháng 01 năm 2024</p>
                    <div className="h-16 w-32 bg-slate-50 rounded-lg mx-auto border border-slate-100 flex items-center justify-center text-blue-200 italic text-[10px]">
                      [Ký tên & Đóng dấu]
                    </div>
                    <p className="text-xs font-black text-slate-900 uppercase">NGUYỄN VĂN QUẢN LÝ</p>
                  </div>
                </div>
              </div>

              {/* AI Highlighting Overlay (Mock) */}
              <div className="absolute top-[280px] left-[50px] w-[200px] h-6 bg-blue-400/20 border border-blue-400/50 rounded" />
              <div className="absolute top-[320px] left-[50px] w-[150px] h-6 bg-amber-400/20 border border-amber-400/50 rounded" />
              <div className="absolute top-[360px] left-[50px] w-[250px] h-6 bg-red-400/20 border border-red-400/50 rounded" />
            </motion.div>
          </div>
        </div>

        {/* Right: Extraction Form */}
        <div className="w-[450px] bg-white border-l border-slate-200 flex flex-col">
          <div className="p-6 border-b border-slate-100 bg-slate-50/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-blue-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Dữ liệu bóc tách AI</h3>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang kết nối AI Engine</span>
              </div>
            </div>
            
            {/* Accuracy Summary */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Độ tin cậy trung bình</span>
                <span className="text-sm font-black text-blue-600">
                  {Math.round(fields.reduce((acc, f) => acc + f.confidence, 0) / fields.length)}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-600"
                  initial={{ width: 0 }}
                  animate={{ width: `${fields.reduce((acc, f) => acc + f.confidence, 0) / fields.length}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
            {fields.map((field) => (
              <div key={field.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    {field.label}
                    {field.confidence < 90 && (
                      <AlertTriangle size={12} className="text-amber-500" />
                    )}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-black uppercase tracking-widest ${
                      field.confidence >= 95 ? 'text-green-600' :
                      field.confidence >= 90 ? 'text-blue-600' :
                      'text-amber-600'
                    }`}>
                      AI: {field.confidence}%
                    </span>
                    {field.isReviewed && (
                      <CheckCircle2 size={12} className="text-green-600" />
                    )}
                  </div>
                </div>
                
                <div className="relative group">
                  <input 
                    type="text"
                    defaultValue={field.aiValue}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    onFocus={() => handleFieldFocus(field.id)}
                    readOnly={isLockedByOther}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-2xl text-sm font-bold text-slate-900 transition-all focus:ring-4 focus:ring-blue-100 outline-none ${
                      isLockedByOther ? 'cursor-not-allowed opacity-70' : ''
                    } ${
                      field.confidence < 90 && !interactedFields.has(field.id)
                        ? 'border-amber-400 bg-amber-50/30 ring-2 ring-amber-100' 
                        : 'border-slate-100 focus:border-blue-400'
                    }`}
                  />
                  {field.confidence < 90 && !interactedFields.has(field.id) && (
                    <div className="absolute -top-1 -right-1">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                      </span>
                    </div>
                  )}
                </div>
                
                {field.verifiedValue && field.verifiedValue !== field.aiValue && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                    <RefreshCw size={10} className="animate-spin-slow" />
                    <span className="text-[9px] font-black uppercase tracking-tighter">Đã chỉnh sửa từ AI: "{field.aiValue}"</span>
                  </div>
                )}
              </div>
            ))}

            {/* Compliance Check List */}
            <div className="pt-6 border-t border-slate-100">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Kiểm tra tuân thủ pháp lý</h4>
              <div className="space-y-3">
                {[
                  { label: 'Dấu mộc đỏ hợp lệ', status: 'pass' },
                  { label: 'Chữ ký đại diện pháp luật', status: 'pass' },
                  { label: 'Thời hạn còn hiệu lực', status: 'warning' },
                  { label: 'Đầy đủ các trang đính kèm', status: 'pass' }
                ].map((check, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-[11px] font-bold text-slate-600">{check.label}</span>
                    {check.status === 'pass' ? (
                      <CheckCircle2 size={14} className="text-green-600" />
                    ) : (
                      <AlertTriangle size={14} className="text-amber-500" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="p-6 bg-slate-50 border-t border-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <Activity size={16} className="text-slate-400" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái đồng bộ</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">Elasticsearch Index:</span>
                <span className="text-[10px] font-black text-slate-400 uppercase">Pending Save</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">Audit Trail:</span>
                <span className="text-[10px] font-black text-green-600 uppercase">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIOCRExtraction;
