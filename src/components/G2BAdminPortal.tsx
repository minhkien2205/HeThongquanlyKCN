import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, MessageSquare, Send, Paperclip, Clock, 
  CheckCircle2, AlertCircle, Loader2, Bot, User, 
  ChevronRight, Filter, MoreHorizontal, X, FileText,
  ShieldCheck, ArrowRight, ExternalLink, Zap,
  BarChart3, PieChart, TrendingUp, Users, Building2,
  CheckSquare, Inbox, History, Lock, Eye, EyeOff, Settings, AlertTriangle, Star, MessageCircle
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { TicketG2B, SLARule } from '../types';
import { MOCK_TICKETS, MOCK_ENTERPRISES, MOCK_SLA_RULES } from '../data/mockData';
import { toast } from 'sonner';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import G2BTicketDetail from './G2BTicketDetail';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell, PieChart as RePieChart, 
  Pie, Legend 
} from 'recharts';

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

// SLA Configuration Component
const SLAConfiguration = ({ onClose }: { onClose: () => void }) => {
  const [rules, setRules] = useState(MOCK_SLA_RULES);
  const [editingRule, setEditingRule] = useState<SLARule | null>(null);

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule) return;
    
    setRules(rules.map(r => r.id === editingRule.id ? editingRule : r));
    console.log(`[Audit Trail] User updated SLA rule: ${editingRule.ticketType} - ${editingRule.commitmentTime}h commitment`);
    toast.success('Đã cập nhật quy tắc SLA thành công!');
    setEditingRule(null);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
    >
      <motion.div 
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-white rounded-[32px] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-8 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Cấu hình SLA</h2>
            <p className="text-slate-500 text-sm font-medium">Thiết lập thời gian cam kết xử lý cho từng loại yêu cầu</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {editingRule ? (
            <form onSubmit={handleSaveRule} className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4">Chỉnh sửa quy tắc: {editingRule.ticketType}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Thời gian cam kết (giờ)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingRule.commitmentTime}
                    onChange={(e) => setEditingRule({...editingRule, commitmentTime: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-wider">Thời gian nhắc nhở (giờ)</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    value={editingRule.reminderTime}
                    onChange={(e) => setEditingRule({...editingRule, reminderTime: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white text-sm font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {rules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl hover:border-indigo-200 transition-all group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600">
                      <Clock size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{rule.ticketType}</h4>
                      <p className="text-xs text-slate-500">
                        Cam kết: <span className="font-bold text-slate-700">{rule.commitmentTime}h</span> • 
                        Nhắc nhở: <span className="font-bold text-slate-700">{rule.reminderTime}h</span>
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setEditingRule(rule)}
                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Settings size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex gap-3">
            <AlertCircle className="text-blue-600 shrink-0" size={20} />
            <p className="text-xs text-blue-700 leading-relaxed">
              <strong>Lưu ý:</strong> Thay đổi cấu hình SLA sẽ áp dụng ngay lập tức cho tất cả các ticket đang mở. Các ticket đã hoàn thành sẽ giữ nguyên trạng thái SLA tại thời điểm chốt.
            </p>
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
          <button 
            onClick={onClose}
            className="px-8 py-3 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
          >
            Đóng
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const G2BAdminPortal: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketG2B[]>(MOCK_TICKETS);
  const [selectedTicket, setSelectedTicket] = useState<TicketG2B | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'inbox' | 'history' | 'reports'>('overview');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSLA, setFilterSLA] = useState<'all' | 'normal' | 'warning' | 'overdue'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSLAConfig, setShowSLAConfig] = useState(false);
  const [currentTime, setCurrentTime] = useState(Date.now());

  // US 09.05: Data Scoping for Reports
  const scopedTickets = tickets.filter(t => {
    if (user && user.role !== 'Super Admin' && user.managedKcnIds && user.managedKcnIds.length > 0) {
      return user.managedKcnIds.includes(t.kcnId || '');
    }
    return true;
  });

  // CSAT Stats
  const csatTickets = scopedTickets.filter(t => t.csat);
  const avgCsat = csatTickets.length > 0 
    ? (csatTickets.reduce((acc, t) => acc + (t.csat?.rating || 0), 0) / csatTickets.length).toFixed(1)
    : '0.0';
  
  const csatDistribution = [1, 2, 3, 4, 5].map(star => ({
    name: `${star} sao`,
    value: csatTickets.filter(t => t.csat?.rating === star).length,
    color: star >= 4 ? '#10b981' : star === 3 ? '#f59e0b' : '#ef4444'
  }));

  // SLA Stats
  const overdueCount = scopedTickets.filter(t => getSLAStatus(t, MOCK_SLA_RULES, currentTime).status === 'overdue').length;
  const slaViolationRate = scopedTickets.length > 0 
    ? ((overdueCount / scopedTickets.length) * 100).toFixed(1)
    : '0.0';

  const handleDrillDown = (type: 'status' | 'category' | 'sla', value: string) => {
    if (type === 'status') {
      setFilterStatus(value);
      setFilterCategory('all');
      setFilterSLA('all');
    } else if (type === 'category') {
      setFilterCategory(value);
      setFilterStatus('all');
      setFilterSLA('all');
    } else if (type === 'sla') {
      setFilterSLA(value as any);
      setFilterStatus('all');
      setFilterCategory('all');
    }
    setActiveTab('inbox');
    toast.info(`Đã lọc danh sách theo: ${value}`);
  };

  const handleExportReport = (format: 'PDF' | 'Excel') => {
    console.log(`[Audit Trail] User ${user?.username} exported ${format} report at ${new Date().toISOString()}`);
    console.log(`[Audit Trail] Filters: Category=${filterCategory}, Status=${filterStatus}, SLA=${filterSLA}`);
    
    toast.success(`Đã xuất báo cáo ${format} thành công!`, {
      description: 'Hành động đã được ghi vào nhật ký kiểm toán bất biến.'
    });
  };
  
  // Update Ticket State
  const [updateNote, setUpdateNote] = useState('');
  const [newStatus, setNewStatus] = useState<TicketG2B['status']>('Đang xử lý');
  const [internalNote, setInternalNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [alertedTickets, setAlertedTickets] = useState<Record<string, 'warning' | 'overdue'>>({});

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Check for SLA alerts
    const newAlerts = { ...alertedTickets };
    let hasNewAlerts = false;

    tickets.forEach(ticket => {
      if (ticket.status === 'Hoàn thành' || ticket.status === 'Chờ bổ sung') return;

      const sla = getSLAStatus(ticket, MOCK_SLA_RULES, currentTime);
      const currentAlertState = alertedTickets[ticket.id];

      if (sla.status === 'overdue' && currentAlertState !== 'overdue') {
        toast.error(`Ticket ${ticket.id} đã QUÁ HẠN SLA!`, {
          description: `Yêu cầu từ ${ticket.companyName} đã vi phạm cam kết xử lý.`,
          duration: 10000,
        });
        newAlerts[ticket.id] = 'overdue';
        hasNewAlerts = true;
      } else if (sla.status === 'warning' && currentAlertState !== 'warning' && currentAlertState !== 'overdue') {
        toast.warning(`Cảnh báo SLA: Ticket ${ticket.id} sắp đến hạn!`, {
          description: `Chỉ ${sla.text.toLowerCase()} để xử lý yêu cầu từ ${ticket.companyName}.`,
          duration: 8000,
        });
        newAlerts[ticket.id] = 'warning';
        hasNewAlerts = true;
      }
    });

    if (hasNewAlerts) {
      setAlertedTickets(newAlerts);
    }
  }, [currentTime, tickets, alertedTickets]);

  // Stats Data
  const statsData = [
    { name: 'Hạ tầng', value: tickets.filter(t => t.category === 'Hạ tầng').length, color: '#6366f1' },
    { name: 'Môi trường', value: tickets.filter(t => t.category === 'Môi trường').length, color: '#10b981' },
    { name: 'Hành chính', value: tickets.filter(t => t.category === 'Hành chính').length, color: '#f59e0b' },
    { name: 'Khác', value: tickets.filter(t => t.category === 'Khác').length, color: '#94a3b8' },
  ];

  const statusData = [
    { name: 'Mới', value: tickets.filter(t => t.status === 'Mới').length, color: '#3b82f6' },
    { name: 'Đang xử lý', value: tickets.filter(t => t.status === 'Đang xử lý').length, color: '#f59e0b' },
    { name: 'Chờ bổ sung', value: tickets.filter(t => t.status === 'Chờ bổ sung').length, color: '#a855f7' },
    { name: 'Hoàn thành', value: tickets.filter(t => t.status === 'Hoàn thành').length, color: '#10b981' },
    { name: 'Quá hạn SLA', value: tickets.filter(t => getSLAStatus(t, MOCK_SLA_RULES, currentTime).status === 'overdue').length, color: '#ef4444' },
  ];

  const handleUpdateTicket = (updatedTicket: TicketG2B) => {
    setTickets(tickets.map(t => t.id === updatedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
    
    // US 08.04: Immutable Audit Trail
    console.log(`[Audit Trail] User ${user?.username} updated ticket ${updatedTicket.id} status to ${updatedTicket.status} at ${new Date().toISOString()}`);
    if (updatedTicket.status === 'Hoàn thành') {
      toast.success(`Đã hoàn thành ticket ${updatedTicket.id}`, {
        description: 'Hành động đã được ghi vào nhật ký kiểm toán bất biến.'
      });
    }
  };

  const filteredTickets = scopedTickets.filter(t => {
    // US 09.03: Ràng buộc Phân tuyến Phòng ban (Filtering in List)
    if (user && user.role !== 'Super Admin' && user.departmentId) {
      const deptToCategory: Record<string, string> = {
        'ha_tang': 'Hạ tầng',
        'moi_truong': 'Môi trường',
        'hanh_chinh': 'Hành chính'
      };
      if (deptToCategory[user.departmentId] && t.category !== deptToCategory[user.departmentId]) {
        return false;
      }
    }

    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         t.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         t.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
    const matchesSLA = filterSLA === 'all' || getSLAStatus(t, MOCK_SLA_RULES, currentTime).status === filterSLA;
    const matchesTab = activeTab === 'overview' || 
                      (activeTab === 'inbox' && t.status !== 'Hoàn thành') ||
                      (activeTab === 'history' && t.status === 'Hoàn thành');
    return matchesSearch && matchesCategory && matchesStatus && matchesSLA && matchesTab;
  });

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3 font-verdana not-italic">
            <Inbox className="text-indigo-600" size={28} />
            TRUNG TÂM ĐIỀU HÀNH G2B
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Dành cho Ban Quản lý • Tiếp nhận và xử lý kiến nghị doanh nghiệp
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Tìm kiếm ticket, doanh nghiệp..."
              className="pl-10 pr-4 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-indigo-500 rounded-xl text-sm w-64 transition-all outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {(['overview', 'inbox', 'history', 'reports'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                  activeTab === tab 
                    ? "bg-white text-indigo-600 shadow-sm" 
                    : "text-slate-500 hover:text-slate-900"
                )}
              >
                {tab === 'overview' ? 'Tổng quan' : tab === 'inbox' ? 'Hộp thư đến' : tab === 'history' ? 'Lịch sử' : 'Báo cáo BI'}
              </button>
            ))}
          </div>
          {(user?.role === 'Super Admin' || user?.role === 'Admin') && (
            <button 
              onClick={() => setShowSLAConfig(true)}
              className="px-4 py-2 bg-slate-800 text-white rounded-xl font-bold text-sm hover:bg-slate-700 transition-all flex items-center gap-2 shadow-sm"
            >
              <Settings size={18} /> Cấu hình SLA
            </button>
          )}
        </div>
      </div>

      {/* SLA Configuration Modal */}
      <AnimatePresence>
        {showSLAConfig && <SLAConfiguration onClose={() => setShowSLAConfig(false)} />}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        {activeTab === 'overview' ? (
          <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div 
                onClick={() => handleDrillDown('status', 'all')}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm cursor-pointer hover:border-indigo-300 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <Inbox size={24} />
                  </div>
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-full">+12%</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Tổng yêu cầu</h3>
                <p className="text-3xl font-black text-slate-900">{scopedTickets.length}</p>
              </div>
              <div 
                onClick={() => handleDrillDown('status', 'Đang xử lý')}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm cursor-pointer hover:border-indigo-300 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                    <Zap size={24} />
                  </div>
                  <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Cần xử lý</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Đang chờ</h3>
                <p className="text-3xl font-black text-slate-900">{scopedTickets.filter(t => t.status !== 'Hoàn thành').length}</p>
              </div>
              <div 
                onClick={() => handleDrillDown('status', 'Hoàn thành')}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm cursor-pointer hover:border-indigo-300 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <CheckSquare size={24} />
                  </div>
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">85%</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Tỷ lệ hoàn thành</h3>
                <p className="text-3xl font-black text-slate-900">{scopedTickets.filter(t => t.status === 'Hoàn thành').length}</p>
              </div>
              <div 
                onClick={() => handleDrillDown('sla', 'overdue')}
                className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm cursor-pointer hover:border-indigo-300 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-600">
                    <AlertTriangle size={24} />
                  </div>
                  <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-1 rounded-full">Cần chú ý</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Vi phạm SLA</h3>
                <p className="text-3xl font-black text-red-600">{overdueCount}</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <PieChart className="text-indigo-600" size={20} />
                    Phân loại theo lĩnh vực
                  </div>
                </h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <RePieChart>
                      <Pie
                        data={statsData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        onClick={(data) => handleDrillDown('category', data.name)}
                        className="cursor-pointer"
                      >
                        {statsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend verticalAlign="bottom" height={36}/>
                    </RePieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-2">
                  <BarChart3 className="text-indigo-600" size={20} />
                  Trạng thái xử lý
                </h3>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fontWeight: 600, fill: '#64748b' }}
                      />
                      <Tooltip 
                        cursor={{ fill: '#f8fafc' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar 
                        dataKey="value" 
                        radius={[8, 8, 0, 0]}
                        onClick={(data) => handleDrillDown('status', data.name)}
                        className="cursor-pointer"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'reports' ? (
          <div className="space-y-8">
            {/* Report Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">Báo cáo BI & Thống kê Chất lượng</h2>
                <p className="text-slate-500 text-sm font-medium">Dữ liệu được bóc tách sâu theo đánh giá CSAT và vi phạm SLA</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleExportReport('Excel')}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all flex items-center gap-2"
                >
                  <FileText size={18} /> Xuất Excel
                </button>
                <button 
                  onClick={() => handleExportReport('PDF')}
                  className="px-4 py-2 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-all flex items-center gap-2"
                >
                  <FileText size={18} /> Xuất PDF
                </button>
              </div>
            </div>

            {/* BI Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* CSAT Overview */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm lg:col-span-2">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <Star className="text-amber-400 fill-amber-400" size={20} />
                    Chỉ số hài lòng (CSAT)
                  </h3>
                  <div className="text-right">
                    <p className="text-4xl font-black text-indigo-600">{avgCsat}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm trung bình</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                  <div className="h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie
                          data={csatDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {csatDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-4">
                    {csatDistribution.slice().reverse().map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                          <span className="text-sm font-bold text-slate-600">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full" 
                              style={{ 
                                backgroundColor: item.color, 
                                width: `${csatTickets.length > 0 ? (item.value / csatTickets.length) * 100 : 0}%` 
                              }}
                            ></div>
                          </div>
                          <span className="text-sm font-black text-slate-900 w-8 text-right">{item.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* SLA Violation Rate */}
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-red-50 rounded-3xl flex items-center justify-center text-red-600 mb-6">
                  <AlertTriangle size={40} />
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2">Tỷ lệ Vi phạm SLA</h3>
                <p className="text-5xl font-black text-red-600 mb-4">{slaViolationRate}%</p>
                <p className="text-sm text-slate-500 font-medium max-w-[200px]">
                  Có <span className="font-bold text-red-600">{overdueCount}</span> yêu cầu bị quá hạn trong tổng số {scopedTickets.length} yêu cầu.
                </p>
                <button 
                  onClick={() => handleDrillDown('sla', 'overdue')}
                  className="mt-8 px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 transition-all flex items-center gap-2"
                >
                  Xem chi tiết vi phạm <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Recent Feedback Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <MessageCircle className="text-indigo-600" size={20} />
                  Phản hồi gần đây từ Doanh nghiệp
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Đánh giá</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung phản hồi</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Đồng bộ DVC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {csatTickets.slice(0, 5).map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-900">{ticket.companyName}</p>
                          <p className="text-[10px] text-slate-400">#{ticket.id}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(s => (
                              <Star 
                                key={s} 
                                size={14} 
                                className={cn(s <= (ticket.csat?.rating || 0) ? "fill-amber-400 text-amber-400" : "text-slate-200")} 
                              />
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-600 italic line-clamp-1">"{ticket.csat?.comment || 'Không có bình luận'}"</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-xs font-medium text-slate-500">
                            {new Date(ticket.csat?.submittedAt || '').toLocaleString('vi-VN')}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          {ticket.csat?.isSyncedToDVC ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                              <CheckCircle2 size={12} /> Đã đồng bộ
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                              <Clock size={12} /> Đang chờ
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-4">
                <select 
                  className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 transition-all"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="all">Tất cả lĩnh vực</option>
                  <option value="Hạ tầng">Hạ tầng</option>
                  <option value="Môi trường">Môi trường</option>
                  <option value="Hành chính">Hành chính</option>
                </select>
                <select 
                  className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 transition-all"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="Mới">Mới</option>
                  <option value="Đang xử lý">Đang xử lý</option>
                  <option value="Chờ bổ sung">Chờ bổ sung</option>
                  <option value="Hoàn thành">Hoàn thành</option>
                </select>
                <select 
                  className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold text-slate-700 outline-none focus:border-indigo-500 transition-all"
                  value={filterSLA}
                  onChange={(e) => setFilterSLA(e.target.value as any)}
                >
                  <option value="all">Tất cả SLA</option>
                  <option value="normal">Trong hạn</option>
                  <option value="warning">Sắp đến hạn</option>
                  <option value="overdue">Quá hạn SLA</option>
                </select>
              </div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                Hiển thị {filteredTickets.length} kết quả
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã Ticket</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung yêu cầu</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Phân loại</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ưu tiên</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">SLA</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTickets.map((ticket) => {
                    const sla = getSLAStatus(ticket, MOCK_SLA_RULES, currentTime);
                    return (
                    <tr 
                      key={ticket.id} 
                      className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono font-bold text-slate-400 uppercase">{ticket.id}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                            <Building2 size={14} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate max-w-[200px]">{ticket.companyName}</p>
                            <p className="text-[10px] text-slate-400 font-medium">ID: {ticket.companyId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-slate-700 line-clamp-1 max-w-[300px]">{ticket.title}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{new Date(ticket.date).toLocaleDateString('vi-VN')}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[11px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          {ticket.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full",
                          ticket.priority === 'Khẩn cấp' ? "bg-red-100 text-red-600" :
                          ticket.priority === 'Cao' ? "bg-orange-100 text-orange-600" :
                          "bg-slate-100 text-slate-600"
                        )}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "w-2 h-2 rounded-full",
                            ticket.status === 'Mới' ? "bg-blue-500" :
                            ticket.status === 'Đang xử lý' ? "bg-amber-500" :
                            ticket.status === 'Chờ bổ sung' ? "bg-purple-500" :
                            "bg-emerald-500"
                          )}></div>
                          <span className="text-xs font-bold text-slate-700">{ticket.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5">
                          <Clock size={14} className={cn(
                            sla.status === 'overdue' ? "text-red-500" :
                            sla.status === 'warning' ? "text-amber-500" :
                            "text-slate-400"
                          )} />
                          <span className={cn(
                            "text-xs font-bold",
                            sla.status === 'overdue' ? "text-red-600" :
                            sla.status === 'warning' ? "text-amber-600" :
                            "text-slate-600"
                          )}>{sla.text}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                          <ArrowRight size={18} />
                        </button>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Ticket Detail Overlay */}
      <AnimatePresence>
        {selectedTicket && (
          <G2BTicketDetail 
            ticket={selectedTicket}
            user={user}
            onClose={() => setSelectedTicket(null)}
            onUpdate={handleUpdateTicket}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default G2BAdminPortal;
