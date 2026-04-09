import React, { useState, useMemo, useEffect } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Search, 
  Filter, 
  ChevronRight, 
  User, 
  ShieldAlert, 
  MessageSquare, 
  Image as ImageIcon, 
  Send, 
  ExternalLink, 
  Users, 
  Zap, 
  AlertOctagon,
  Wifi,
  WifiOff,
  History,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EmergencyIncident, User as UserType, SOP } from '../types';
import { MOCK_EMERGENCY_INCIDENTS, MOCK_SOPS } from '../data/monitoringData';
import { toast } from 'sonner';

// --- Helper Functions ---

const getSeverityColor = (severity: EmergencyIncident['severity']) => {
  switch (severity) {
    case 'critical': return 'bg-red-100 text-red-700 border-red-200';
    case 'high': return 'bg-orange-100 text-orange-700 border-orange-200';
    case 'medium': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'low': return 'bg-blue-100 text-blue-700 border-blue-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const getStatusColor = (status: EmergencyIncident['status']) => {
  switch (status) {
    case 'Mới': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Đang xử lý': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'Đã kiểm soát': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'Đóng': return 'bg-slate-100 text-slate-700 border-slate-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

// --- Main Component ---

interface SafetyIncidentsProps {
  user: UserType | null;
  onLocate: (incident: EmergencyIncident) => void;
}

export const SafetyIncidents: React.FC<SafetyIncidentsProps> = ({ user, onLocate }) => {
  const [incidents, setIncidents] = useState<EmergencyIncident[]>(MOCK_EMERGENCY_INCIDENTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'Mới' | 'Đang xử lý' | 'Đã kiểm soát'>('all');
  const [isAssigning, setIsAssigning] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [pendingSync, setPendingSync] = useState<any[]>([]);

  const selectedIncident = useMemo(() => incidents.find(i => i.id === selectedId), [incidents, selectedId]);

  const filteredIncidents = useMemo(() => {
    return incidents.filter(i => {
      const matchesSearch = i.title.toLowerCase().includes(searchTerm.toLowerCase()) || i.enterpriseName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = activeFilter === 'all' || i.status === activeFilter;
      return matchesSearch && matchesFilter;
    });
  }, [incidents, searchTerm, activeFilter]);

  // SLA Monitoring
  const getSLAStatus = (deadline: string) => {
    const now = new Date();
    const due = new Date(deadline);
    const diff = due.getTime() - now.getTime();
    
    if (diff < 0) return { label: 'QUÁ HẠN', color: 'text-red-600 font-black animate-pulse' };
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    return { 
      label: `Còn ${hours > 0 ? `${hours}h ` : ''}${remainingMinutes}m`, 
      color: minutes < 30 ? 'text-amber-600 font-bold' : 'text-slate-500' 
    };
  };

  // Status Update with RBAC
  const handleUpdateStatus = (newStatus: EmergencyIncident['status']) => {
    if (!selectedIncident) return;
    
    // RBAC: Secondary enterprise accounts cannot update status
    if (user?.role === 'enterprise_user' && selectedIncident.enterpriseId !== user.enterpriseId) {
      toast.error('Bạn không có quyền cập nhật trạng thái sự cố của đơn vị khác');
      return;
    }

    const updated = incidents.map(i => {
      if (i.id === selectedIncident.id) {
        return {
          ...i,
          status: newStatus,
          timeline: [
            ...i.timeline,
            {
              id: `t-${Date.now()}`,
              status: newStatus,
              timestamp: new Date().toISOString(),
              note: `Cập nhật trạng thái thành: ${newStatus}`,
              userName: user?.fullName || 'Hệ thống'
            }
          ]
        };
      }
      return i;
    });

    setIncidents(updated);
    toast.success(`Đã cập nhật trạng thái: ${newStatus}`);
  };

  // Assign Team
  const handleAssignTeam = (teamName: string) => {
    if (!selectedIncident) return;

    const updated = incidents.map(i => {
      if (i.id === selectedIncident.id) {
        return {
          ...i,
          status: 'Đang xử lý' as const,
          assignedTeam: teamName,
          assignedAt: new Date().toISOString(),
          timeline: [
            ...i.timeline,
            {
              id: `t-${Date.now()}`,
              status: 'Đang xử lý',
              timestamp: new Date().toISOString(),
              note: `Đã gán đội ứng cứu: ${teamName}`,
              userName: user?.fullName || 'Hệ thống'
            }
          ]
        };
      }
      return i;
    });

    setIncidents(updated);
    setIsAssigning(false);
    toast.success(`Đã gán đội ${teamName}`, {
      description: 'Lệnh điều động đã được gửi qua Push Notification tới Mobile App của đội.'
    });
  };

  // Offline Simulation
  const handleAddComment = (note: string) => {
    if (!selectedIncident) return;

    const newEvent = {
      id: `t-${Date.now()}`,
      status: selectedIncident.status,
      timestamp: new Date().toISOString(),
      note,
      userName: user?.fullName || 'Khách',
      isOffline: isOffline
    };

    if (isOffline) {
      setPendingSync(prev => [...prev, { incidentId: selectedIncident.id, event: newEvent }]);
      toast.info('Đã lưu cục bộ - Đợi đồng bộ', {
        description: 'Dữ liệu sẽ tự động đẩy lên server khi có kết nối lại.'
      });
    } else {
      const updated = incidents.map(i => {
        if (i.id === selectedIncident.id) {
          return { ...i, timeline: [...i.timeline, newEvent] };
        }
        return i;
      });
      setIncidents(updated);
    }
  };

  // Network Restoration Simulation
  useEffect(() => {
    if (!isOffline && pendingSync.length > 0) {
      toast.success('Kết nối đã khôi phục', {
        description: `Đang đồng bộ ${pendingSync.length} dữ liệu hiện trường...`
      });
      
      setTimeout(() => {
        const updated = incidents.map(i => {
          const itemsToSync = pendingSync.filter(p => p.incidentId === i.id).map(p => ({ ...p.event, isOffline: false }));
          if (itemsToSync.length > 0) {
            return { ...i, timeline: [...i.timeline, ...itemsToSync] };
          }
          return i;
        });
        setIncidents(updated);
        setPendingSync([]);
        toast.success('Đồng bộ hoàn tất');
      }, 2000);
    }
  }, [isOffline]);

  return (
    <div className="h-full flex flex-col bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
            <AlertOctagon className="text-red-600" />
            ĐIỀU PHỐI SỰ CỐ & ỨNG PHÓ
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">Quản lý vòng đời sự cố và kịch bản ứng phó AI (RAG)</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsOffline(!isOffline)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${isOffline ? 'bg-orange-50 text-orange-600 border-orange-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}
          >
            {isOffline ? <WifiOff size={14} /> : <Wifi size={14} />}
            {isOffline ? 'Chế độ Ngoại tuyến' : 'Trực tuyến'}
          </button>
          <div className="h-8 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Tìm sự cố, doanh nghiệp..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs w-64 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
        {(['all', 'Mới', 'Đang xử lý', 'Đã kiểm soát'] as const).map(f => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${activeFilter === f ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}
          >
            {f === 'all' ? 'Tất cả' : f}
          </button>
        ))}
      </div>

      {/* Incident Grid */}
      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIncidents.map(incident => {
            const sla = getSLAStatus(incident.slaDeadline);
            return (
              <motion.div
                key={incident.id}
                layoutId={incident.id}
                onClick={() => setSelectedId(incident.id)}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all cursor-pointer group overflow-hidden flex flex-col"
              >
                <div className="p-5 flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase border ${getSeverityColor(incident.severity)}`}>
                      {incident.severity}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold ${sla.color}`}>{sla.label}</span>
                      <button 
                        onClick={(e) => { e.stopPropagation(); onLocate(incident); }}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Xem trên bản đồ"
                      >
                        <MapPin size={16} />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-sm font-black text-slate-900 mb-1 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                    {incident.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 line-clamp-2 mb-4 leading-relaxed">
                    {incident.description}
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                      <Clock size={12} />
                      {new Date(incident.timestamp).toLocaleString('vi-VN')}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                      <User size={12} />
                      {incident.enterpriseName}
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${getStatusColor(incident.status)}`}>
                    {incident.status}
                  </span>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-blue-600">
                    Chi tiết
                    <ChevronRight size={14} />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Incident Detail Modal */}
      <AnimatePresence>
        {selectedId && selectedIncident && (
          <div className="fixed inset-0 z-[4000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl border border-slate-200 w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-2xl border ${getSeverityColor(selectedIncident.severity)}`}>
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phiếu sự cố: {selectedIncident.id}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${getStatusColor(selectedIncident.status)}`}>
                        {selectedIncident.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">{selectedIncident.title}</h3>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => onLocate(selectedIncident)}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
                  >
                    <MapPin size={16} className="text-blue-600" />
                    Xem trên bản đồ
                  </button>
                  <button 
                    onClick={() => setSelectedId(null)}
                    className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    <XIcon size={24} />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-hidden flex">
                {/* Left Column: Info & AI */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 border-r border-slate-100">
                  {/* Description */}
                  <section>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Info size={14} />
                      Mô tả chi tiết
                    </h4>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-sm text-slate-600 leading-relaxed">
                      {selectedIncident.description}
                    </div>
                  </section>

                  {/* AI Suggestion (RAG) */}
                  <section className="relative">
                    <div className="absolute -top-2 -right-2 bg-blue-600 text-white px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest shadow-lg">
                      AI ENGINE (Epic 12)
                    </div>
                    <h4 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Zap size={14} />
                      KỊCH BẢN ỨNG PHÓ GỢI Ý (RAG)
                    </h4>
                    
                    <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-6">
                      {selectedIncident.aiSuggestion?.refusalMessage ? (
                        <div className="flex items-start gap-3 text-amber-700">
                          <ShieldAlert size={20} className="shrink-0" />
                          <p className="text-xs font-bold leading-relaxed italic">
                            {selectedIncident.aiSuggestion.refusalMessage}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <ul className="space-y-3">
                            {selectedIncident.aiSuggestion?.steps.map((step, idx) => (
                              <li key={idx} className="flex items-start gap-3 text-xs text-slate-700 font-medium">
                                <span className="flex-shrink-0 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                                  {idx + 1}
                                </span>
                                {step}
                              </li>
                            ))}
                          </ul>
                          
                          <div className="pt-4 border-t border-blue-100 mt-4">
                            <p className="text-[10px] text-slate-500 font-bold mb-2">TRÍCH DẪN NGUỒN (ZERO-HALLUCINATION):</p>
                            {selectedIncident.aiSuggestion?.citations.map(cite => (
                              <a 
                                key={cite.id}
                                href={cite.url}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-blue-200 rounded-lg text-[10px] font-bold text-blue-600 hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                              >
                                <ExternalLink size={12} />
                                {cite.reference} - {cite.title}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* SOP Snapshot Integrity */}
                  {selectedIncident.sopSnapshot && (
                    <section>
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <History size={14} />
                        BẢN CHỤP QUY TRÌNH (SOP SNAPSHOT) - TÍNH TOÀN VẸN LỊCH SỬ
                      </h4>
                      <div className="bg-slate-900 rounded-2xl p-6 text-slate-300 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                          <ShieldAlert size={80} />
                        </div>
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">SOP: {selectedIncident.sopSnapshot.sopTitle}</p>
                              <p className="text-xs font-bold text-white">Phiên bản tại thời điểm sự cố: v{selectedIncident.sopSnapshot.versionNumber}</p>
                            </div>
                            <span className="px-2 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/30 rounded text-[8px] font-black uppercase">Snapshot Verified</span>
                          </div>
                          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                            {selectedIncident.sopSnapshot.content}
                          </div>
                          <p className="text-[9px] text-slate-500 mt-3 italic">
                            * Nội dung này được bảo toàn vĩnh viễn theo hồ sơ sự cố, không thay đổi khi SOP gốc được nâng cấp.
                          </p>
                        </div>
                      </div>
                    </section>
                  )}

                  {/* Dispatching */}
                  <section>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Users size={14} />
                      Điều phối & Gán đội ứng cứu
                    </h4>
                    {selectedIncident.assignedTeam ? (
                      <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-600 text-white rounded-xl">
                            <CheckCircle2 size={18} />
                          </div>
                          <div>
                            <p className="text-xs font-black text-emerald-900">{selectedIncident.assignedTeam}</p>
                            <p className="text-[10px] text-emerald-600">Đã điều động lúc: {new Date(selectedIncident.assignedAt!).toLocaleTimeString()}</p>
                          </div>
                        </div>
                        <button className="text-[10px] font-black text-emerald-700 hover:underline">Thay đổi</button>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <button 
                          onClick={() => handleAssignTeam('Đội PCCC Số 1')}
                          className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg"
                        >
                          Gán Đội PCCC Số 1
                        </button>
                        <button 
                          onClick={() => handleAssignTeam('Đội HSE Hiện trường')}
                          className="flex-1 py-3 bg-blue-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg"
                        >
                          Gán Đội HSE
                        </button>
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Column: Timeline & Actions */}
                <div className="w-96 bg-slate-50/50 p-8 flex flex-col">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                    <History size={14} />
                    NHẬT KÝ XỬ LÝ (TIMELINE)
                  </h4>
                  
                  <div className="flex-1 overflow-y-auto space-y-6 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {selectedIncident.timeline.map((event, idx) => (
                      <div key={event.id} className="relative pl-8">
                        <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm z-10 ${idx === 0 ? 'bg-blue-600' : 'bg-slate-400'}`} />
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-black text-slate-900 uppercase">{event.status}</span>
                          <span className="text-[9px] text-slate-400 font-medium">{new Date(event.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                          <p className="text-[11px] text-slate-600 leading-relaxed mb-2">{event.note}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-slate-400">Bởi: {event.userName}</span>
                            {event.isOffline && (
                              <span className="flex items-center gap-1 text-[8px] font-black text-orange-500 uppercase">
                                <WifiOff size={10} />
                                Local
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Actions Footer */}
                  <div className="mt-8 space-y-4">
                    <div className="relative">
                      <textarea 
                        placeholder="Nhập ghi chú hiện trường..."
                        className="w-full p-4 bg-white border border-slate-200 rounded-2xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none h-24"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleAddComment(e.currentTarget.value);
                            e.currentTarget.value = '';
                          }
                        }}
                      />
                      <button className="absolute bottom-3 right-3 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-md">
                        <Send size={16} />
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleUpdateStatus('Đã kiểm soát')}
                        className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-lg"
                      >
                        Đã kiểm soát
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus('Đóng')}
                        className="flex-1 py-3 bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-300 transition-all"
                      >
                        Đóng sự cố
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const XIcon = ({ size, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
