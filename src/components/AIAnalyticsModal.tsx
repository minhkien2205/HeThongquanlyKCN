import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  MessageSquare, 
  AlertTriangle, 
  ChevronRight, 
  Search, 
  Download, 
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  HardDrive,
  CheckCircle2,
  Clock,
  ExternalLink,
  X
} from 'lucide-react';
import { aiAnalyticsService } from '../services/AIAnalyticsService';
import { AIHotTopic } from '../types';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

interface AIAnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIAnalyticsModal: React.FC<AIAnalyticsModalProps> = ({ isOpen, onClose }) => {
  const [hotTopics, setHotTopics] = useState<AIHotTopic[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [selectedTopic, setSelectedTopic] = useState<AIHotTopic | null>(null);
  const [isMigrating, setIsMigrating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [topics, kpi] = await Promise.all([
        aiAnalyticsService.getHotTopics(),
        aiAnalyticsService.getKPIMetrics()
      ]);
      setHotTopics(topics);
      setMetrics(kpi);
    } catch (err) {
      console.error('Error loading AI analytics:', err);
      setError('Không thể tải dữ liệu thống kê AI. Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMigrate = async () => {
    setIsMigrating(true);
    try {
      const result = await aiAnalyticsService.migrateLogsToColdStorage();
      toast.success(`Đã di chuyển ${result.sizeMB}MB nhật ký sang ${result.destination}`);
    } catch (err) {
      toast.error('Lỗi di chuyển nhật ký');
    } finally {
      setIsMigrating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-6xl max-h-[90vh] bg-slate-50 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-white/20"
        >
          {/* Header */}
          <div className="p-6 md:p-8 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Giám sát Vận hành AI</h2>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">Hệ thống Phân tích & Nhật ký Kiểm toán</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handleMigrate}
                disabled={isMigrating}
                className="hidden md:flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
              >
                {isMigrating ? <Clock className="animate-spin" size={18} /> : <HardDrive size={18} />}
                {isMigrating ? 'Đang nén...' : 'Nén & Lưu trữ Lạnh'}
              </button>
              <button 
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="w-12 h-12 bg-blue-600/10 rounded-2xl flex items-center justify-center mb-4">
                  <TrendingUp className="text-blue-600 animate-pulse" size={32} />
                </div>
                <p className="text-sm font-black text-slate-900 tracking-tight">Đang tải dữ liệu phân tích AI...</p>
              </div>
            ) : error || !metrics ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <AlertTriangle className="text-red-500 mb-4" size={48} />
                <h3 className="text-lg font-black text-slate-900 mb-2">Lỗi tải dữ liệu</h3>
                <p className="text-sm text-slate-500 mb-6">{error || 'Dữ liệu không khả dụng.'}</p>
                <button onClick={loadData} className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold">Thử lại</button>
              </div>
            ) : (
              <>
                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <KPICard 
                    title="Tỷ lệ thành công" 
                    value={`${metrics.successRate}%`} 
                    trend="+2.4%" 
                    target="95%"
                    icon={<CheckCircle2 className="text-green-500" />}
                    status={metrics.successRate >= 95 ? 'success' : 'warning'}
                  />
                  <KPICard 
                    title="Tỷ lệ hài lòng" 
                    value={`${metrics.satisfactionRate}%`} 
                    trend="+1.2%" 
                    target="90%"
                    icon={<TrendingUp className="text-blue-500" />}
                    status="success"
                  />
                  <KPICard 
                    title="Tổng số truy vấn" 
                    value={metrics.totalQueries.toLocaleString()} 
                    trend="+15%" 
                    icon={<MessageSquare className="text-purple-500" />}
                    status="neutral"
                  />
                  <KPICard 
                    title="Thời gian phản hồi" 
                    value={`${metrics.avgResponseTime}s`} 
                    trend="-0.3s" 
                    icon={<Clock className="text-orange-500" />}
                    status="success"
                  />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Hot Topics Chart */}
                  <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 tracking-tight">Điểm nóng vướng mắc</h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Phân tích từ khóa theo tần suất</p>
                      </div>
                    </div>
                    
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart 
                          data={hotTopics} 
                          layout="vertical"
                          onClick={(data: any) => data && setSelectedTopic(data.activePayload?.[0].payload)}
                        >
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                          <XAxis type="number" hide />
                          <YAxis 
                            dataKey="keyword" 
                            type="category" 
                            width={120} 
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 11, fontWeight: 700, fill: '#64748b' }}
                          />
                          <Tooltip 
                            cursor={{ fill: '#f8fafc' }}
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                          <Bar 
                            dataKey="count" 
                            fill="#3b82f6" 
                            radius={[0, 8, 8, 0]} 
                            barSize={24}
                            className="cursor-pointer"
                          >
                            {hotTopics.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Drill-down Panel */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col min-h-[300px]">
                    <AnimatePresence mode="wait">
                      {selectedTopic ? (
                        <motion.div
                          key="drill-down"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="flex flex-col h-full"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-black text-slate-900 tracking-tight">Chi tiết: {selectedTopic.keyword}</h3>
                            <button onClick={() => setSelectedTopic(null)} className="text-[10px] font-black text-blue-600 uppercase">Đóng</button>
                          </div>

                          <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            <section>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Doanh nghiệp ({selectedTopic.enterprises.length})</p>
                              <div className="space-y-1">
                                {selectedTopic.enterprises.map((ent, idx) => (
                                  <div key={idx} className="p-2 bg-slate-50 rounded-lg flex items-center justify-between text-xs font-bold text-slate-700">
                                    {ent}
                                  </div>
                                ))}
                              </div>
                            </section>

                            <section>
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Phiên chat ({selectedTopic.sessions.length})</p>
                              <div className="space-y-1">
                                {selectedTopic.sessions.map((session, idx) => (
                                  <div key={idx} className="p-2 bg-white border border-slate-100 rounded-lg text-[10px] font-bold text-slate-900 flex items-center justify-between">
                                    {session}
                                    <ExternalLink size={10} className="text-slate-300" />
                                  </div>
                                ))}
                              </div>
                            </section>
                          </div>
                        </motion.div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center py-10">
                          <Search className="text-slate-200 mb-2" size={24} />
                          <p className="text-xs text-slate-400 font-bold">Chọn từ khóa để xem chi tiết</p>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Error Cases */}
                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                  <h3 className="text-lg font-black text-slate-900 tracking-tight mb-6">Các trường hợp lỗi hệ thống</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-50">
                          <th className="text-left py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                          <th className="text-left py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Câu hỏi</th>
                          <th className="text-left py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Nguyên nhân</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {metrics.errorCases.map((err: any) => (
                          <tr key={err.id}>
                            <td className="py-3 px-4 text-[10px] font-bold text-slate-500">{new Date(err.timestamp).toLocaleDateString('vi-VN')}</td>
                            <td className="py-3 px-4 text-xs font-bold text-slate-700">{err.question}</td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 bg-red-50 text-red-600 text-[9px] font-black rounded-md uppercase">{err.reason}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

interface KPICardProps {
  title: string;
  value: string;
  trend: string;
  target?: string;
  icon: React.ReactNode;
  status: 'success' | 'warning' | 'danger' | 'neutral';
}

const KPICard: React.FC<KPICardProps> = ({ title, value, trend, target, icon }) => {
  const isPositive = trend.startsWith('+');
  
  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-black",
          isPositive ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
        )}>
          {trend}
        </div>
      </div>
      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</h4>
      <div className="flex items-baseline gap-2">
        <span className="text-xl font-black text-slate-900 tracking-tight">{value}</span>
        {target && <span className="text-[9px] font-bold text-slate-300 italic">Target: {target}</span>}
      </div>
    </div>
  );
};
