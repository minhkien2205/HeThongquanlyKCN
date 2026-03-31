import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, MessageSquare, Send, Paperclip, Clock, 
  CheckCircle2, AlertCircle, Loader2, Bot, User, 
  ChevronRight, Filter, MoreHorizontal, X, FileText,
  ShieldCheck, ArrowRight, ExternalLink, Zap,
  BarChart3, PieChart, TrendingUp, Users, Building2,
  CheckSquare, Inbox, History, Lock, Eye, EyeOff
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { TicketG2B } from '../types';
import { MOCK_TICKETS, MOCK_ENTERPRISES } from '../data/mockData';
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

const G2BAdminPortal: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<TicketG2B[]>(MOCK_TICKETS);
  const [selectedTicket, setSelectedTicket] = useState<TicketG2B | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'inbox' | 'history'>('overview');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Update Ticket State
  const [updateNote, setUpdateNote] = useState('');
  const [newStatus, setNewStatus] = useState<TicketG2B['status']>('Đang xử lý');
  const [internalNote, setInternalNote] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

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
  ];

  const handleUpdateTicket = (updatedTicket: TicketG2B) => {
    setTickets(tickets.map(t => t.id === updatedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
  };

  const filteredTickets = tickets.filter(t => {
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
    const matchesTab = activeTab === 'overview' || 
                      (activeTab === 'inbox' && t.status !== 'Hoàn thành') ||
                      (activeTab === 'history' && t.status === 'Hoàn thành');
    return matchesSearch && matchesCategory && matchesStatus && matchesTab;
  });

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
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
            {(['overview', 'inbox', 'history'] as const).map((tab) => (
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
                {tab === 'overview' ? 'Tổng quan' : tab === 'inbox' ? 'Hộp thư đến' : 'Lịch sử'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8">
        {activeTab === 'overview' ? (
          <div className="space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <Inbox size={24} />
                  </div>
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-full">+12%</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Tổng yêu cầu</h3>
                <p className="text-3xl font-black text-slate-900">{tickets.length}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                    <Zap size={24} />
                  </div>
                  <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Cần xử lý</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Đang chờ</h3>
                <p className="text-3xl font-black text-slate-900">{tickets.filter(t => t.status !== 'Hoàn thành').length}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <CheckSquare size={24} />
                  </div>
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">85%</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Tỷ lệ hoàn thành</h3>
                <p className="text-3xl font-black text-slate-900">{tickets.filter(t => t.status === 'Hoàn thành').length}</p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                    <Clock size={24} />
                  </div>
                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">2.4h</span>
                </div>
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Thời gian TB</h3>
                <p className="text-3xl font-black text-slate-900">4.5h</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-8 flex items-center gap-2">
                  <PieChart className="text-indigo-600" size={20} />
                  Phân loại theo lĩnh vực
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
                      <Bar dataKey="value" radius={[8, 8, 0, 0]}>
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
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTickets.map((ticket) => (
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
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                          <ArrowRight size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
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
