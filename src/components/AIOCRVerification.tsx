import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Split, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  AlertTriangle, 
  Save, 
  Search, 
  FileText, 
  ArrowLeft, 
  Eye, 
  History,
  Check,
  X,
  AlertCircle,
  XCircle,
  ShieldAlert,
  User,
  Info,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Database,
  Zap
} from 'lucide-react';
import { OCRRecord, ExtractionField } from '../types';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AIOCRVerificationProps {
  record: OCRRecord;
  records: OCRRecord[];
  onBack: () => void;
  onSave: (updatedRecord: OCRRecord) => void;
  onSelectRecord: (record: OCRRecord) => void;
  onCreateTicket?: (record: OCRRecord, reason: string) => void;
}

export const AIOCRVerification: React.FC<AIOCRVerificationProps> = ({ 
  record, 
  records,
  onBack, 
  onSave, 
  onSelectRecord,
  onCreateTicket 
}) => {
  const { user } = useAuth();
  const [isLocked, setIsLocked] = useState(false);
  const [lockedBy, setLockedBy] = useState<string | null>(null);
  const [fields, setFields] = useState<ExtractionField[]>(record.extractionFields || []);
  const [zoom, setZoom] = useState(100);
  const [isSaving, setIsSaving] = useState(false);
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);
  const [reviewedFieldIds, setReviewedFieldIds] = useState<Set<string>>(new Set());
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<'extraction' | 'text' | 'alerts' | 'history'>('extraction');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Mock data for other tabs
  const mockRawText = `CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
Độc lập - Tự do - Hạnh phúc
------------------
GIẤY CHỨNG NHẬN ĐĂNG KÝ ĐẦU TƯ
Mã số dự án: ${record.recordCode}
Chứng nhận lần đầu ngày: ${record.createdAt.split('T')[0]}

1. NHÀ ĐẦU TƯ:
Tên doanh nghiệp: ${record.linkedObject?.name || 'N/A'}
Địa chỉ trụ sở chính: KCN DEEP C, Hải Phòng, Việt Nam.

2. TỔ CHỨC KINH TẾ THỰC HIỆN DỰ ÁN:
Tên tổ chức kinh tế: ${record.linkedObject?.name || 'N/A'}
Mã số thuế: 0102030405

3. NỘI DUNG DỰ ÁN ĐẦU TƯ:
Tên dự án: ${record.recordName}
Mục tiêu dự án: Sản xuất linh kiện điện tử và thiết bị viễn thông.
Địa điểm thực hiện dự án: Lô đất CN-01, KCN DEEP C Quảng Ninh.
Diện tích đất sử dụng: 50.5 ha.
Tổng vốn đầu tư: 2.500.000.000 USD.
Thời hạn hoạt động của dự án: 50 năm kể từ ngày cấp Giấy chứng nhận đăng ký đầu tư.

4. CÁC ƯU ĐÃI, HỖ TRỢ ĐẦU TƯ:
Ưu đãi về thuế thu nhập doanh nghiệp: Áp dụng mức thuế suất ưu đãi 10% trong thời gian 15 năm.
Ưu đãi về thuế nhập khẩu: Miễn thuế nhập khẩu đối với hàng hóa tạo tài sản cố định.
Ưu đãi về tiền thuê đất, tiền sử dụng đất: Miễn tiền thuê đất trong thời gian xây dựng cơ bản.

5. QUY ĐỊNH ĐỐI VỚI NHÀ ĐẦU TƯ:
Nhà đầu tư có trách nhiệm thực hiện đúng các nội dung quy định tại Giấy chứng nhận này và các quy định của pháp luật Việt Nam.`;

  const mockAlerts = [
    { id: 'a1', type: 'warning', title: 'Độ tin cậy thấp', message: 'Trường "Vốn điều lệ" có độ tin cậy AI chỉ đạt 72%. Cần kiểm tra kỹ.', time: '10 phút trước' },
    { id: 'a2', type: 'error', title: 'Sai lệch dữ liệu', message: 'Mã số thuế không khớp với dữ liệu Master Data của doanh nghiệp.', time: '15 phút trước' },
    { id: 'a3', type: 'info', title: 'Gợi ý', message: 'Hệ thống phát hiện con dấu pháp lý hợp lệ tại trang 1.', time: '20 phút trước' }
  ];

  const mockHistory = [
    { id: 'h1', user: 'Hệ thống AI', action: 'Trích xuất dữ liệu tự động', time: '2024-03-31 09:00:00' },
    { id: 'h2', user: 'Nguyễn Văn A', action: 'Bắt đầu rà soát hồ sơ', time: '2024-03-31 09:05:00' },
    { id: 'h3', user: 'Nguyễn Văn A', action: 'Cập nhật trường "Tên doanh nghiệp"', time: '2024-03-31 09:10:00' },
    { id: 'h4', user: 'Hệ thống', action: 'Khóa phiên làm việc', time: '2024-03-31 09:15:00' }
  ];

  // Update fields when record changes
  useEffect(() => {
    setFields(record.extractionFields || []);
    setReviewedFieldIds(new Set());
    setActiveFieldId(null);
  }, [record]);

  // Data Scope Check
  useEffect(() => {
    if (user && record.industrialZoneId) {
      const hasAccess = user.dataScope === 'Toàn hệ thống' || 
                        (Array.isArray(user.dataScope) && (user.dataScope as string[]).includes(record.industrialZoneId));
      
      if (!hasAccess) {
        toast.error("Lỗi 403: Bạn không có quyền truy cập hồ sơ thuộc Khu công nghiệp này.", {
          description: "Vui lòng liên hệ quản trị viên để được phân quyền."
        });
        onBack();
      }
    }
  }, [user, record, onBack]);

  // Session Locking Simulation
  useEffect(() => {
    // Simulate checking if someone else is editing
    const otherUser = "Nguyễn Văn B"; // Mock other user
    const isAlreadyLocked = Math.random() > 0.7; // 30% chance it's locked by someone else
    
    if (isAlreadyLocked) {
      setIsLocked(true);
      setLockedBy(otherUser);
      setIsReadOnly(true);
      toast.warning(`Hồ sơ đang được rà soát bởi ${otherUser}. Bạn không thể chỉnh sửa lúc này.`, {
        duration: 5000,
        icon: <Lock className="text-amber-600" />
      });
    } else {
      setIsLocked(true);
      setLockedBy(user?.name || "Bạn");
      setIsReadOnly(false);
      toast.success("Đã khóa phiên làm việc. Bạn đang có quyền chỉnh sửa hồ sơ này.");
    }

    return () => {
      // Simulate unlocking on unmount
      console.log("Unlocking session...");
    };
  }, [user]);

  const handleFieldChange = (id: string, value: string) => {
    if (isReadOnly) return;
    setFields(prev => prev.map(f => f.id === id ? { ...f, verifiedValue: value, isReviewed: true } : f));
    setReviewedFieldIds(prev => new Set(prev).add(id));
  };

  const handleFieldFocus = (id: string) => {
    setActiveFieldId(id);
    setReviewedFieldIds(prev => new Set(prev).add(id));
  };

  const toggleFieldReview = (id: string) => {
    if (isReadOnly) return;
    setReviewedFieldIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleResolveAlert = (alertId: string) => {
    toast.success(`Đã giải quyết cảnh báo ${alertId}`, {
      description: "Hệ thống ghi nhận hồ sơ mới đã khắc phục sai phạm này."
    });
  };

  const handleSave = async () => {
    if (isReadOnly) return;

    // Check for unreviewed low-confidence fields
    const unreviewedLowConfidence = fields.filter(f => f.confidence < 90 && !reviewedFieldIds.has(f.id));
    
    if (unreviewedLowConfidence.length > 0) {
      toast.error("Vui lòng rà soát thủ công các trường dữ liệu có độ tin cậy thấp trước khi lưu.", {
        description: `Còn ${unreviewedLowConfidence.length} trường cần kiểm tra.`
      });
      return;
    }

    setIsSaving(true);
    
    // Simulate Two-Layer Storage & KPI Calculation
    const verifiedData: Record<string, string> = {};
    fields.forEach(f => {
      verifiedData[f.label] = f.verifiedValue || f.aiValue;
    });

    // Simulate Elasticsearch Sync
    toast.loading("Đang đồng bộ dữ liệu sang Elasticsearch...", { id: 'sync' });

    setTimeout(() => {
      const updatedRecord: OCRRecord = {
        ...record,
        verified_data: verifiedData,
        extractionFields: fields,
        ocrResult: 'Thành công',
        updatedAt: new Date().toISOString()
      };

      onSave(updatedRecord);
      setIsSaving(false);
      toast.success("Đã xác nhận & lưu dữ liệu thành công!", { id: 'sync' });
      toast.info("Dữ liệu đã được lập chỉ mục (Index) vào kho tìm kiếm Full-text search.");
      
      // Feedback loop for KPI
      const diffCount = fields.filter(f => f.verifiedValue && f.verifiedValue !== f.aiValue).length;
      if (diffCount > 0) {
        toast.info(`Ghi nhận ${diffCount} sai lệch AI. Hệ thống đã cập nhật KPI độ chính xác.`);
      }
      
      onBack();
    }, 2000);
  };

  return (
    <div className="h-full flex flex-col bg-[#F5F5F0]">
      {/* Main Content - Three Column Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar - Record List */}
        <div className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input 
                type="text"
                placeholder="Tìm hồ sơ..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {records.filter(r => r.recordName.toLowerCase().includes(searchQuery.toLowerCase())).map((r) => (
              <button
                key={r.id}
                onClick={() => onSelectRecord(r)}
                className={cn(
                  "w-full p-4 text-left border-b border-slate-50 transition-all hover:bg-slate-50 relative group",
                  r.id === record.id ? "bg-blue-50/50" : ""
                )}
              >
                {r.id === record.id && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />
                )}
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "p-2 rounded-lg shrink-0",
                    r.id === record.id ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-400"
                  )}>
                    <FileText size={16} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-[11px] font-bold text-slate-900 truncate mb-0.5">{r.recordName}</h4>
                    <p className="text-[9px] font-mono text-slate-500 uppercase tracking-tighter">
                      {r.recordCode} • {r.recordType}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center - PDF Viewer */}
        <div className="flex-1 flex flex-col bg-[#E4E3E0] relative overflow-hidden">
          {/* PDF Toolbar */}
          <div className="h-12 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-4">
              <span className="text-[11px] font-bold text-slate-600">{record.fileName}</span>
              <div className="h-4 w-px bg-slate-200 mx-2" />
              <div className="flex items-center gap-2">
                <button className="p-1 hover:bg-slate-100 rounded text-slate-400"><ChevronLeft size={16} /></button>
                <span className="text-[11px] font-bold text-slate-600">Trang 1 / 5</span>
                <button className="p-1 hover:bg-slate-100 rounded text-slate-400"><ChevronRight size={16} /></button>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button onClick={() => setZoom(z => Math.max(50, z - 10))} className="p-1 hover:bg-slate-100 rounded text-slate-400"><ZoomOut size={16} /></button>
                <span className="text-[11px] font-mono font-bold text-slate-600 w-12 text-center">{zoom}%</span>
                <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="p-1 hover:bg-slate-100 rounded text-slate-400"><ZoomIn size={16} /></button>
              </div>
              <button className="p-1 hover:bg-slate-100 rounded text-slate-400"><Maximize2 size={16} /></button>
            </div>
          </div>

          {/* PDF Content */}
          <div className="flex-1 overflow-auto p-12 flex justify-center custom-scrollbar">
            <div 
              className="bg-white shadow-2xl transition-all duration-300 relative"
              style={{ 
                width: `${zoom * 0.01 * 800}px`, 
                height: `${zoom * 0.01 * 1131}px`,
                minWidth: '400px'
              }}
            >
              {/* PDF Viewer Placeholder Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-300 opacity-50 pointer-events-none">
                <FileText size={80} strokeWidth={1} />
                <p className="mt-4 font-bold uppercase tracking-[0.2em] text-sm">PDF Viewer Placeholder</p>
              </div>

              {/* Bounding Boxes */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[280px] left-[210px] w-[140px] h-4 border border-blue-600 bg-blue-600/5" />
                <div className="absolute top-[310px] left-[210px] w-[70px] h-4 border border-blue-600 bg-blue-600/5" />
                <div className="absolute top-[340px] left-[210px] w-[120px] h-4 border border-blue-600 bg-blue-600/5" />
                <div className="absolute top-[680px] left-[400px] w-[45px] h-4 border border-blue-600 bg-blue-600/5" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Verification Panel */}
        <div className="w-[420px] bg-white border-l border-slate-200 flex flex-col shrink-0">
          {/* Tabs */}
          <div className="h-14 border-b border-slate-100 flex items-center px-0">
            <button 
              onClick={() => setSidebarTab('extraction')}
              className={cn(
                "flex-1 h-full flex flex-col items-center justify-center gap-1 transition-all relative",
                sidebarTab === 'extraction' ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <Zap size={16} />
              <span className="text-[9px] font-black uppercase tracking-widest">Trích xuất</span>
              {sidebarTab === 'extraction' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
            <button 
              onClick={() => setSidebarTab('text')}
              className={cn(
                "flex-1 h-full flex flex-col items-center justify-center gap-1 transition-all relative",
                sidebarTab === 'text' ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <FileText size={16} />
              <span className="text-[9px] font-black uppercase tracking-widest">Văn bản</span>
              {sidebarTab === 'text' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
            <button 
              onClick={() => setSidebarTab('alerts')}
              className={cn(
                "flex-1 h-full flex flex-col items-center justify-center gap-1 transition-all relative",
                sidebarTab === 'alerts' ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <AlertCircle size={16} />
              <span className="text-[9px] font-black uppercase tracking-widest">Cảnh báo</span>
              {sidebarTab === 'alerts' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
            <button 
              onClick={() => setSidebarTab('history')}
              className={cn(
                "flex-1 h-full flex flex-col items-center justify-center gap-1 transition-all relative",
                sidebarTab === 'history' ? "text-blue-600" : "text-slate-400 hover:text-slate-600"
              )}
            >
              <History size={16} />
              <span className="text-[9px] font-black uppercase tracking-widest">Lịch sử</span>
              {sidebarTab === 'history' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
            {sidebarTab === 'extraction' ? (
              <div className="space-y-8">
                {/* Entity Comparison Header */}
                <div className="p-4 bg-blue-50/50 border border-blue-100 rounded-2xl relative overflow-hidden group">
                  <div className="absolute top-2 right-2 px-2 py-0.5 bg-green-100 text-green-700 text-[9px] font-black rounded uppercase">Khớp 98%</div>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-white border border-blue-100 rounded-xl flex items-center justify-center text-blue-600 shadow-sm">
                      <Split size={20} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight mb-0.5">Samsung HCMC CE Complex</h4>
                      <p className="text-[10px] font-medium text-slate-500">Mã: ent-1 • KCN: VSIP 1</p>
                    </div>
                  </div>
                </div>

                {/* Fields Section */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">Trường dữ liệu trích xuất</h3>
                    <button className="text-[10px] font-bold text-blue-600 hover:underline">Xác nhận tất cả</button>
                  </div>

                  <div className="space-y-4">
                    {fields.map((field) => (
                      <div key={field.id} className="group">
                        <div className="flex items-center justify-between mb-1.5 px-1">
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => toggleFieldReview(field.id)}
                              className={cn(
                                "w-4 h-4 rounded-full flex items-center justify-center transition-all",
                                reviewedFieldIds.has(field.id) ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-300 hover:text-slate-400"
                              )}
                            >
                              <Check size={10} strokeWidth={3} />
                            </button>
                            <label className="text-[10px] font-bold text-slate-600">{field.label}</label>
                          </div>
                          <span className={cn(
                            "text-[10px] font-mono font-bold",
                            field.confidence >= 95 ? "text-green-600" : "text-amber-600"
                          )}>{field.confidence}%</span>
                        </div>
                        <input 
                          type="text"
                          value={field.verifiedValue || field.aiValue}
                          onChange={(e) => handleFieldChange(field.id, e.target.value)}
                          onFocus={() => handleFieldFocus(field.id)}
                          disabled={isReadOnly}
                          className={cn(
                            "w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold transition-all focus:outline-none focus:ring-2",
                            activeFieldId === field.id ? "bg-white border-blue-500 ring-blue-500/10 shadow-sm" : "hover:bg-white hover:border-slate-300",
                            isReadOnly && "opacity-60 cursor-not-allowed"
                          )}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : sidebarTab === 'text' ? (
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                  <pre className="text-[11px] font-mono leading-relaxed text-slate-600 whitespace-pre-wrap">
                    {mockRawText}
                  </pre>
                </div>
              </div>
            ) : sidebarTab === 'alerts' ? (
              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
                  <p className="text-[10px] font-bold text-slate-500 leading-relaxed">
                    Hệ thống tự động quét các lỗi logic, mâu thuẫn dữ liệu và thời hạn pháp lý.
                  </p>
                </div>
                {mockAlerts.map((alert) => (
                  <div key={alert.id} className={cn(
                    "p-4 rounded-2xl border flex flex-col gap-3 transition-all hover:shadow-md",
                    alert.type === 'error' ? "bg-red-50 border-red-100" : 
                    alert.type === 'warning' ? "bg-amber-50 border-amber-100" : "bg-blue-50 border-blue-100"
                  )}>
                    <div className="flex gap-3">
                      <div className={cn(
                        "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
                        alert.type === 'error' ? "bg-red-100 text-red-600" : 
                        alert.type === 'warning' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                      )}>
                        {alert.type === 'error' ? <XCircle size={16} /> : 
                         alert.type === 'warning' ? <AlertTriangle size={16} /> : <AlertCircle size={16} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h5 className="text-[11px] font-black uppercase tracking-tight text-slate-900">{alert.title}</h5>
                          <span className="text-[9px] font-bold text-slate-400">{alert.time}</span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-600 leading-relaxed">{alert.message}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-black/5">
                      <button 
                        onClick={() => handleResolveAlert(alert.id)}
                        className="flex-1 py-1.5 bg-white/50 hover:bg-white text-[9px] font-black uppercase tracking-widest text-slate-600 rounded-lg transition-all"
                      >
                        Giải quyết
                      </button>
                      <button 
                        onClick={() => onCreateTicket?.(record, "Cần kiểm tra lại dữ liệu OCR.")}
                        className="flex-1 py-1.5 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest rounded-lg transition-all hover:bg-blue-700"
                      >
                        Tạo Ticket
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : sidebarTab === 'history' ? (
              <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                {mockHistory.map((item) => (
                  <div key={item.id} className="relative pl-10">
                    <div className="absolute left-0 top-0 w-8 h-8 bg-white border border-slate-100 rounded-full flex items-center justify-center z-10 shadow-sm">
                      {item.user === 'Hệ thống AI' ? <ShieldAlert size={14} className="text-blue-600" /> : <User size={14} className="text-slate-400" />}
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-slate-900 mb-0.5">{item.action}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-blue-600">{item.user}</span>
                        <span className="text-[10px] text-slate-400">•</span>
                        <span className="text-[10px] font-medium text-slate-400">{item.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Footer Actions */}
          <div className="p-6 border-t border-slate-100 space-y-3">
            <div className="flex gap-3">
              <button className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">
                Đánh dấu rà soát
              </button>
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
              >
                {isSaving ? "Đang lưu..." : "Xác nhận & Lưu"}
              </button>
            </div>
            <button 
              onClick={() => onCreateTicket?.(record, "Phát hiện sai phạm pháp lý nghiêm trọng.")}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-50 text-red-600 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-red-100 transition-all border border-red-100"
            >
              <AlertTriangle size={14} /> Tạo Ticket xử lý
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
