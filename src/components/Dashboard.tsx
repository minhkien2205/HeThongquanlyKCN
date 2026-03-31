import React from 'react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { 
  DollarSign, 
  Users, 
  PieChart as PieChartIcon, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  ChevronRight,
  Bell,
  Activity
} from 'lucide-react';
import { MOCK_TICKETS, MOCK_ALERTS, INVESTMENT_DATA, G2B_STATUS_DATA } from '../data/mockData';

const KPI_CARDS = [
  { 
    title: 'Tổng vốn đầu tư (Tỷ VNĐ)', 
    value: '65.000', 
    change: '+12.5%', 
    trend: 'up', 
    icon: DollarSign, 
    color: 'bg-blue-600' 
  },
  { 
    title: 'Doanh nghiệp hoạt động', 
    value: '4', 
    change: '+3', 
    trend: 'up', 
    icon: Users, 
    color: 'bg-emerald-500' 
  },
  { 
    title: 'Tỷ lệ lấp đầy TB', 
    value: '85%', 
    change: '+2%', 
    trend: 'up', 
    icon: PieChartIcon, 
    color: 'bg-indigo-500' 
  },
  { 
    title: 'Cảnh báo môi trường', 
    value: '2', 
    change: '-2', 
    trend: 'down', 
    icon: AlertTriangle, 
    color: 'bg-red-500' 
  },
];

export const Dashboard: React.FC = () => {
  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[26px] font-bold text-slate-900 font-verdana">Dashboard Điều hành</h1>
          <p className="text-slate-500 text-sm mt-1">Tổng quan tình hình hoạt động các KCN/CCN toàn tỉnh</p>
        </div>
        <div className="flex gap-3">
          <select className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none">
            <option>Tất cả KCN</option>
          </select>
          <select className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-blue-500/20 outline-none">
            <option>Năm 2026</option>
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-6">
        {KPI_CARDS.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center shrink-0`}>
              <card.icon className="text-white" size={24} />
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 mb-1">{card.title}</div>
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                <div className={`text-[10px] font-bold flex items-center gap-0.5 ${card.trend === 'up' ? 'text-emerald-500' : 'text-red-500'}`}>
                  {card.trend === 'up' ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {card.change}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-3 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-6">Thu hút vốn đầu tư (6 tháng gần nhất)</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={INVESTMENT_DATA}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3b82f6" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-6">Tình hình xử lý kiến nghị (G2B)</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={G2B_STATUS_DATA} layout="vertical" barGap={8}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={80} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="processing" name="Đang xử lý" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={20} />
                <Bar dataKey="completed" name="Đã hoàn thành" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Ticket G2B mới nhất</h3>
            <button className="text-xs font-bold text-blue-600 hover:text-blue-700">Xem tất cả</button>
          </div>
          <div className="divide-y divide-slate-100">
            {MOCK_TICKETS.map((ticket) => (
              <div key={ticket.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-1.5 ${
                    ticket.status === 'Đang xử lý' ? 'bg-amber-500' : 
                    ticket.status === 'Mới' ? 'bg-red-500' : 
                    ticket.status === 'Hoàn thành' ? 'bg-emerald-500' : 'bg-slate-400'
                  }`} />
                  <div>
                    <div className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{ticket.title}</div>
                    <div className="text-xs text-slate-500 mt-1">{ticket.companyName}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                    ticket.status === 'Đang xử lý' ? 'bg-amber-100 text-amber-700' : 
                    ticket.status === 'Mới' ? 'bg-blue-100 text-blue-700' : 
                    ticket.status === 'Hoàn thành' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {ticket.status}
                  </span>
                  <ChevronRight size={14} className="text-slate-300" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center gap-2">
            <Bell size={16} className="text-red-500" />
            <h3 className="text-sm font-bold text-slate-900">Cảnh báo môi trường</h3>
          </div>
          <div className="p-4 space-y-3">
            {MOCK_ALERTS.map((alert) => (
              <div key={alert.id} className="bg-red-50/50 p-4 rounded-xl border border-red-100 group hover:bg-red-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center text-red-600 shrink-0">
                    <Activity size={16} />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-bold text-slate-900">{alert.type}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Giá trị: <span className="text-red-600 font-bold">{alert.value}</span> (Ngưỡng: {alert.threshold})
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">{alert.time}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
