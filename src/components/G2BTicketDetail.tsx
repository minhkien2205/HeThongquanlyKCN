import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Clock, CheckCircle2, AlertCircle, Send, Paperclip, 
  Lock, Eye, FileText, Zap, ArrowRight, ShieldCheck,
  User, Building2, Calendar, Tag, AlertTriangle,
  Download, Printer, Share2, MoreVertical, CheckSquare,
  Wrench, FileSignature, ExternalLink, MessageSquare, Loader2
} from 'lucide-react';
import { TicketG2B, User as UserType, SLARule } from '../types';
import { MOCK_SLA_RULES } from '../data/mockData';
import { toast } from 'sonner';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// SLA Calculation Helper
const getSLAStatus = (ticket: TicketG2B, rules: SLARule[], now: number = Date.now()) => {
  if (ticket.status === 'Hoàn thành') return { status: 'normal', remaining: 0, text: 'Đã hoàn thành' };
  
  const rule = rules.find(r => r.ticketType === ticket.category && r.status === 'active');
  if (!rule) return { status: 'normal', remaining: 0, text: 'Không có SLA' };

  const startTime = new Date(ticket.slaStartTime || ticket.date).getTime();
  
  let elapsed = ticket.slaAccumulatedTime || 0;
  if (ticket.status !== 'Chờ bổ sung') {
    elapsed += (now - startTime);
  }

  const commitmentMs = rule.commitmentTime * 60 * 60 * 1000;
  const reminderMs = rule.reminderTime * 60 * 60 * 1000;
  const remaining = commitmentMs - elapsed;

  if (remaining < 0) {
    return { status: 'overdue', remaining, text: `Quá hạn ${Math.abs(Math.floor(remaining / (60 * 60 * 1000)))}h` };
  } else if (remaining <= reminderMs) {
    return { status: 'warning', remaining, text: `Còn ${Math.floor(remaining / (60 * 60 * 1000))}h` };
  }
  return { status: 'normal', remaining, text: `Còn ${Math.floor(remaining / (60 * 60 * 1000))}h` };
};

interface G2BTicketDetailProps {
  ticket: TicketG2B;
  user: UserType | null;
  onClose: () => void;
  onUpdate: (updatedTicket: TicketG2B) => void;
}

const G2BTicketDetail: React.FC<G2BTicketDetailProps> = ({ ticket, user, onClose, onUpdate }) => {
  const [activeMode, setActiveMode] = useState<'public' | 'internal'>('public');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  // US 09.03: Ràng buộc Phân tuyến Phòng ban
  const canAccess = () => {
    if (!user) return false;
    if (user.role === 'Super Admin') return true;
    
    // Logic: Infrastructure specialist can only see Infrastructure tickets, etc.
    const deptToCategory: Record<string, string> = {
      'ha_tang': 'Hạ tầng',
      'moi_truong': 'Môi trường',
      'hanh_chinh': 'Hành chính'
    };

    if (user.departmentId && deptToCategory[user.departmentId]) {
      return ticket.category === deptToCategory[user.departmentId];
    }

    return true; // Default allow for other roles for now
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ticket.messages]);

  if (!canAccess()) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-8">
        <div className="bg-red-50 p-12 rounded-3xl border-2 border-red-100 text-center max-w-md shadow-2xl">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="text-red-600" size={40} />
          </div>
          <h2 className="text-3xl font-black text-slate-900 mb-4">403 - Access Denied</h2>
          <p className="text-slate-600 font-medium leading-relaxed mb-8">
            Bạn không có quyền xem hồ sơ này. Ticket này thuộc quyền phụ trách của phòng ban khác.
          </p>
          <button 
            onClick={onClose}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            Quay lại Danh sách
          </button>
        </div>
      </div>
    );
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSending) return;

    setIsSending(true);
    
    // US 09.03: Ghi vết Kiểm toán Bất biến
    const auditLog = {
      ticketId: ticket.id,
      action: activeMode === 'public' ? 'SEND_PUBLIC_MESSAGE' : 'SEND_INTERNAL_NOTE',
      user: user?.fullName,
      timestamp: new Date().toISOString(),
      ip: '14.232.x.x'
    };
    console.log('Audit Log [Immutable]:', auditLog);

    setTimeout(() => {
      const newMessage = {
        id: Date.now().toString(),
        senderId: user?.id || 'admin',
        senderName: user?.fullName || 'Cán bộ BQL',
        content: message,
        timestamp: new Date().toISOString(),
        isPublic: activeMode === 'public'
      };

      const updatedTicket: TicketG2B = {
        ...ticket,
        messages: [...ticket.messages, newMessage],
        updatedAt: new Date().toISOString()
      };

      onUpdate(updatedTicket);
      setMessage('');
      setIsSending(false);
      toast.success(activeMode === 'public' ? 'Đã gửi phản hồi cho doanh nghiệp' : 'Đã lưu ghi chú nội bộ');
    }, 500);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // US 09.03: Chặn File đính kèm Nội bộ vi phạm
    const maxSize = 10 * 1024 * 1024; // 10MB
    const forbiddenExts = ['.exe', '.bat', '.sh', '.cmd'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (file.size > maxSize) {
      toast.error('File vượt quá dung lượng cho phép (Tối đa 10MB)');
      return;
    }

    if (forbiddenExts.includes(fileExt)) {
      toast.error('Định dạng file không được phép vì lý do bảo mật');
      return;
    }

    toast.success(`Đã đính kèm: ${file.name}`);
  };

  // US 09.03: Rẽ nhánh Hành chính - Ký số & Đồng bộ
  const handleSignAndSync = () => {
    setIsProcessingAction(true);
    toast.loading('Đang khởi tạo plugin Ký số (SmartCA)...');

    setTimeout(() => {
      toast.dismiss();
      toast.success('Đã ký số thành công lên file kết quả PDF');
      
      toast.loading('Đang đồng bộ dữ liệu lên Cổng Dịch vụ công Quốc gia...');
      
      setTimeout(() => {
        toast.dismiss();
        toast.success('Đồng bộ Cổng DVC Quốc gia thành công');
        
        const now = new Date().getTime();
        const startTime = new Date(ticket.slaStartTime || ticket.date).getTime();
        const finalAccumulated = ticket.status === 'Chờ bổ sung' 
          ? (ticket.slaAccumulatedTime || 0) 
          : (ticket.slaAccumulatedTime || 0) + (now - startTime);

        const updatedTicket: TicketG2B = {
          ...ticket,
          status: 'Hoàn thành',
          slaAccumulatedTime: finalAccumulated,
          updatedAt: new Date().toISOString(),
          timeline: [
            { status: 'Hoàn thành', date: new Date().toISOString(), note: 'Đã ký số và trả kết quả qua Cổng DVC Quốc gia', user: user?.fullName },
            ...ticket.timeline
          ]
        };
        onUpdate(updatedTicket);
        setIsProcessingAction(false);
      }, 1500);
    }, 2000);
  };

  // US 09.03: Rẽ nhánh Hạ tầng - Sinh Lệnh bảo trì
  const handleCreateWorkOrder = () => {
    toast.info('Đang trích xuất dữ liệu Ticket sang phân hệ Hạ tầng...');
    
    setTimeout(() => {
      toast.success('Đã tạo Lệnh bảo trì (Work Order) liên kết thành công');
      
      const updatedTicket: TicketG2B = {
        ...ticket,
        linkedWorkOrderId: `WO-${Date.now().toString().slice(-6)}`,
        workOrderStatus: 'pending',
        updatedAt: new Date().toISOString(),
        timeline: [
          { status: 'Đang xử lý', date: new Date().toISOString(), note: 'Đã sinh Lệnh bảo trì tự động cho bộ phận kỹ thuật', user: user?.fullName },
          ...ticket.timeline
        ]
      };
      onUpdate(updatedTicket);
    }, 1000);
  };

  // US 09.03: Chặn Đóng Ticket Hạ tầng Trái phép
  const handleCloseTicket = () => {
    if (ticket.category === 'Hạ tầng' && ticket.linkedWorkOrderId && ticket.workOrderStatus !== 'completed') {
      toast.error('Không thể đóng Ticket khi Lệnh bảo trì liên kết chưa được hoàn tất.');
      return;
    }

    const now = new Date().getTime();
    const startTime = new Date(ticket.slaStartTime || ticket.date).getTime();
    const finalAccumulated = ticket.status === 'Chờ bổ sung' 
      ? (ticket.slaAccumulatedTime || 0) 
      : (ticket.slaAccumulatedTime || 0) + (now - startTime);

    const updatedTicket: TicketG2B = {
      ...ticket,
      status: 'Hoàn thành',
      slaAccumulatedTime: finalAccumulated,
      updatedAt: new Date().toISOString(),
      timeline: [
        { status: 'Hoàn thành', date: new Date().toISOString(), note: 'Đã đóng Ticket thủ công', user: user?.fullName },
        ...ticket.timeline
      ]
    };
    onUpdate(updatedTicket);
    toast.success('Đã đóng Ticket thành công');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-7xl h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200"
      >
        {/* Header */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm",
              ticket.category === 'Hạ tầng' ? "bg-blue-50 text-blue-600" :
              ticket.category === 'Môi trường' ? "bg-emerald-50 text-emerald-600" :
              ticket.category === 'Hành chính' ? "bg-amber-50 text-amber-600" : "bg-slate-50 text-slate-600"
            )}>
              {ticket.category === 'Hạ tầng' ? <Zap size={24} /> :
               ticket.category === 'Môi trường' ? <AlertCircle size={24} /> :
               ticket.category === 'Hành chính' ? <FileText size={24} /> : <MessageSquare size={24} />}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-black text-slate-400 tracking-widest uppercase">{ticket.id}</span>
                <span className={cn(
                  "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider",
                  ticket.priority === 'Khẩn cấp' ? "bg-red-100 text-red-600" :
                  ticket.priority === 'Cao' ? "bg-orange-100 text-orange-600" :
                  ticket.priority === 'Trung bình' ? "bg-blue-100 text-blue-600" : "bg-slate-100 text-slate-600"
                )}>
                  {ticket.priority}
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight leading-tight mt-0.5">{ticket.title}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
              <Printer size={20} />
            </button>
            <button className="p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all">
              <Share2 size={20} />
            </button>
            <div className="w-px h-6 bg-slate-100 mx-2"></div>
            <button 
              onClick={onClose}
              className="p-2.5 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* US 09.03: Khởi tạo Giao diện Split-view */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Column: Static Info */}
          <div className="w-1/3 border-right border-slate-100 overflow-auto p-8 bg-slate-50/50">
            <section className="mb-10">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Building2 size={14} /> Thông tin Doanh nghiệp
              </h3>
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 font-black text-lg">
                    {ticket.companyName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 leading-tight">{ticket.companyName}</h4>
                    <p className="text-xs text-slate-500 mt-1">ID: {ticket.companyId}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Lĩnh vực:</span>
                    <span className="font-bold text-slate-700">{ticket.category}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Ngày gửi:</span>
                    <span className="font-bold text-slate-700">{new Date(ticket.date).toLocaleDateString('vi-VN')}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">SLA:</span>
                    <div className="flex items-center gap-1.5">
                      <Clock size={14} className={cn(
                        getSLAStatus(ticket, MOCK_SLA_RULES, currentTime).status === 'overdue' ? "text-red-500" :
                        getSLAStatus(ticket, MOCK_SLA_RULES, currentTime).status === 'warning' ? "text-amber-500" :
                        "text-slate-400"
                      )} />
                      <span className={cn(
                        "font-bold",
                        getSLAStatus(ticket, MOCK_SLA_RULES, currentTime).status === 'overdue' ? "text-red-600" :
                        getSLAStatus(ticket, MOCK_SLA_RULES, currentTime).status === 'warning' ? "text-amber-600" :
                        "text-slate-700"
                      )}>{getSLAStatus(ticket, MOCK_SLA_RULES, currentTime).text}</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mb-10">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <FileText size={14} /> Nội dung chi tiết
              </h3>
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {ticket.description}
                </p>
                {ticket.attachments && ticket.attachments.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-50">
                    <p className="text-xs font-bold text-slate-400 uppercase mb-3">File đính kèm</p>
                    <div className="space-y-2">
                      {ticket.attachments.map((file, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group hover:border-indigo-200 transition-all cursor-pointer">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <FileText className="text-indigo-500 shrink-0" size={18} />
                            <span className="text-sm font-medium text-slate-700 truncate">{file.name}</span>
                          </div>
                          <Download size={16} className="text-slate-400 group-hover:text-indigo-500" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Clock size={14} /> Lịch sử xử lý
              </h3>
              <div className="space-y-6 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                {ticket.timeline.map((event, idx) => (
                  <div key={idx} className="relative pl-10">
                    <div className={cn(
                      "absolute left-0 top-1 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center shadow-sm",
                      event.status === 'Hoàn thành' ? "bg-emerald-500 text-white" :
                      event.status === 'Mới' ? "bg-blue-500 text-white" : "bg-amber-500 text-white"
                    )}>
                      {event.status === 'Hoàn thành' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-slate-900">{event.status}</span>
                        <span className="text-[10px] font-medium text-slate-400">{new Date(event.date).toLocaleString('vi-VN')}</span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">{event.note}</p>
                      {event.user && <p className="text-[10px] font-bold text-indigo-600 mt-1">Bởi: {event.user}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Dynamic Interaction */}
          <div className="flex-1 flex flex-col bg-white overflow-hidden">
            {/* US 09.03: Chuyển đổi Không gian Chat Nội bộ và Công khai */}
            <div className="px-8 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                  onClick={() => setActiveMode('public')}
                  className={cn(
                    "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                    activeMode === 'public' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  <MessageSquare size={16} /> Trả lời Doanh nghiệp
                </button>
                <button 
                  onClick={() => setActiveMode('internal')}
                  className={cn(
                    "px-6 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
                    activeMode === 'internal' ? "bg-amber-100 text-amber-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  <Lock size={16} /> Ghi chú Nội bộ
                </button>
              </div>

              {/* US 09.03: Hiển thị Công cụ rẽ nhánh theo Loại Ticket */}
              <div className="flex items-center gap-3">
                {ticket.category === 'Hành chính' && (
                  <>
                    <button 
                      onClick={() => {
                        const now = new Date().getTime();
                        const startTime = new Date(ticket.slaStartTime || ticket.date).getTime();
                        const updatedTicket: TicketG2B = {
                          ...ticket,
                          status: 'Chờ bổ sung',
                          slaPausedAt: new Date().toISOString(),
                          slaAccumulatedTime: (ticket.slaAccumulatedTime || 0) + (now - startTime),
                          updatedAt: new Date().toISOString(),
                          timeline: [
                            { status: 'Chờ bổ sung', date: new Date().toISOString(), note: 'Yêu cầu doanh nghiệp bổ sung hồ sơ', user: user?.fullName },
                            ...ticket.timeline
                          ]
                        };
                        onUpdate(updatedTicket);
                        toast.success('Đã gửi yêu cầu bổ sung hồ sơ cho doanh nghiệp và tạm dừng SLA');
                      }}
                      disabled={ticket.status === 'Chờ bổ sung'}
                      className="px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-xs font-bold border border-amber-100 hover:bg-amber-100 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <ArrowRight size={14} /> Yêu cầu bổ sung hồ sơ
                    </button>
                    {ticket.status === 'Chờ bổ sung' && (
                      <button 
                        onClick={() => {
                          const updatedTicket: TicketG2B = {
                            ...ticket,
                            status: 'Đang xử lý',
                            slaPausedAt: undefined,
                            slaStartTime: new Date().toISOString(),
                            updatedAt: new Date().toISOString(),
                            timeline: [
                              { status: 'Đang xử lý', date: new Date().toISOString(), note: 'Doanh nghiệp đã bổ sung hồ sơ, tiếp tục xử lý', user: user?.fullName },
                              ...ticket.timeline
                            ]
                          };
                          onUpdate(updatedTicket);
                          toast.success('Đã tiếp tục xử lý và rã đông SLA');
                        }}
                        className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-xs font-bold border border-blue-100 hover:bg-blue-100 transition-all flex items-center gap-2"
                      >
                        <Clock size={14} /> Tiếp tục xử lý
                      </button>
                    )}
                    <button 
                      onClick={handleSignAndSync}
                      disabled={isProcessingAction}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      <FileSignature size={14} /> Duyệt & Ký số trả kết quả
                    </button>
                  </>
                )}
                {(ticket.category === 'Hạ tầng' || ticket.category === 'Môi trường') && (
                  <button 
                    onClick={handleCreateWorkOrder}
                    disabled={!!ticket.linkedWorkOrderId}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2",
                      ticket.linkedWorkOrderId 
                        ? "bg-slate-100 text-slate-500 cursor-not-allowed" 
                        : "bg-blue-600 text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
                    )}
                  >
                    <Wrench size={14} /> {ticket.linkedWorkOrderId ? `Đã liên kết ${ticket.linkedWorkOrderId}` : 'Tạo Lệnh Bảo trì (Work Order)'}
                  </button>
                )}
                {ticket.status !== 'Hoàn thành' && (
                  <button 
                    onClick={handleCloseTicket}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition-all flex items-center gap-2"
                  >
                    <CheckSquare size={14} /> Đóng Ticket
                  </button>
                )}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-auto p-8 space-y-6">
              {ticket.messages.map((msg) => {
                // US 09.03: Đảm bảo tin nhắn nội bộ không bao giờ hiển thị trên Cổng Doanh nghiệp
                // (This component is for Admin, so we show both but with clear visual distinction)
                const isOwn = msg.senderId === user?.id;
                
                return (
                  <div key={msg.id} className={cn(
                    "flex flex-col",
                    isOwn ? "items-end" : "items-start"
                  )}>
                    <div className={cn(
                      "max-w-[80%] rounded-2xl p-4 shadow-sm relative",
                      !msg.isPublic ? "bg-amber-50 border border-amber-100" : 
                      isOwn ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-900"
                    )}>
                      {!msg.isPublic && (
                        <div className="absolute -top-2.5 left-4 px-2 py-0.5 bg-amber-200 text-amber-900 text-[8px] font-black uppercase rounded-full flex items-center gap-1 border border-amber-300">
                          <Lock size={8} /> Ghi chú Nội bộ
                        </div>
                      )}
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-wider",
                          isOwn ? "text-indigo-100" : "text-slate-400"
                        )}>
                          {msg.senderName}
                        </span>
                        <span className={cn(
                          "text-[10px]",
                          isOwn ? "text-indigo-200" : "text-slate-400"
                        )}>
                          {new Date(msg.timestamp).toLocaleTimeString('vi-VN')}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            {/* US 09.03: Giao diện soạn thảo BẮT BUỘC thay đổi màu nền */}
            <div className={cn(
              "p-6 border-t border-slate-100 transition-all",
              activeMode === 'internal' ? "bg-amber-50/50" : "bg-white"
            )}>
              <form onSubmit={handleSendMessage} className="relative">
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={activeMode === 'public' ? "Nhập phản hồi cho doanh nghiệp..." : "Nhập ghi chú nội bộ (chỉ cán bộ nhìn thấy)..."}
                  className={cn(
                    "w-full bg-slate-50 border-2 border-slate-100 focus:border-indigo-500 rounded-2xl p-4 pr-32 text-sm outline-none transition-all min-h-[100px] resize-none",
                    activeMode === 'internal' && "focus:border-amber-500 bg-white"
                  )}
                />
                <div className="absolute right-4 bottom-4 flex items-center gap-2">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload}
                    className="hidden" 
                  />
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                  >
                    <Paperclip size={20} />
                  </button>
                  <button 
                    type="submit"
                    disabled={!message.trim() || isSending}
                    className={cn(
                      "p-2.5 rounded-xl transition-all shadow-lg",
                      activeMode === 'internal' 
                        ? "bg-amber-600 text-white hover:bg-amber-700 shadow-amber-600/20" 
                        : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-600/20",
                      (!message.trim() || isSending) && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    {isSending ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                  </button>
                </div>
              </form>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                  {activeMode === 'internal' ? (
                    <><Lock size={10} /> Nội dung này sẽ không hiển thị với Doanh nghiệp</>
                  ) : (
                    <><Eye size={10} /> Doanh nghiệp sẽ nhận được thông báo về phản hồi này</>
                  )}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">Phím tắt: Enter để gửi</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default G2BTicketDetail;
