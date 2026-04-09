import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { 
  TrendingUp, TrendingDown, AlertCircle, CheckCircle, Clock, 
  FileText, Filter, Download, ArrowRight, Search, Eye
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  MOCK_OCR_RECORDS, 
  MOCK_OCR_STATS, 
  MOCK_OCR_TYPE_STATS, 
  MOCK_OCR_ALERTS 
} from '../data/mockData';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const COLORS = ['#141414', '#5A5A40', '#8E9299', '#E4E3E0', '#FF6321'];

const AIOCRDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  // Calculate KPIs
  const kpis = useMemo(() => {
    const total = MOCK_OCR_RECORDS.length;
    const autoApproved = MOCK_OCR_RECORDS.filter(r => r.ocrResult === 'Thành công').length;
    const successRate = total > 0 ? (autoApproved / total) * 100 : 0;
    const manualReview = MOCK_OCR_RECORDS.filter(r => r.ocrResult !== 'Thành công').length;
    const missingFields = MOCK_OCR_RECORDS.filter(r => r.ocrResult === 'Cần kiểm tra').length;
    
    // Mock expiring docs (for demo)
    const expiringDocs = MOCK_OCR_RECORDS.filter(r => r.expiryDate !== 'N/A' && r.expiryDate !== '').length;
    const openTickets = MOCK_OCR_ALERTS.filter(a => a.status === 'OPEN').length;

    return {
      successRate,
      manualReview,
      expiringDocs,
      missingFields,
      openTickets
    };
  }, []);

  const filteredRecords = useMemo(() => {
    if (!selectedMonth) return [];
    // In a real app, we would filter by month
    return MOCK_OCR_RECORDS.slice(0, 10);
  }, [selectedMonth]);

  return (
    <div className="p-6 space-y-6 bg-[#F5F5F0] min-h-screen font-sans">
      {/* Header */}
      <div className="flex justify-between items-end border-b border-[#141414] pb-4">
        <div>
          <h1 className="text-4xl font-serif italic text-[#141414]">AI OCR & Compliance Dashboard</h1>
          <p className="text-[#8E9299] mt-1">Real-time monitoring of OCR performance and legal risks</p>
        </div>
        <div className="flex gap-2">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="bg-white border border-[#141414] px-3 py-1 text-sm font-mono focus:outline-none"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          <button className="bg-[#141414] text-white px-4 py-1 text-sm font-mono flex items-center gap-2 hover:bg-opacity-90 transition-all">
            <Download size={16} /> EXPORT REPORT
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <KPICard 
          title="OCR SUCCESS RATE" 
          value={`${kpis.successRate.toFixed(1)}%`}
          trend="+2.4%"
          isPositive={true}
          icon={<CheckCircle size={20} />}
          alert={kpis.successRate < 95}
          description="Target: >95%"
        />
        <KPICard 
          title="MANUAL REVIEWS" 
          value={kpis.manualReview.toString()}
          trend="-5"
          isPositive={true}
          icon={<Eye size={20} />}
        />
        <KPICard 
          title="EXPIRING DOCS" 
          value={kpis.expiringDocs.toString()}
          trend="+2"
          isPositive={false}
          icon={<Clock size={20} />}
          color="text-[#FF6321]"
        />
        <KPICard 
          title="MISSING FIELDS" 
          value={kpis.missingFields.toString()}
          trend="-12%"
          isPositive={true}
          icon={<AlertCircle size={20} />}
        />
        <KPICard 
          title="OPEN TICKETS" 
          value={kpis.openTickets.toString()}
          trend="+1"
          isPositive={false}
          icon={<FileText size={20} />}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-white border border-[#141414] p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-serif italic text-xl">OCR Performance Trends</h3>
            <span className="text-[10px] font-mono uppercase opacity-50">Click bars to drill down</span>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={MOCK_OCR_STATS}
                onClick={(data) => data && setSelectedMonth(data.activeLabel ? String(data.activeLabel) : null)}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E3E0" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fontFamily: 'monospace' }} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: 0, border: '1px solid #141414', fontFamily: 'monospace' }}
                />
                <Legend iconType="rect" wrapperStyle={{ fontSize: 10, fontFamily: 'monospace', paddingTop: 20 }} />
                <Bar dataKey="success" name="Auto-Approved" fill="#141414" />
                <Bar dataKey="needsReview" name="Manual Review" fill="#FF6321" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Document Type Breakdown */}
        <div className="bg-white border border-[#141414] p-6">
          <h3 className="font-serif italic text-xl mb-6">Document Breakdown</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={MOCK_OCR_TYPE_STATS}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {MOCK_OCR_TYPE_STATS.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: 0, border: '1px solid #141414', fontFamily: 'monospace' }}
                />
                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" wrapperStyle={{ fontSize: 10, fontFamily: 'monospace' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Drill-down / Live Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts & Monitoring */}
        <div className="bg-white border border-[#141414] overflow-hidden">
          <div className="bg-[#141414] text-white px-4 py-2 flex justify-between items-center">
            <h3 className="font-mono text-xs tracking-widest uppercase">Alerts & Tickets to Process</h3>
            <span className="bg-[#FF6321] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              {MOCK_OCR_ALERTS.length}
            </span>
          </div>
          <div className="divide-y divide-[#E4E3E0]">
            {MOCK_OCR_ALERTS.map((alert) => (
              <div key={alert.id} className="p-4 hover:bg-[#F5F5F0] transition-colors cursor-pointer group">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className={cn(
                      "mt-1 w-2 h-2 rounded-full",
                      alert.severity === 'HIGH' ? "bg-[#FF6321]" : 
                      alert.severity === 'MEDIUM' ? "bg-[#5A5A40]" : "bg-[#8E9299]"
                    )} />
                    <div>
                      <h4 className="text-sm font-medium group-hover:underline">{alert.recordName}</h4>
                      <div className="flex gap-3 mt-1">
                        <span className="text-[10px] font-mono text-[#8E9299]">DATE: {new Date(alert.createdAt).toLocaleDateString()}</span>
                        <span className="text-[10px] font-mono text-[#8E9299]">STATUS: {alert.status}</span>
                      </div>
                    </div>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 border-t border-[#E4E3E0] text-center">
            <button className="text-[10px] font-mono uppercase tracking-widest hover:underline">View All Tickets</button>
          </div>
        </div>

        {/* Drill-down Data Grid */}
        <div className="bg-white border border-[#141414] flex flex-col">
          <div className="bg-[#141414] text-white px-4 py-2 flex justify-between items-center">
            <h3 className="font-mono text-xs tracking-widest uppercase">
              {selectedMonth ? `Details for ${selectedMonth}` : 'Newly Uploaded Documents'}
            </h3>
            {selectedMonth && (
              <button 
                onClick={() => setSelectedMonth(null)}
                className="text-[10px] font-mono hover:underline"
              >
                CLEAR FILTER
              </button>
            )}
          </div>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-bottom border-[#141414]">
                  <th className="p-3 text-[10px] font-mono uppercase opacity-50">Document</th>
                  <th className="p-3 text-[10px] font-mono uppercase opacity-50">Type</th>
                  <th className="p-3 text-[10px] font-mono uppercase opacity-50">Status</th>
                  <th className="p-3 text-[10px] font-mono uppercase opacity-50">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E3E0]">
                {(selectedMonth ? filteredRecords : MOCK_OCR_RECORDS.slice(0, 6)).map((record) => (
                  <tr key={record.id} className="hover:bg-[#F5F5F0] transition-colors">
                    <td className="p-3">
                      <div className="text-xs font-medium truncate max-w-[200px]">{record.fileName}</div>
                      <div className="text-[10px] text-[#8E9299] font-mono">{record.recordCode}</div>
                    </td>
                    <td className="p-3 text-[10px] font-mono">{record.type}</td>
                    <td className="p-3">
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 font-mono",
                        record.ocrResult === 'Thành công' ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"
                      )}>
                        {record.ocrResult}
                      </span>
                    </td>
                    <td className="p-3">
                      <button className="p-1 hover:bg-[#E4E3E0] rounded transition-colors">
                        <Search size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 border-t border-[#E4E3E0] text-center">
            <button className="text-[10px] font-mono uppercase tracking-widest hover:underline">View All Records</button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface KPICardProps {
  title: string;
  value: string;
  trend: string;
  isPositive: boolean;
  icon: React.ReactNode;
  alert?: boolean;
  description?: string;
  color?: string;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, trend, isPositive, icon, alert, description, color }) => {
  return (
    <motion.div 
      whileHover={{ y: -2 }}
      className={cn(
        "bg-white border p-4 flex flex-col justify-between h-32 transition-all",
        alert ? "border-[#FF6321] border-2 shadow-[4px_4px_0px_0px_#FF6321]" : "border-[#141414]"
      )}
    >
      <div className="flex justify-between items-start">
        <span className="text-[10px] font-mono uppercase tracking-wider opacity-50">{title}</span>
        <div className="opacity-30">{icon}</div>
      </div>
      <div>
        <div className={cn("text-2xl font-serif italic", color || "text-[#141414]")}>{value}</div>
        <div className="flex justify-between items-end mt-1">
          <div className={cn(
            "text-[10px] font-mono flex items-center gap-1",
            isPositive ? "text-green-600" : "text-[#FF6321]"
          )}>
            {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
            {trend}
          </div>
          {description && <div className="text-[9px] font-mono opacity-40 italic">{description}</div>}
        </div>
      </div>
    </motion.div>
  );
};

export default AIOCRDashboard;
