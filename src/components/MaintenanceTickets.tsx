import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  User, 
  MapPin, 
  Wrench, 
  Image as ImageIcon, 
  History, 
  ChevronRight,
  Send,
  Plus,
  MoreVertical,
  ArrowLeft,
  Calendar,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';
import { MOCK_ASSETS, InfrastructureAsset } from './AssetInventory';

// --- Types ---

interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

interface TicketHistory {
  id: string;
  user: string;
  action: string;
  time: string;
  type: 'create' | 'assign' | 'update' | 'close' | 'upload';
  ip?: string;
}

interface MaintenanceTicket {
  id: string;
  code: string;
  title: string;
  assetName: string;
  assetId: string;
  zoneId: string;
  priority: 'Critical' | 'Normal';
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  createdAt: string;
  deadline: string;
  assignedTo?: string;
  description: string;
  checklist: ChecklistItem[];
  photosBefore: string[];
  photosAfter: string[];
  history: TicketHistory[];
  location: { lat: number; lng: number };
}

// --- Helper to generate tickets from assets ---

const generateTicketsFromAssets = (assets: InfrastructureAsset[]): MaintenanceTicket[] => {
  return assets
    .filter(asset => asset.status !== 'Tốt') // Only assets needing attention
    .map(asset => {
      const isIncident = asset.status === 'Sự cố' || asset.status === 'Mất kết nối';
      const typePrefix = isIncident ? 'INC' : 'MAI';
      
      return {
        id: `T-${asset.id}`,
        code: `${typePrefix}-2026-${asset.id.padStart(3, '0')}`,
        title: isIncident ? `Sự cố: ${asset.name}` : `Bảo trì định kỳ: ${asset.name}`,
        assetName: asset.name,
        assetId: asset.id,
        zoneId: asset.zone,
        priority: isIncident ? 'Critical' : 'Normal',
        status: asset.hasOpenTickets ? 'IN_PROGRESS' : 'OPEN',
        createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        deadline: new Date(Date.now() + 86400000).toISOString(), // 1 day from now
        assignedTo: asset.hasOpenTickets ? 'Nguyễn Văn A' : undefined,
        description: asset.description || `Yêu cầu ${isIncident ? 'xử lý sự cố' : 'bảo trì'} cho thiết bị ${asset.name}.`,
        location: asset.location,
        checklist: [
          { id: 'c1', label: 'Kiểm tra hiện trạng thiết bị', completed: asset.hasOpenTickets || false },
          { id: 'c2', label: 'Xác định nguyên nhân', completed: false },
          { id: 'c3', label: 'Thực hiện sửa chữa/thay thế', completed: false },
          { id: 'c4', label: 'Kiểm tra vận hành sau xử lý', completed: false },
        ],
        photosBefore: asset.status === 'Sự cố' ? ['https://picsum.photos/seed/broken/400/300'] : [],
        photosAfter: [],
        history: [
          { 
            id: 'h1', 
            user: 'Hệ thống', 
            action: `Tự động tạo ticket do trạng thái tài sản là ${asset.status}`, 
            time: new Date(Date.now() - 86400000).toISOString(), 
            type: 'create' 
          }
        ]
      };
    });
};

const MOCK_STAFF = [
  'Nguyễn Văn A',
  'Trần Văn B',
  'Lê Thị C',
  'Phạm Văn D'
];

// --- Components ---

interface MaintenanceTicketsProps {
  onGoToMap: () => void;
}

export const MaintenanceTickets: React.FC<MaintenanceTicketsProps> = ({ onGoToMap }) => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<MaintenanceTicket[]>(() => generateTicketsFromAssets(MOCK_ASSETS));
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);

  // ABAC Filtering
  const filteredTickets = useMemo(() => {
    return tickets.filter(t => {
      const matchesZone = user?.dataScope === 'Toàn hệ thống' || 
                         (Array.isArray(user?.dataScope) && (user?.dataScope as string[]).includes(t.zoneId));
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           t.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = !filterStatus || t.status === filterStatus;
      
      return matchesZone && matchesSearch && matchesStatus;
    }).sort((a, b) => {
      // Sort by priority (Critical first) then by deadline
      if (a.priority === 'Critical' && b.priority !== 'Critical') return -1;
      if (a.priority !== 'Critical' && b.priority === 'Critical') return 1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    });
  }, [tickets, searchQuery, filterStatus, user]);

  const selectedTicket = useMemo(() => 
    tickets.find(t => t.id === selectedTicketId), 
    [tickets, selectedTicketId]
  );

  const handleAssign = (staffName: string) => {
    if (!selectedTicketId) return;
    
    setTickets(prev => prev.map(t => {
      if (t.id === selectedTicketId) {
        return {
          ...t,
          status: 'IN_PROGRESS',
          assignedTo: staffName,
          history: [
            ...t.history,
            {
              id: `h-${Date.now()}`,
              user: user?.name || 'Admin',
              action: `Gán việc cho ${staffName}`,
              time: new Date().toISOString(),
              type: 'assign'
            }
          ]
        };
      }
      return t;
    }));
    
    setIsAssigning(false);
    toast.success(`Đã gán việc cho ${staffName}`);
    // Push notification simulation
    console.log(`Push notification sent to ${staffName}: Bạn có ticket mới ${selectedTicket?.code}`);
  };

  const handleToggleChecklist = (itemId: string) => {
    if (!selectedTicketId) return;
    setTickets(prev => prev.map(t => {
      if (t.id === selectedTicketId) {
        return {
          ...t,
          checklist: t.checklist.map(item => 
            item.id === itemId ? { ...item, completed: !item.completed } : item
          )
        };
      }
      return t;
    }));
  };

  const handleUploadPhoto = (type: 'before' | 'after') => {
    if (!selectedTicketId) return;
    const placeholderUrl = `https://picsum.photos/seed/${Date.now()}/400/300`;
    
    setTickets(prev => prev.map(t => {
      if (t.id === selectedTicketId) {
        const newPhotos = type === 'before' ? [...t.photosBefore, placeholderUrl] : [...t.photosAfter, placeholderUrl];
        return {
          ...t,
          photosBefore: type === 'before' ? newPhotos : t.photosBefore,
          photosAfter: type === 'after' ? newPhotos : t.photosAfter,
          history: [
            ...t.history,
            {
              id: `h-${Date.now()}`,
              user: user?.name || 'Kỹ thuật viên',
              action: `Tải lên hình ảnh ${type === 'before' ? 'trước' : 'sau'} xử lý`,
              time: new Date().toISOString(),
              type: 'upload'
            }
          ]
        };
      }
      return t;
    }));
    toast.success('Đã tải lên hình ảnh thành công');
  };

  const handleCloseTicket = () => {
    if (!selectedTicketId || !selectedTicket) return;
    
    // 1. Validate Checklist
    const allCompleted = selectedTicket.checklist.every(i => i.completed);
    if (!allCompleted) {
      toast.error('BẮT BUỘC: Vui lòng hoàn thành tất cả checklist trước khi đóng ticket.');
      return;
    }

    // 2. Validate Photos (Evidence)
    if (selectedTicket.photosAfter.length === 0) {
      toast.error('BẮT BUỘC: Vui lòng tải lên hình ảnh bằng chứng sau khi xử lý.');
      return;
    }

    // 3. Update Ticket Status & Audit Log (with simulated IP)
    const simulatedIP = `192.168.1.${Math.floor(Math.random() * 255)}`;
    
    setTickets(prev => prev.map(t => {
      if (t.id === selectedTicketId) {
        return {
          ...t,
          status: 'COMPLETED',
          history: [
            ...t.history,
            {
              id: `h-${Date.now()}`,
              user: user?.name || 'Kỹ thuật viên',
              action: `Đóng ticket - Thay đổi trách nhiệm pháp lý (IP: ${simulatedIP})`,
              time: new Date().toISOString(),
              type: 'close',
              ip: simulatedIP
            }
          ]
        };
      }
      return t;
    }));

    // 4. Cross-Module Sync Simulation
    
    // US 07.03 Sync: Update Asset status back to "Hoạt động tốt"
    console.log(`[SYNC] US 07.03: Cập nhật trạng thái Tài sản ${selectedTicket.assetId} thành 'Hoạt động tốt'.`);
    
    // Epic 09 Sync: If from enterprise report, close complaint and notify
    if (selectedTicket.code.startsWith('INC')) {
      console.log(`[SYNC] Epic 09: Đóng Ticket khiếu nại của Doanh nghiệp liên quan đến ${selectedTicket.code}.`);
      console.log(`[NOTIFY] Epic 09: Gửi thông báo hoàn tất xử lý cho Doanh nghiệp.`);
    }

    toast.success('Đã đóng ticket và ghi vết kiểm toán thành công. Trạng thái tài sản đã được đồng bộ.');
  };

  const getSLAStatus = (deadline: string) => {
    const diff = new Date(deadline).getTime() - new Date().getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diff < 0) return { label: 'Quá hạn', color: 'text-red-600' };
    return { label: `Còn ${hours}h ${minutes}m`, color: hours < 2 ? 'text-amber-600 animate-pulse' : 'text-slate-500' };
  };

  return (
    <div className="flex h-full bg-white overflow-hidden">
      {/* Left Sidebar (30%) */}
      <div className="w-[30%] border-r border-slate-100 flex flex-col bg-slate-50/30">
        <div className="p-6 border-b border-slate-100 bg-white">
          <h3 className="text-lg font-black text-slate-900 tracking-tight mb-4">Danh sách Ticket</h3>
          
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text"
                placeholder="Tìm mã, tên sự cố..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all outline-none"
              />
            </div>
            
            <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
              {['OPEN', 'IN_PROGRESS', 'COMPLETED'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(filterStatus === status ? null : status)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${
                    filterStatus === status 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                      : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {status === 'OPEN' ? 'Mới' : status === 'IN_PROGRESS' ? 'Đang xử lý' : 'Hoàn thành'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {filteredTickets.map(ticket => (
            <button
              key={ticket.id}
              onClick={() => setSelectedTicketId(ticket.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all group relative overflow-hidden ${
                selectedTicketId === ticket.id 
                  ? 'bg-white border-blue-200 shadow-xl shadow-blue-600/5 ring-1 ring-blue-500/20' 
                  : 'bg-white border-slate-100 hover:border-blue-100 hover:shadow-md'
              }`}
            >
              {ticket.priority === 'Critical' && (
                <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
                  <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black uppercase py-1 px-8 rotate-45 translate-x-4 -translate-y-1 shadow-sm">
                    Gấp
                  </div>
                </div>
              )}
              
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{ticket.code}</span>
                <div className={`w-2 h-2 rounded-full ${
                  ticket.status === 'OPEN' ? 'bg-blue-500' :
                  ticket.status === 'IN_PROGRESS' ? 'bg-amber-500' : 'bg-emerald-500'
                }`} />
              </div>
              
              <h4 className="text-sm font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                {ticket.title}
              </h4>
              
              <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <div className="flex items-center gap-1">
                  <Clock size={12} />
                  <span className={getSLAStatus(ticket.deadline).color}>
                    {getSLAStatus(ticket.deadline).label}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin size={12} />
                  <span>{ticket.zoneId}</span>
                </div>
              </div>
            </button>
          ))}
          
          {filteredTickets.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <ShieldAlert size={32} className="text-slate-300" />
              </div>
              <p className="text-slate-400 text-xs font-medium italic">Không tìm thấy ticket nào</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Content (70%) */}
      <div className="flex-1 flex flex-col bg-white">
        <AnimatePresence mode="wait">
          {selectedTicket ? (
            <motion.div
              key={selectedTicket.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              {/* Detail Header */}
              <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                    selectedTicket.priority === 'Critical' ? 'bg-red-50 text-red-600 shadow-red-600/10' : 'bg-blue-50 text-blue-600 shadow-blue-600/10'
                  }`}>
                    <Wrench size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-black text-blue-600 uppercase tracking-widest">{selectedTicket.code}</span>
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                        selectedTicket.priority === 'Critical' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                      }`}>
                        {selectedTicket.priority}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">{selectedTicket.title}</h2>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <button 
                    onClick={onGoToMap}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200 transition-all"
                  >
                    <MapPin size={14} /> Xem trên bản đồ
                  </button>
                  {selectedTicket.status === 'OPEN' && (
                    <button 
                      onClick={() => setIsAssigning(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                    >
                      <User size={14} /> Gán việc
                    </button>
                  )}
                  {selectedTicket.status === 'IN_PROGRESS' && (
                    <button 
                      onClick={handleCloseTicket}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20"
                    >
                      <CheckCircle2 size={14} /> Đóng Ticket
                    </button>
                  )}
                </div>
              </div>

              {/* Detail Content */}
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column: Info & Checklist */}
                  <div className="lg:col-span-2 space-y-8">
                    {/* Info Block */}
                    <section className="bg-slate-50/50 p-6 rounded-[32px] border border-slate-100">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <AlertCircle size={14} /> Thông tin gốc
                      </h4>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Tên tài sản</p>
                          <p className="text-sm font-bold text-slate-900">{selectedTicket.assetName}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Hạn xử lý (SLA)</p>
                          <p className={`text-sm font-black ${getSLAStatus(selectedTicket.deadline).color}`}>
                            {getSLAStatus(selectedTicket.deadline).label}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Mô tả sự cố</p>
                          <p className="text-sm text-slate-600 leading-relaxed">{selectedTicket.description}</p>
                        </div>
                        {selectedTicket.assignedTo && (
                          <div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Nhân viên xử lý</p>
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                <User size={12} />
                              </div>
                              <span className="text-sm font-bold text-slate-900">{selectedTicket.assignedTo}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </section>

                    {/* Checklist Block */}
                    <section className="space-y-4">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <CheckCircle2 size={14} /> Checklist xử lý
                      </h4>
                      <div className="grid grid-cols-1 gap-3">
                        {selectedTicket.checklist.map(item => (
                          <button
                            key={item.id}
                            disabled={selectedTicket.status === 'COMPLETED'}
                            onClick={() => handleToggleChecklist(item.id)}
                            className={`flex items-center gap-4 p-4 rounded-2xl border transition-all text-left ${
                              item.completed 
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                                : 'bg-white border-slate-100 text-slate-600 hover:border-blue-200'
                            }`}
                          >
                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all ${
                              item.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-200'
                            }`}>
                              {item.completed && <CheckCircle2 size={14} />}
                            </div>
                            <span className={`text-sm font-bold ${item.completed ? 'line-through opacity-70' : ''}`}>
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>

                    {/* Photo Block */}
                    <section className="space-y-6">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <ImageIcon size={14} /> Hình ảnh hiện trường
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Before */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-500 uppercase">Trước xử lý</span>
                            {selectedTicket.status !== 'COMPLETED' && (
                              <button 
                                onClick={() => handleUploadPhoto('before')}
                                className="text-[10px] font-black text-blue-600 uppercase hover:underline"
                              >
                                Tải ảnh
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {selectedTicket.photosBefore.map((url, idx) => (
                              <div key={idx} className="aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                                <img src={url} alt="Before" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                            ))}
                            {selectedTicket.photosBefore.length === 0 && (
                              <div className="col-span-2 aspect-video rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300">
                                <ImageIcon size={24} />
                                <span className="text-[10px] font-bold mt-1">Chưa có ảnh</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* After */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-500 uppercase">Sau xử lý</span>
                            {selectedTicket.status !== 'COMPLETED' && (
                              <button 
                                onClick={() => handleUploadPhoto('after')}
                                className="text-[10px] font-black text-blue-600 uppercase hover:underline"
                              >
                                Tải ảnh
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {selectedTicket.photosAfter.map((url, idx) => (
                              <div key={idx} className="aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                                <img src={url} alt="After" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                            ))}
                            {selectedTicket.photosAfter.length === 0 && (
                              <div className="col-span-2 aspect-video rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300">
                                <ImageIcon size={24} />
                                <span className="text-[10px] font-bold mt-1">Chưa có ảnh</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Right Column: History/Timeline */}
                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <History size={14} /> Lịch sử cập nhật
                    </h4>
                    
                    <div className="relative pl-6 space-y-8 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-slate-100">
                      {selectedTicket.history.map((item, idx) => (
                        <div key={item.id} className="relative">
                          <div className={`absolute -left-[23px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                            item.type === 'create' ? 'bg-blue-500' :
                            item.type === 'assign' ? 'bg-amber-500' :
                            item.type === 'close' ? 'bg-emerald-500' : 'bg-slate-400'
                          }`} />
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-900">{item.action}</p>
                            <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                              <span>{item.user}</span>
                              <span>•</span>
                              <span>{new Date(item.time).toLocaleString('vi-VN')}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <div className="w-24 h-24 bg-slate-50 rounded-[40px] flex items-center justify-center mb-6 border border-slate-100">
                <Wrench size={48} className="text-slate-200" />
              </div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2">Chọn một Ticket để xem chi tiết</h3>
              <p className="text-slate-400 text-sm font-medium max-w-xs">
                Vui lòng chọn một lệnh bảo trì hoặc sự cố từ danh sách bên trái để bắt đầu xử lý.
              </p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Assignment Modal */}
      <AnimatePresence>
        {isAssigning && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAssigning(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <h3 className="text-xl font-black text-slate-900 tracking-tight mb-6">Gán việc cho nhân viên</h3>
                <div className="space-y-2">
                  {MOCK_STAFF.map(staff => (
                    <button
                      key={staff}
                      onClick={() => handleAssign(staff)}
                      className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <User size={20} />
                        </div>
                        <span className="text-sm font-bold text-slate-700">{staff}</span>
                      </div>
                      <ChevronRight size={16} className="text-slate-300" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setIsAssigning(false)}
                  className="px-6 py-2 text-xs font-black text-slate-500 uppercase tracking-widest hover:text-slate-900 transition-colors"
                >
                  Hủy bỏ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
