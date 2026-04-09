import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, MessageSquare, Send, Paperclip, Clock, 
  CheckCircle2, AlertCircle, Loader2, Bot, User, 
  ChevronRight, Filter, MoreHorizontal, X, FileText,
  ShieldCheck, ArrowRight, ExternalLink, Zap, Star,
  ThumbsUp, ThumbsDown, MessageCircle
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { TicketG2B, AIChatMessage } from '../types';
import { MOCK_TICKETS, MOCK_ENTERPRISES } from '../data/mockData';
import { GoogleGenAI } from "@google/genai";
import { toast } from 'sonner';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Background Job Simulation for DVC Sync
const syncToNationalDVCPortal = async (ticketId: string, csat: any) => {
  console.log(`[Queue] Adding CSAT sync task for ticket ${ticketId} to Message Queue (RabbitMQ/Hangfire)...`);
  
  // Simulate background processing
  setTimeout(async () => {
    console.log(`[Background Job] Processing CSAT sync for ${ticketId}...`);
    let retries = 3;
    let success = false;
    
    while (retries > 0 && !success) {
      try {
        // Simulate API call to National DVC Portal
        console.log(`[API] Calling National DVC Portal API (Attempt ${4 - retries})...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (Math.random() > 0.2) { // 80% success rate
          success = true;
          console.log(`[Background Job] Successfully synced CSAT for ${ticketId} to National DVC Portal.`);
        } else {
          throw new Error('Network timeout or DVC Portal maintenance');
        }
      } catch (err) {
        retries--;
        console.warn(`[Background Job] Sync failed for ${ticketId}. Retries left: ${retries}`);
        if (retries === 0) {
          console.error(`[Background Job] Failed to sync CSAT for ${ticketId} after 3 attempts.`);
        }
      }
    }
  }, 2000);
};

const CSATModal: React.FC<{
  ticket: TicketG2B;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
  onSkip: () => void;
}> = ({ ticket, onClose, onSubmit, onSkip }) => {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState('');

  const getRatingLabel = (r: number) => {
    switch (r) {
      case 1: return 'Rất không hài lòng';
      case 2: return 'Không hài lòng';
      case 3: return 'Bình thường';
      case 4: return 'Hài lòng';
      case 5: return 'Rất hài lòng';
      default: return 'Vui lòng chọn mức độ hài lòng';
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden"
      >
        <div className="p-8 text-center">
          <div className="w-20 h-20 bg-indigo-100 rounded-3xl flex items-center justify-center text-indigo-600 mx-auto mb-6">
            <ThumbsUp size={40} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Đánh giá dịch vụ</h2>
          <p className="text-slate-500 text-sm font-medium mb-8">
            Yêu cầu <span className="font-bold text-indigo-600">#{ticket.id}</span> đã hoàn thành. 
            Vui lòng dành chút thời gian để đánh giá chất lượng phục vụ của chúng tôi.
          </p>

          {/* Star Rating */}
          <div className="flex flex-col items-center gap-4 mb-8">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="transition-transform hover:scale-125 active:scale-95"
                >
                  <Star 
                    size={40} 
                    className={cn(
                      "transition-colors",
                      (hoverRating || rating) >= star 
                        ? "fill-amber-400 text-amber-400" 
                        : "text-slate-200"
                    )}
                  />
                </button>
              ))}
            </div>
            <span className={cn(
              "text-sm font-bold uppercase tracking-wider",
              rating > 0 ? "text-amber-600" : "text-slate-400"
            )}>
              {getRatingLabel(hoverRating || rating)}
            </span>
          </div>

          {/* Comment Box */}
          <div className="space-y-2 text-left mb-8">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Ý kiến góp ý tự do</label>
            <textarea 
              rows={3}
              placeholder="Nhập ý kiến của bạn để chúng tôi cải thiện dịch vụ tốt hơn..."
              className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl text-sm text-slate-900 transition-all outline-none resize-none"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-3">
            <button
              disabled={rating === 0}
              onClick={() => onSubmit(rating, comment)}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50 disabled:shadow-none"
            >
              Gửi đánh giá & Hoàn tất
            </button>
            <button
              onClick={onSkip}
              className="w-full py-4 bg-white text-slate-500 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all"
            >
              Bỏ qua
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const G2BEnterprisePortal: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketG2B[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'open' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<TicketG2B | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  
  // CSAT State
  const [showCSAT, setShowCSAT] = useState(false);
  const [csatTicket, setCsatTicket] = useState<TicketG2B | null>(null);

  useEffect(() => {
    if (selectedTicket && 
        selectedTicket.status === 'Hoàn thành' && 
        selectedTicket.category === 'Hành chính' && 
        !selectedTicket.csat && 
        !selectedTicket.isCsatSkipped) {
      setShowCSAT(true);
      setCsatTicket(selectedTicket);
    }
  }, [selectedTicket]);

  const handleCSATSubmit = (rating: number, comment: string) => {
    if (!csatTicket) return;

    // Backend check: Prevent re-evaluation (Simulated)
    if (csatTicket.csat) {
      toast.error('Ticket này đã được đánh giá và ghi nhận. Dữ liệu không thể thay đổi.');
      setShowCSAT(false);
      return;
    }

    const updatedTicket: TicketG2B = {
      ...csatTicket,
      csat: {
        rating,
        comment,
        submittedAt: new Date().toISOString(),
        isSyncedToDVC: false,
        dvcSyncRetryCount: 0
      }
    };

    // Update local state
    setTickets(prev => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
    setShowCSAT(false);

    // US 09.05: Audit Trail & Sync Simulation
    console.log(`[Audit Trail] User ${user?.username} submitted CSAT for ticket ${csatTicket.id}: Rating=${rating}, Comment="${comment}" at ${new Date().toISOString()}`);
    console.log(`[Queue] CSAT data for ticket ${csatTicket.id} added to synchronization queue for National DVC Portal.`);

    // Trigger Background Job for DVC Sync
    syncToNationalDVCPortal(updatedTicket.id, updatedTicket.csat);

    toast.success('Cảm ơn bạn đã đánh giá! Dữ liệu đang được đồng bộ lên Cổng DVC Quốc gia.');
  };

  const handleCSATSkip = () => {
    if (!csatTicket) return;

    const updatedTicket: TicketG2B = {
      ...csatTicket,
      isCsatSkipped: true
    };

    setTickets(prev => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
    setShowCSAT(false);
  };
  
  // AI Chat State
  const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Xin chào! Tôi là Trợ lý AI của Ban Quản lý. Tôi có thể giúp bạn giải đáp các thủ tục hành chính, quy định KCN hoặc hỗ trợ bạn tạo yêu cầu mới. Bạn cần giúp gì hôm nay?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAITyping, setIsAITyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // New Ticket State
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    category: 'Khác' as TicketG2B['category'],
    priority: 'Trung bình' as TicketG2B['priority'],
    attachments: [] as File[]
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (user) {
      // Data Scope Constraint: Only show tickets for the user's company
      // For Super Admin, show all for demo purposes, but normally filtered by companyId
      const userEnterpriseId = user.enterpriseId || (user.role === 'Doanh nghiệp thứ cấp' ? 'e1' : undefined);
      const filtered = MOCK_TICKETS.filter(t => 
        user.role === 'Super Admin' || t.companyId === userEnterpriseId
      );
      setTickets(filtered);
    }
  }, [user]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAITyping) return;

    const userMessage: AIChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date().toISOString()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setIsAITyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = "gemini-3-flash-preview";
      
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [{ text: `Bạn là trợ lý AI thông minh của Ban Quản lý Khu Công nghiệp. 
            Hãy trả lời câu hỏi sau của doanh nghiệp dựa trên kiến thức về thủ tục hành chính, quy định xây dựng, môi trường và hạ tầng KCN.
            BẮT BUỘC: Nếu có thể, hãy trích dẫn nguồn luật hoặc thông tư liên quan.
            Câu hỏi: ${chatInput}` }]
          }
        ],
        config: {
          systemInstruction: "Bạn là trợ lý AI hỗ trợ doanh nghiệp trong KCN. Trả lời chuyên nghiệp, chính xác, có trích dẫn nguồn luật. Sử dụng streaming response nếu có thể (giả lập bằng hiệu ứng UI).",
        }
      });

      const aiResponse: AIChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.text || 'Xin lỗi, tôi không thể trả lời câu hỏi này ngay bây giờ.',
        timestamp: new Date().toISOString(),
        citations: [
          { id: '1', title: 'Nghị định 35/2022/NĐ-CP về quản lý KCN và KKT', recordId: 'ref-1', url: '#' },
          { id: '2', title: 'Thông tư 06/2020/TT-BKHĐT', recordId: 'ref-2', url: '#' }
        ]
      };

      setChatMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('AI Chat Error:', error);
      toast.error('Trợ lý AI đang bận, vui lòng thử lại sau.');
    } finally {
      setIsAITyping(false);
    }
  };

  const analyzeTicket = async () => {
    if (!newTicket.description || newTicket.description.length < 10) return;
    
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Phân tích nội dung yêu cầu sau và trả về JSON gồm category (Hạ tầng, Môi trường, Hành chính, Khác) và priority (Thấp, Trung bình, Cao, Khẩn cấp).
        Nội dung: ${newTicket.title} - ${newTicket.description}`,
        config: {
          responseMimeType: "application/json"
        }
      });

      const result = JSON.parse(response.text);
      setNewTicket(prev => ({
        ...prev,
        category: result.category || 'Khác',
        priority: result.priority || 'Trung bình'
      }));
      toast.success('AI đã tự động phân loại yêu cầu');
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    
    const userEnterpriseId = user?.enterpriseId || (user?.role === 'Doanh nghiệp thứ cấp' ? 'e1' : 'e1');
    const company = MOCK_ENTERPRISES.find(e => e.id === userEnterpriseId);
    
    const ticket: TicketG2B = {
      id: `T-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      title: newTicket.title,
      description: newTicket.description,
      companyId: userEnterpriseId,
      companyName: company?.name || 'Công ty của bạn',
      status: 'Mới',
      category: newTicket.category,
      priority: newTicket.priority,
      date: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      timeline: [
        { status: 'Mới', date: new Date().toISOString(), note: 'Yêu cầu đã được gửi thành công.' }
      ],
      messages: []
    };

    setTickets([ticket, ...tickets]);
    setIsCreateModalOpen(false);
    setNewTicket({
      title: '',
      description: '',
      category: 'Khác',
      priority: 'Trung bình',
      attachments: []
    });
    
    // Audit Log Requirement
    console.log('Audit Log [US 09.01]:', {
      ticketId: ticket.id,
      user: user?.email,
      ip: '192.168.1.1', // Mock IP
      timestamp: new Date().toISOString(),
      action: 'CREATE_TICKET'
    });

    toast.success('Gửi yêu cầu thành công! BQL sẽ phản hồi sớm nhất.');
  };

  const filteredTickets = tickets.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         t.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'open' && t.status !== 'Hoàn thành') ||
                      (activeTab === 'completed' && t.status === 'Hoàn thành');
    return matchesSearch && matchesTab;
  });

  return (
    <div className="h-full flex flex-col bg-slate-50 relative overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3 font-verdana not-italic">
            <ShieldCheck className="text-indigo-600" size={28} />
            CỔNG DỊCH VỤ CÔNG G2B
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            {user?.role === 'Doanh nghiệp thứ cấp' 
              ? `Doanh nghiệp: ${MOCK_ENTERPRISES.find(e => e.id === (user.enterpriseId || 'e1'))?.name || 'Samsung Electronics'}`
              : 'Dành cho Doanh nghiệp'} • Kết nối trực tiếp với Ban Quản lý
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Tìm kiếm yêu cầu..."
              className="pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl text-sm w-64 transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
          >
            <Plus size={18} />
            Tạo Yêu cầu mới
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        {/* Stats & Filters */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            {(['all', 'open', 'completed'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-6 py-2 rounded-lg text-sm font-bold transition-all",
                  activeTab === tab 
                    ? "bg-slate-900 text-white shadow-md" 
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                )}
              >
                {tab === 'all' ? 'Tất cả' : tab === 'open' ? 'Đang xử lý' : 'Đã hoàn thành'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-slate-600 font-medium">Mới: {tickets.filter(t => t.status === 'Mới').length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span className="text-slate-600 font-medium">Đang xử lý: {tickets.filter(t => t.status === 'Đang xử lý').length}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-slate-600 font-medium">Hoàn thành: {tickets.filter(t => t.status === 'Hoàn thành').length}</span>
            </div>
          </div>
        </div>

        {/* Ticket Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTickets.map((ticket) => (
            <motion.div
              key={ticket.id}
              layoutId={ticket.id}
              onClick={() => setSelectedTicket(ticket)}
              className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <span className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                  ticket.status === 'Mới' ? "bg-blue-100 text-blue-700" :
                  ticket.status === 'Đang xử lý' ? "bg-amber-100 text-amber-700" :
                  ticket.status === 'Chờ bổ sung' ? "bg-purple-100 text-purple-700" :
                  "bg-emerald-100 text-emerald-700"
                )}>
                  {ticket.status}
                </span>
                <span className="text-[10px] font-mono text-slate-400 uppercase">{ticket.id}</span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors">
                {ticket.title}
              </h3>
              <p className="text-sm text-slate-500 mb-6 line-clamp-2 leading-relaxed">
                {ticket.description}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                    <Clock size={14} />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {new Date(ticket.date).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-0.5 rounded",
                    ticket.priority === 'Khẩn cấp' ? "bg-red-100 text-red-600" :
                    ticket.priority === 'Cao' ? "bg-orange-100 text-orange-600" :
                    "bg-slate-100 text-slate-600"
                  )}>
                    {ticket.priority}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* AI Chatbot Toggle Button */}
      <button 
        onClick={() => setIsAIChatOpen(!isAIChatOpen)}
        className={cn(
          "fixed bottom-8 right-8 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all z-50 group",
          isAIChatOpen ? "bg-slate-900 text-white rotate-90" : "bg-indigo-600 text-white hover:scale-110"
        )}
      >
        {isAIChatOpen ? <X size={28} /> : <Bot size={28} />}
        {!isAIChatOpen && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-full animate-bounce">
            AI
          </span>
        )}
      </button>

      {/* AI Chat Window */}
      <AnimatePresence>
        {isAIChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-28 right-8 w-[400px] h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden z-50"
          >
            {/* Chat Header */}
            <div className="bg-indigo-600 p-6 text-white shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="font-black tracking-tight">Trợ lý AI G2B</h3>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                    <span className="text-[10px] font-bold text-indigo-100 uppercase tracking-widest">Đang trực tuyến</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
              {chatMessages.map((msg) => (
                <div key={msg.id} className={cn(
                  "flex flex-col",
                  msg.role === 'user' ? "items-end" : "items-start"
                )}>
                  <div className={cn(
                    "max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-indigo-600 text-white rounded-tr-none" 
                      : "bg-white text-slate-800 border border-slate-100 rounded-tl-none"
                  )}>
                    {msg.content}
                    
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">Nguồn trích dẫn:</p>
                        <div className="space-y-1.5">
                          {msg.citations.map((cite, idx) => (
                            <a 
                              key={idx} 
                              href={cite.url} 
                              className="flex items-center gap-1.5 text-[11px] text-indigo-600 hover:underline font-medium"
                            >
                              <ExternalLink size={10} />
                              {cite.title}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1.5 font-medium px-1">
                    {new Date(msg.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
              {isAITyping && (
                <div className="flex flex-col items-start">
                  <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm">
                    <div className="flex gap-1">
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex items-center gap-3">
              <button type="button" className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-all">
                <Paperclip size={20} />
              </button>
              <input 
                type="text"
                placeholder="Nhập câu hỏi của bạn..."
                className="flex-1 py-2.5 px-4 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl text-sm outline-none transition-all"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!chatInput.trim() || isAITyping}
                className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-600/20"
              >
                <Send size={20} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Ticket Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Tạo Yêu cầu mới</h2>
                  <p className="text-slate-500 text-sm font-medium mt-1">Gửi yêu cầu hoặc báo cáo sự cố đến Ban Quản lý</p>
                </div>
                <button 
                  onClick={() => setIsCreateModalOpen(false)}
                  className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmitTicket} className="flex-1 overflow-auto p-8 space-y-8">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Tiêu đề yêu cầu</label>
                  <input 
                    required
                    type="text"
                    placeholder="Ví dụ: Xin cấp phép xây dựng mở rộng xưởng..."
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
                    value={newTicket.title}
                    onChange={(e) => setNewTicket({...newTicket, title: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Mô tả chi tiết</label>
                    {isAnalyzing && (
                      <div className="flex items-center gap-2 text-indigo-600">
                        <Loader2 size={12} className="animate-spin" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">AI đang phân tích...</span>
                      </div>
                    )}
                  </div>
                  <textarea 
                    required
                    rows={5}
                    placeholder="Mô tả rõ nội dung yêu cầu, vị trí, thời gian xảy ra sự cố (nếu có)..."
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl text-slate-900 font-medium transition-all outline-none resize-none"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({...newTicket, description: e.target.value})}
                    onBlur={analyzeTicket}
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Phân loại (AI đề xuất)</label>
                    <select 
                      className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl text-slate-900 font-bold appearance-none transition-all outline-none"
                      value={newTicket.category}
                      onChange={(e) => setNewTicket({...newTicket, category: e.target.value as any})}
                    >
                      <option value="Hạ tầng">Hạ tầng</option>
                      <option value="Môi trường">Môi trường</option>
                      <option value="Hành chính">Hành chính</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Mức độ ưu tiên</label>
                    <select 
                      className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl text-slate-900 font-bold appearance-none transition-all outline-none"
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket({...newTicket, priority: e.target.value as any})}
                    >
                      <option value="Thấp">Thấp</option>
                      <option value="Trung bình">Trung bình</option>
                      <option value="Cao">Cao</option>
                      <option value="Khẩn cấp">Khẩn cấp</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Tài liệu đính kèm</label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 hover:border-indigo-300 transition-all cursor-pointer group">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:scale-110 transition-all">
                      <Paperclip size={24} />
                    </div>
                    <p className="mt-4 text-sm font-bold text-slate-600">Kéo thả hoặc click để tải lên</p>
                    <p className="text-xs text-slate-400 mt-1">Hỗ trợ PDF, DOCX, JPG, PNG, MP4 (Tối đa 25MB/file)</p>
                  </div>
                </div>
              </form>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
                <button 
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-100 transition-all"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="submit"
                  onClick={handleSubmitTicket}
                  className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2"
                >
                  Xác nhận gửi
                  <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Ticket Detail Modal */}
      <AnimatePresence>
        {selectedTicket && (
          <div className="fixed inset-0 z-[100] flex items-center justify-end p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-white h-full w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden rounded-l-3xl"
            >
              {/* Detail Header */}
              <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setSelectedTicket(null)}
                    className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-all"
                  >
                    <X size={20} />
                  </button>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">Chi tiết yêu cầu</h2>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">{selectedTicket.id}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                    selectedTicket.status === 'Mới' ? "bg-blue-100 text-blue-700" :
                    selectedTicket.status === 'Đang xử lý' ? "bg-amber-100 text-amber-700" :
                    "bg-emerald-100 text-emerald-700"
                  )}>
                    {selectedTicket.status}
                  </span>
                </div>
              </div>

              {/* Detail Content */}
              <div className="flex-1 overflow-auto p-8 space-y-10">
                {/* Info Section */}
                <section>
                  <h3 className="text-lg font-bold text-slate-900 mb-4">{selectedTicket.title}</h3>
                  <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                      {selectedTicket.description}
                    </p>
                  </div>
                </section>

                {/* Timeline Section */}
                <section>
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-1">Tiến trình xử lý</h4>
                  <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                    {selectedTicket.timeline.map((step, idx) => (
                      <div key={idx} className="relative pl-12">
                        <div className={cn(
                          "absolute left-0 top-0 w-8 h-8 rounded-full border-4 border-white shadow-sm flex items-center justify-center z-10",
                          idx === 0 ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-500"
                        )}>
                          {idx === 0 ? <Zap size={12} /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-bold text-slate-900">{step.status}</span>
                            <span className="text-[10px] font-medium text-slate-400">
                              {new Date(step.date).toLocaleString('vi-VN')}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 leading-relaxed">{step.note}</p>
                          {step.user && (
                            <div className="mt-2 flex items-center gap-1.5">
                              <div className="w-4 h-4 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                                <User size={8} />
                              </div>
                              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Cán bộ: {step.user}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Attachments */}
                {selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
                  <section>
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 px-1">Tài liệu đính kèm</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {selectedTicket.attachments.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-200 transition-all cursor-pointer group">
                          <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 transition-all">
                            <FileText size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{file.name}</p>
                            <p className="text-[10px] text-slate-400">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Chat Interaction */}
                <section className="pt-6 border-t border-slate-100">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-1">Trao đổi với Ban Quản lý</h4>
                  <div className="space-y-4 mb-6">
                    {selectedTicket.messages.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                        <MessageSquare className="mx-auto text-slate-300 mb-3" size={32} />
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Chưa có trao đổi nào</p>
                      </div>
                    ) : (
                      selectedTicket.messages.map((msg) => (
                        <div key={msg.id} className={cn(
                          "flex flex-col",
                          msg.senderId === user?.enterpriseId ? "items-end" : "items-start"
                        )}>
                          <div className={cn(
                            "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                            msg.senderId === user?.enterpriseId 
                              ? "bg-indigo-600 text-white rounded-tr-none" 
                              : "bg-slate-100 text-slate-800 rounded-tl-none"
                          )}>
                            <p className="text-[10px] font-black uppercase tracking-widest mb-1 opacity-70">
                              {msg.senderName}
                            </p>
                            {msg.content}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-1 font-medium">
                            {new Date(msg.timestamp).toLocaleTimeString('vi-VN')}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      type="text"
                      placeholder="Gửi tin nhắn bổ sung..."
                      className="flex-1 py-3 px-5 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-500 rounded-2xl text-sm outline-none transition-all"
                    />
                    <button className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20">
                      <Send size={20} />
                    </button>
                  </div>
                </section>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      {/* CSAT Modal */}
      <AnimatePresence>
        {showCSAT && csatTicket && (
          <CSATModal 
            ticket={csatTicket}
            onClose={() => setShowCSAT(false)}
            onSubmit={handleCSATSubmit}
            onSkip={handleCSATSkip}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default G2BEnterprisePortal;
