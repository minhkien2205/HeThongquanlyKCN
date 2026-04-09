import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Mail, 
  MessageSquare, 
  Smartphone, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  RefreshCw, 
  Search,
  Filter,
  Eye,
  Send,
  Loader2,
  ShieldAlert,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { notificationService } from '../services/notificationService';
import { notificationWorker } from '../services/notificationWorker';
import { NotificationJob, NotificationLog } from '../types';
import { toast } from 'sonner';

export const NotificationMonitoring: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'queue' | 'logs'>('queue');
  const [jobs, setJobs] = useState<NotificationJob[]>([]);
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const refreshData = () => {
    setLoading(true);
    setTimeout(() => {
      setJobs([...notificationService.getJobs()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setLogs([...notificationWorker.getLogs()].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    refreshData();
    const interval = setInterval(refreshData, 5000); // Auto refresh
    return () => clearInterval(interval);
  }, []);

  const triggerTestNotification = async (priority: 'NORMAL' | 'CRITICAL' = 'NORMAL') => {
    const eventId = priority === 'CRITICAL' ? 'ENV_THRESHOLD_EXCEEDED' : 'G2B_STATUS_CHANGE';
    const data = priority === 'CRITICAL' ? {
      '[Tram_ID]': 'ST-TEST-99',
      '[Ten_KCN]': 'KCN Việt Hưng',
      '[Chi_So]': 'SO2',
      '[Gia_Tri]': '250'
    } : {
      '[Ten_Doanh_Nghiep]': 'Test Enterprise',
      '[Ma_Ticket]': `TK-TEST-${Math.floor(Math.random() * 1000)}`,
      '[Thoi_Gian]': new Date().toLocaleString(),
      '[SLA_Time]': '2 giờ'
    };

    toast.promise(notificationService.sendNotification({
      eventId,
      recipientId: '1', // Admin
      data,
      priority
    }), {
      loading: 'Đang đẩy vào hàng đợi...',
      success: (res) => `Đã tiếp nhận Job ${res.jobId} (< 100ms)`,
      error: 'Lỗi khi gửi thông báo'
    });
    
    refreshData();
  };

  const triggerTestOTP = async () => {
    const phone = '0905678123';
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const result = await notificationService.sendOTP(phone, otp);
    
    if (result.success) {
      toast.success(`Đã tiếp nhận Job ${result.jobId} (< 100ms)`);
    } else {
      toast.error(result.error || 'Lỗi khi gửi OTP');
    }
    
    refreshData();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
      case 'success':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'FAILED':
      case 'failed':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'RETRYING':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'SKIPPED':
      case 'skipped':
        return 'bg-slate-100 text-slate-600 border-slate-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'Email': return <Mail size={14} />;
      case 'SMS': return <MessageSquare size={14} />;
      case 'Push': return <Smartphone size={14} />;
      case 'Zalo': return <div className="w-3.5 h-3.5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[8px] font-bold">Z</div>;
      default: return <Bell size={14} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="text-blue-600" />
            CỔNG THÔNG BÁO ĐA KÊNH (NOTIFICATION GATEWAY)
          </h2>
          <p className="text-sm text-slate-500 mt-1">Quản lý hàng đợi, render template và nhật ký đối soát API đối tác</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => triggerTestNotification('NORMAL')}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all flex items-center gap-2"
          >
            <Send size={16} />
            Test Normal
          </button>
          <button 
            onClick={triggerTestOTP}
            className="px-4 py-2 bg-amber-100 text-amber-700 rounded-xl text-sm font-bold hover:bg-amber-200 transition-all flex items-center gap-2"
          >
            <ShieldAlert size={16} />
            Test OTP (Rate Limit)
          </button>
          <button 
            onClick={() => triggerTestNotification('CRITICAL')}
            className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all flex items-center gap-2"
          >
            <ShieldAlert size={16} />
            Test Critical
          </button>
          <button 
            onClick={refreshData}
            className={`p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-all ${loading ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={20} />
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hàng đợi hiện tại</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{jobs.filter(j => j.status === 'PENDING' || j.status === 'PROCESSING').length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thành công (24h)</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">{logs.filter(l => l.status === 'success').length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Thất bại/DLQ</p>
          <p className="text-2xl font-black text-red-600 mt-1">{jobs.filter(j => j.status === 'FAILED').length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tỷ lệ Retry</p>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {jobs.length > 0 ? Math.round((jobs.filter(j => j.retryCount > 0).length / jobs.length) * 100) : 0}%
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
        <div className="flex border-b border-slate-100">
          <button 
            onClick={() => setActiveTab('queue')}
            className={`px-6 py-4 text-sm font-bold transition-all relative ${activeTab === 'queue' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <div className="flex items-center gap-2">
              <Clock size={16} />
              Hàng đợi tin nhắn (Queue)
            </div>
            {activeTab === 'queue' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
          <button 
            onClick={() => setActiveTab('logs')}
            className={`px-6 py-4 text-sm font-bold transition-all relative ${activeTab === 'logs' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <div className="flex items-center gap-2">
              <History size={16} />
              Nhật ký đối soát (Logs)
            </div>
            {activeTab === 'logs' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />}
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6 flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Tìm kiếm theo mã Job, người nhận..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-100 transition-all">
              <Filter size={18} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Mã Job / Thời gian</th>
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Sự kiện / Ưu tiên</th>
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Người nhận</th>
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Trạng thái</th>
                  <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {activeTab === 'queue' ? (
                  jobs.filter(j => j.id.includes(searchTerm) || j.recipientId.includes(searchTerm)).map((job) => (
                    <tr key={job.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all group">
                      <td className="py-4 px-2">
                        <div className="font-mono text-xs font-bold text-slate-900">{job.id}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{new Date(job.createdAt).toLocaleString()}</div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-xs font-bold text-slate-700">{job.eventId}</div>
                        <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-black mt-1 ${job.priority === 'CRITICAL' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                          {job.priority}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-xs font-medium text-slate-600">User ID: {job.recipientId}</div>
                      </td>
                      <td className="py-4 px-2">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(job.status)}`}>
                          {job.status === 'PROCESSING' && <Loader2 size={10} className="animate-spin" />}
                          {job.status}
                          {job.retryCount > 0 && <span className="opacity-60">({job.retryCount}/3)</span>}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-[10px] text-slate-500 max-w-[200px] truncate">
                          {job.error || JSON.stringify(job.data)}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  logs.filter(l => l.jobId.includes(searchTerm) || l.recipientAddress.includes(searchTerm)).map((log) => (
                    <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all group">
                      <td className="py-4 px-2">
                        <div className="font-mono text-xs font-bold text-slate-900">{log.jobId}</div>
                        <div className="text-[10px] text-slate-400 mt-1">{new Date(log.timestamp).toLocaleString()}</div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                          {getChannelIcon(log.channel)}
                          {log.channel}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-xs font-mono text-slate-600">{log.recipientAddress}</div>
                      </td>
                      <td className="py-4 px-2">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(log.status)}`}>
                          {log.status === 'success' ? <CheckCircle2 size={10} /> : <XCircle size={10} />}
                          {log.status === 'success' ? 'Delivered' : log.status === 'skipped' ? 'Skipped' : 'Failed'}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-[10px] text-slate-500 max-w-[250px] line-clamp-2">
                          {log.errorMessage || log.content}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* NFR Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
          <h4 className="text-sm font-black text-blue-900 uppercase tracking-tight mb-2">Async Message Queue</h4>
          <p className="text-xs text-blue-700 leading-relaxed">
            Mọi yêu cầu gửi tin được đẩy vào hàng đợi và phản hồi ngay lập tức cho module nghiệp vụ trong &lt; 100ms. 
            Background Worker xử lý việc render và gọi API đối tác độc lập.
          </p>
        </div>
        <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100">
          <h4 className="text-sm font-black text-purple-900 uppercase tracking-tight mb-2">Channel Routing Guard</h4>
          <p className="text-xs text-purple-700 leading-relaxed">
            Tôn trọng thiết lập cá nhân của người dùng. Tuy nhiên, các cảnh báo <strong>CRITICAL</strong> 
            sẽ bỏ qua thiết lập và ép gửi qua SMS/Zalo để đảm bảo an toàn.
          </p>
        </div>
        <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
          <h4 className="text-sm font-black text-amber-900 uppercase tracking-tight mb-2">Retry & DLQ Policy</h4>
          <p className="text-xs text-amber-700 leading-relaxed">
            Tự động thử lại tối đa 3 lần nếu API đối tác lỗi. Sau 3 lần thất bại, Job được chuyển vào 
            Dead Letter Queue (DLQ) để quản trị viên kiểm tra thủ công.
          </p>
        </div>
      </div>
    </div>
  );
};
