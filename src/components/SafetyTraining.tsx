import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Award, 
  Plus, 
  Search, 
  Filter, 
  History, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  ChevronRight,
  ArrowUpRight,
  User,
  Building2,
  Calendar,
  ShieldCheck,
  Zap,
  RotateCcw,
  AlertTriangle,
  Upload,
  Save,
  X,
  Eye,
  MessageSquare
} from 'lucide-react';
import { SOP, SOPVersion, TrainingCertificate, User as UserType } from '../types';
import { MOCK_SOPS, MOCK_TRAINING_CERTIFICATES } from '../data/monitoringData';
import { toast } from 'sonner';

interface SafetyTrainingProps {
  user: UserType | null;
}

export const SafetyTraining: React.FC<SafetyTrainingProps> = ({ user }) => {
  const [activeSubTab, setActiveSubTab] = useState<'sop' | 'training'>('sop');
  const [sops, setSops] = useState<SOP[]>(MOCK_SOPS);
  const [certificates, setCertificates] = useState<TrainingCertificate[]>(MOCK_TRAINING_CERTIFICATES);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSop, setSelectedSop] = useState<SOP | null>(null);
  const [isEditingSop, setIsEditingSop] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [editReason, setEditReason] = useState('');
  const [isSyncingAI, setIsSyncingAI] = useState(false);
  const [isDLQActive, setIsDLQActive] = useState(false);
  
  const [isAddingCert, setIsAddingCert] = useState(false);
  const [newCert, setNewCert] = useState<Partial<TrainingCertificate>>({
    certificateType: '',
    personnelName: '',
    expiryDate: '',
    enterpriseName: ''
  });
  const [certFile, setCertFile] = useState<File | null>(null);

  const isAdmin = user?.role === 'admin' || user?.role === 'can_bo' || user?.role === 'lanh_dao';

  // Simulated Cronjob for daily alerts (runs on mount for demo)
  useEffect(() => {
    const runCronjob = () => {
      const now = new Date();
      let alertCount = 0;
      let ticketCount = 0;

      const updatedCerts = certificates.map(cert => {
        const expiry = new Date(cert.expiryDate);
        const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        let status: 'valid' | 'expiring' | 'expired' = 'valid';
        if (diffDays <= 0) status = 'expired';
        else if (diffDays <= 30) status = 'expiring';

        if (status === 'expiring' && !cert.alertSent) {
          alertCount++;
          return { ...cert, status, alertSent: true };
        }
        
        if ((status === 'expired' || diffDays <= 15) && !cert.ticketCreated) {
          ticketCount++;
          // Simulate Epic 09 Ticket Creation
          console.log(`[Epic 09] Ticket created for expired/expiring certificate: ${cert.certificateType} - ${cert.personnelName}`);
          return { ...cert, status, ticketCreated: true };
        }

        return { ...cert, status };
      });

      if (alertCount > 0 || ticketCount > 0) {
        setCertificates(updatedCerts);
        toast.info(`Cronjob 00:00: Đã quét ${certificates.length} chứng chỉ.`, {
          description: `Gửi ${alertCount} thông báo nhắc nhở và tạo ${ticketCount} ticket xử lý mới.`
        });
      }
    };

    const timer = setTimeout(runCronjob, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleSaveSop = () => {
    if (!selectedSop) return;

    // Optimistic Locking Check
    const currentSop = sops.find(s => s.id === selectedSop.id);
    if (currentSop && currentSop.optimisticLockVersion !== selectedSop.optimisticLockVersion) {
      toast.error("Xung đột phiên bản", {
        description: "Dữ liệu đã được cập nhật bởi một người dùng khác. Vui lòng tải lại trang để lấy phiên bản mới nhất trước khi sửa."
      });
      return;
    }

    const activeVersion = selectedSop.versions.find(v => v.id === selectedSop.activeVersionId);
    const newVersionNumber = (parseFloat(activeVersion?.version || '1.0') + 1.0).toFixed(1);
    
    const newVersion: SOPVersion = {
      id: `v${Date.now()}`,
      version: newVersionNumber,
      content: editContent,
      status: 'active',
      createdBy: user?.fullName || 'Unknown',
      createdAt: new Date().toISOString(),
      reason: editReason,
      auditLog: [
        {
          id: `audit-${Date.now()}`,
          userId: user?.id || 'unknown',
          userName: user?.fullName || 'Unknown',
          action: 'UPDATE',
          contentChange: `Nâng cấp phiên bản từ ${activeVersion?.version} lên ${newVersionNumber}`,
          reason: editReason,
          timestamp: new Date().toISOString()
        }
      ]
    };

    const archivedVersions = selectedSop.versions.map(v => ({ ...v, status: 'archived' as const }));
    const updatedSop: SOP = {
      ...selectedSop,
      activeVersionId: newVersion.id,
      versions: [...archivedVersions, newVersion],
      optimisticLockVersion: selectedSop.optimisticLockVersion + 1,
      aiSyncStatus: 'syncing'
    };

    setSops(prev => prev.map(s => s.id === updatedSop.id ? updatedSop : s));
    setSelectedSop(updatedSop);
    setIsEditingSop(false);
    setEditReason('');
    
    toast.success(`Đã ban hành phiên bản ${newVersionNumber}`, {
      description: "Đang bắt đầu đồng bộ dữ liệu sang AI Vector DB..."
    });

    // Simulate AI Sync via Message Queue & DLQ
    simulateAISync(updatedSop.id);
  };

  const simulateAISync = (sopId: string) => {
    setIsSyncingAI(true);
    
    // Step 1: Push to Message Queue (RabbitMQ/Kafka)
    setTimeout(() => {
      const isNetworkError = Math.random() > 0.7; // 30% chance of failure
      
      if (isNetworkError) {
        setIsDLQActive(true);
        setSops(prev => prev.map(s => s.id === sopId ? { ...s, aiSyncStatus: 'dlq' } : s));
        toast.warning("Lỗi kết nối Vector DB", {
          description: "Gói tin đã được đẩy vào Dead Letter Queue (DLQ). Hệ thống sẽ tự động thử lại sau 5 phút."
        });

        // Simulate Retry after delay
        setTimeout(() => {
          setIsDLQActive(false);
          setSops(prev => prev.map(s => s.id === sopId ? { ...s, aiSyncStatus: 'synced', lastSyncAt: new Date().toISOString() } : s));
          setIsSyncingAI(false);
          toast.success("Đồng bộ AI thành công từ DLQ");
        }, 5000);
      } else {
        setSops(prev => prev.map(s => s.id === sopId ? { ...s, aiSyncStatus: 'synced', lastSyncAt: new Date().toISOString() } : s));
        setIsSyncingAI(false);
        toast.success("Đồng bộ AI Vector DB hoàn tất");
      }
    }, 3000);
  };

  const handleAddCertificate = () => {
    if (!newCert.expiryDate || !newCert.personnelName || !newCert.certificateType) {
      toast.error("Thiếu thông tin", { description: "Vui lòng điền đầy đủ các trường bắt buộc." });
      return;
    }

    // Epic 10 Integration: Check for digital evidence
    if (!certFile) {
      toast.error("Thiếu bằng chứng số", { 
        description: "BẮT BUỘC tải lên bản scan chứng chỉ (PDF/JPG) trước khi cập nhật hồ sơ." 
      });
      return;
    }

    const cert: TrainingCertificate = {
      id: `cert-${Date.now()}`,
      personnelName: newCert.personnelName!,
      personnelId: `P${Math.floor(Math.random() * 1000)}`,
      enterpriseId: 'ent-custom',
      enterpriseName: newCert.enterpriseName || 'Doanh nghiệp mới',
      certificateType: newCert.certificateType!,
      issueDate: new Date().toISOString().split('T')[0],
      expiryDate: newCert.expiryDate!,
      status: 'valid',
      evidenceUrl: URL.createObjectURL(certFile)
    };

    setCertificates(prev => [cert, ...prev]);
    setIsAddingCert(false);
    setCertFile(null);
    setNewCert({});
    
    toast.success("Đã cập nhật hồ sơ huấn luyện", {
      description: "Dữ liệu bằng chứng số đã được đẩy về kho lưu trữ Epic 10."
    });
  };

  const getStatusColor = (cert: TrainingCertificate) => {
    const now = new Date();
    const expiry = new Date(cert.expiryDate);
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return 'text-red-600 font-black';
    if (diffDays <= 15) return 'text-red-600 font-black';
    if (diffDays <= 30) return 'text-orange-500 font-bold';
    return 'text-emerald-600 font-medium';
  };

  const filteredSops = sops.filter(s => 
    s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredCerts = certificates.filter(c => 
    c.personnelName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.certificateType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.enterpriseName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col gap-6">
      {/* Sub-tabs Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveSubTab('sop')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'sop' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <BookOpen size={14} />
            THƯ VIỆN SOP & PHIÊN BẢN
          </button>
          <button 
            onClick={() => setActiveSubTab('training')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-black transition-all ${activeSubTab === 'training' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Award size={14} />
            HỒ SƠ HUẤN LUYỆN & CHỨNG CHỈ
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Tìm kiếm nhanh..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-64"
            />
          </div>
          {activeSubTab === 'sop' ? (
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black hover:bg-blue-700 transition-all shadow-sm">
              <Plus size={16} />
              SOẠN SOP MỚI
            </button>
          ) : (
            <button 
              onClick={() => setIsAddingCert(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black hover:bg-emerald-700 transition-all shadow-sm"
            >
              <Plus size={16} />
              CẬP NHẬT CHỨNG CHỈ
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {activeSubTab === 'sop' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* SOP List */}
            <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Danh mục kịch bản (SOP)</h3>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">{filteredSops.length}</span>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredSops.map(sop => (
                  <button
                    key={sop.id}
                    onClick={() => {
                      setSelectedSop(sop);
                      setIsEditingSop(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all group ${selectedSop?.id === sop.id ? 'bg-blue-50 border-blue-100' : 'hover:bg-slate-50 border-transparent'} border`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <span className="text-[10px] font-black text-blue-600 bg-blue-100/50 px-1.5 py-0.5 rounded uppercase tracking-tighter">
                        {sop.code}
                      </span>
                      <div className="flex items-center gap-1">
                        {sop.aiSyncStatus === 'synced' ? (
                          <CheckCircle2 size={12} className="text-emerald-500" />
                        ) : sop.aiSyncStatus === 'dlq' ? (
                          <RotateCcw size={12} className="text-orange-500 animate-spin" />
                        ) : (
                          <Zap size={12} className="text-blue-500 animate-pulse" />
                        )}
                      </div>
                    </div>
                    <h4 className={`text-sm font-bold mb-1 ${selectedSop?.id === sop.id ? 'text-blue-900' : 'text-slate-700'}`}>
                      {sop.title}
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-medium text-slate-400">
                        Phiên bản: <span className="font-bold text-slate-600">v{sop.versions.find(v => v.id === sop.activeVersionId)?.version}</span>
                      </span>
                      <ChevronRight size={14} className={`transition-transform ${selectedSop?.id === sop.id ? 'translate-x-1 text-blue-400' : 'text-slate-300'}`} />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* SOP Detail & Editor */}
            <div className="lg:col-span-2 flex flex-col gap-6 overflow-hidden">
              {selectedSop ? (
                <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {/* Detail Header */}
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                        <FileText size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-black text-blue-600 bg-blue-100 px-2 py-0.5 rounded uppercase tracking-wider">
                            {selectedSop.code}
                          </span>
                          <h2 className="text-lg font-black text-slate-900 tracking-tight">
                            {selectedSop.title}
                          </h2>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock size={12} />
                            Cập nhật: {new Date(selectedSop.versions.find(v => v.id === selectedSop.activeVersionId)?.createdAt || '').toLocaleDateString('vi-VN')}
                          </span>
                          <span className="flex items-center gap-1">
                            <ShieldCheck size={12} />
                            Trạng thái AI: 
                            <span className={`font-bold ${selectedSop.aiSyncStatus === 'synced' ? 'text-emerald-600' : 'text-orange-500'}`}>
                              {selectedSop.aiSyncStatus === 'synced' ? 'Đã sẵn sàng' : 'Đang đồng bộ (Sử dụng DLQ)'}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!isEditingSop ? (
                        <button 
                          onClick={() => {
                            setIsEditingSop(true);
                            setEditContent(selectedSop.versions.find(v => v.id === selectedSop.activeVersionId)?.content || '');
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-all shadow-sm"
                        >
                          <Zap size={14} />
                          CẬP NHẬT PHIÊN BẢN
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setIsEditingSop(false)}
                            className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-black hover:bg-slate-200 transition-all"
                          >
                            HỦY
                          </button>
                          <button 
                            onClick={handleSaveSop}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-black hover:bg-blue-700 transition-all shadow-sm"
                          >
                            <Save size={14} />
                            PHÊ DUYỆT & BAN HÀNH
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Content Area */}
                  <div className="flex-1 overflow-y-auto p-6">
                    {isEditingSop ? (
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Nội dung quy trình (Markdown hỗ trợ)</label>
                          <textarea 
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 font-mono"
                            placeholder="Nhập nội dung các bước ứng phó..."
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Lý do thay đổi (Bắt buộc ghi vết)</label>
                          <input 
                            type="text"
                            value={editReason}
                            onChange={(e) => setEditReason(e.target.value)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            placeholder="Ví dụ: Cập nhật theo tiêu chuẩn PCCC mới 2026..."
                          />
                        </div>
                        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-3">
                          <AlertCircle className="text-blue-600 mt-0.5" size={18} />
                          <div className="text-xs text-blue-800 leading-relaxed">
                            <p className="font-bold mb-1">Lưu ý về tính toàn vẹn Snapshot:</p>
                            Việc ban hành phiên bản mới sẽ không làm thay đổi nội dung SOP trong các hồ sơ sự cố cũ đã kết thúc. Hệ thống sẽ tự động lưu trữ phiên bản hiện tại vào kho lưu trữ lịch sử.
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 space-y-6">
                          <div className="prose prose-slate max-w-none">
                            <h3 className="text-sm font-black text-slate-900 uppercase mb-4 flex items-center gap-2">
                              <FileText size={16} className="text-blue-600" />
                              Nội dung quy trình hiện tại
                            </h3>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-slate-700 leading-relaxed whitespace-pre-wrap text-sm">
                              {selectedSop.versions.find(v => v.id === selectedSop.activeVersionId)?.content}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <h3 className="text-sm font-black text-slate-900 uppercase flex items-center gap-2">
                              <History size={16} className="text-purple-600" />
                              Nhật ký kiểm toán (Audit Log)
                            </h3>
                            <div className="space-y-3">
                              {selectedSop.versions.find(v => v.id === selectedSop.activeVersionId)?.auditLog.map(log => (
                                <div key={log.id} className="p-3 bg-white border border-slate-100 rounded-xl flex items-start gap-3 shadow-sm">
                                  <div className="p-2 bg-slate-100 rounded-lg">
                                    <User size={14} className="text-slate-500" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs font-bold text-slate-900">{log.userName}</span>
                                      <span className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleString('vi-VN')}</span>
                                    </div>
                                    <p className="text-[11px] text-slate-600 mb-1 font-medium">{log.contentChange}</p>
                                    <p className="text-[10px] text-slate-400 italic">Lý do: {log.reason}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-6">
                          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Lịch sử phiên bản</h3>
                            <div className="space-y-2">
                              {selectedSop.versions.sort((a, b) => b.version.localeCompare(a.version)).map(v => (
                                <div key={v.id} className={`p-3 rounded-xl border flex items-center justify-between transition-all ${v.status === 'active' ? 'bg-white border-blue-200 shadow-sm ring-1 ring-blue-100' : 'bg-slate-100/50 border-slate-100 opacity-60'}`}>
                                  <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${v.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                                    <div>
                                      <p className="text-xs font-black text-slate-900">v{v.version}</p>
                                      <p className="text-[10px] text-slate-500">{new Date(v.createdAt).toLocaleDateString('vi-VN')}</p>
                                    </div>
                                  </div>
                                  {v.status === 'active' ? (
                                    <span className="text-[8px] font-black bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded uppercase">Hiện hành</span>
                                  ) : (
                                    <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-white rounded-lg transition-all">
                                      <Eye size={14} />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="bg-blue-600 p-5 rounded-2xl text-white shadow-lg shadow-blue-200 relative overflow-hidden group">
                            <Zap className="absolute -right-4 -bottom-4 text-white/10 w-24 h-24 group-hover:scale-110 transition-transform" />
                            <h4 className="text-xs font-black mb-2 uppercase tracking-wider">AI RAG Sync Status</h4>
                            <div className="space-y-3 relative z-10">
                              <div className="flex items-center justify-between text-[10px]">
                                <span className="opacity-80">Trạng thái:</span>
                                <span className="font-black uppercase">{selectedSop.aiSyncStatus === 'synced' ? 'Đã đồng bộ' : 'Đang xử lý (DLQ)'}</span>
                              </div>
                              <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: selectedSop.aiSyncStatus === 'synced' ? '100%' : '65%' }}
                                  className={`h-full ${selectedSop.aiSyncStatus === 'synced' ? 'bg-emerald-400' : 'bg-orange-400'}`}
                                />
                              </div>
                              <p className="text-[9px] opacity-70 leading-relaxed italic">
                                {selectedSop.aiSyncStatus === 'synced' 
                                  ? `Dữ liệu đã được nạp vào Vector DB lúc ${new Date(selectedSop.lastSyncAt || '').toLocaleString('vi-VN')}`
                                  : 'Gói tin đang nằm trong Dead Letter Queue. Hệ thống sẽ tự động retry sau mỗi 5 phút.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex-1 bg-white rounded-2xl border border-slate-200 border-dashed flex flex-col items-center justify-center text-slate-400 p-12 text-center">
                  <BookOpen size={48} className="mb-4 opacity-20" />
                  <h3 className="text-lg font-bold text-slate-500">Chọn một SOP để xem chi tiết</h3>
                  <p className="text-sm max-w-xs">Hệ thống quản lý phiên bản và đồng bộ AI Vector DB tự động.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Danh sách chứng chỉ huấn luyện an toàn</h3>
                <p className="text-[10px] text-slate-500 font-medium">Tự động quét nhắc hạn vào 00:00 hàng ngày</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-4 text-[10px] font-bold">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Còn hạn</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    <span>Sắp hết hạn (30 ngày)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span>Quá hạn/Cảnh báo (15 ngày)</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex-1 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-white z-10">
                  <tr className="border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Nhân sự</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Doanh nghiệp</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Loại chứng chỉ</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Ngày hết hạn</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-center">Bằng chứng số</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredCerts.map(cert => (
                    <tr key={cert.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                            <User size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{cert.personnelName}</p>
                            <p className="text-[10px] text-slate-400 font-medium">{cert.personnelId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-600">
                          <Building2 size={14} className="text-slate-400" />
                          <span className="text-xs font-medium">{cert.enterpriseName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-lg">
                          {cert.certificateType}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-slate-400" />
                          <span className={`text-xs ${getStatusColor(cert)}`}>
                            {new Date(cert.expiryDate).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {cert.evidenceUrl ? (
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="Xem bản scan">
                            <FileText size={18} />
                          </button>
                        ) : (
                          <span className="text-[10px] font-black text-red-500 bg-red-50 px-2 py-0.5 rounded uppercase">Thiếu file</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {cert.ticketCreated && (
                            <div className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 rounded-lg text-[10px] font-black border border-red-100">
                              <AlertTriangle size={10} />
                              TICKET ĐÃ TẠO
                            </div>
                          )}
                          <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                            <ArrowUpRight size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Add Certificate Modal */}
      <AnimatePresence>
        {isAddingCert && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                    <Award size={20} />
                  </div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">Cập nhật hồ sơ huấn luyện</h3>
                </div>
                <button onClick={() => setIsAddingCert(false)} className="p-2 hover:bg-slate-200 rounded-full transition-all">
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Họ tên nhân sự</label>
                    <input 
                      type="text"
                      value={newCert.personnelName}
                      onChange={(e) => setNewCert({...newCert, personnelName: e.target.value})}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      placeholder="Nguyễn Văn A..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Doanh nghiệp</label>
                    <input 
                      type="text"
                      value={newCert.enterpriseName}
                      onChange={(e) => setNewCert({...newCert, enterpriseName: e.target.value})}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                      placeholder="Tên công ty..."
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Loại chứng chỉ</label>
                  <select 
                    value={newCert.certificateType}
                    onChange={(e) => setNewCert({...newCert, certificateType: e.target.value})}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="">Chọn loại chứng chỉ...</option>
                    <option value="An toàn hóa chất">An toàn hóa chất</option>
                    <option value="PCCC cơ sở">PCCC cơ sở</option>
                    <option value="Vận hành xe nâng">Vận hành xe nâng</option>
                    <option value="An toàn vệ sinh thực phẩm">An toàn vệ sinh thực phẩm</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Ngày hết hạn</label>
                  <input 
                    type="date"
                    value={newCert.expiryDate}
                    onChange={(e) => setNewCert({...newCert, expiryDate: e.target.value})}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                {/* Epic 10: Digital Evidence Upload */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Bằng chứng số (Bắt buộc)</label>
                  <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${certFile ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 hover:border-emerald-300 bg-slate-50'}`}>
                    {certFile ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                            <FileText size={20} />
                          </div>
                          <div className="text-left">
                            <p className="text-xs font-bold text-slate-900 truncate max-w-[200px]">{certFile.name}</p>
                            <p className="text-[10px] text-slate-500">{(certFile.size / 1024).toFixed(1)} KB</p>
                          </div>
                        </div>
                        <button onClick={() => setCertFile(null)} className="p-1.5 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-all">
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <Upload className="mx-auto mb-2 text-slate-400" size={24} />
                        <p className="text-xs font-bold text-slate-700">Tải lên bản scan chứng chỉ</p>
                        <p className="text-[10px] text-slate-400 mt-1">Hỗ trợ PDF, JPG, PNG (Tối đa 5MB)</p>
                        <input 
                          type="file" 
                          className="hidden" 
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => setCertFile(e.target.files?.[0] || null)}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                <button 
                  onClick={() => setIsAddingCert(false)}
                  className="px-6 py-2.5 text-sm font-black text-slate-500 hover:text-slate-700 transition-all"
                >
                  HỦY BỎ
                </button>
                <button 
                  onClick={handleAddCertificate}
                  className="flex items-center gap-2 px-8 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                >
                  <Save size={18} />
                  LƯU HỒ SƠ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
