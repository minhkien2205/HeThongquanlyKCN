import React from 'react';
import { 
  ArrowLeft, 
  Settings2, 
  Activity, 
  Wrench, 
  AlertTriangle, 
  FileText, 
  History, 
  ExternalLink,
  MapPin,
  Calendar,
  User,
  ShieldCheck,
  ChevronRight,
  Zap,
  Droplets,
  Navigation,
  Wind,
  Wifi,
  Flame,
  CheckCircle2,
  Clock,
  Edit
} from 'lucide-react';
import { motion } from 'motion/react';
import { InfrastructureAsset, AssetStatus, AssetGroup } from './AssetInventory';

interface AssetDetailProps {
  asset: InfrastructureAsset;
  onBack: () => void;
}

// --- Mock Dynamic Data ---

const MOCK_MAINTENANCE_HISTORY = [
  { id: 'm1', date: '2026-01-15', type: 'Định kỳ', technician: 'Nguyễn Văn A', status: 'Hoàn thành', notes: 'Thay dầu máy biến áp, vệ sinh sứ cách điện.' },
  { id: 'm2', date: '2025-07-20', type: 'Sửa chữa', technician: 'Trần Văn B', status: 'Hoàn thành', notes: 'Xử lý rò rỉ dầu nhẹ tại van xả.' },
  { id: 'm3', date: '2025-01-10', type: 'Định kỳ', technician: 'Lê Văn C', status: 'Hoàn thành', notes: 'Kiểm tra hệ thống làm mát, đo điện trở cách điện.' },
];

const MOCK_INCIDENT_TICKETS = [
  { id: 't1', date: '2026-03-20', severity: 'Cao', status: 'Đang xử lý', title: 'Nhiệt độ dầu tăng cao bất thường', description: 'Cảm biến báo nhiệt độ dầu vượt ngưỡng 85 độ C.' },
  { id: 't2', date: '2025-11-05', severity: 'Trung bình', status: 'Đã đóng', title: 'Tiếng ồn lạ khi vận hành', description: 'Có tiếng kêu rè rè tại khu vực lõi thép.' },
];

const MOCK_AUDIT_LOGS = [
  { id: 'a1', user: 'nguyenminhkien220504@gmail.com', time: '2026-03-30 09:15:22', action: 'Cập nhật', changes: 'Thay đổi công suất thiết kế từ 90 lên 100 MVA', ip: '192.168.1.45' },
  { id: 'a2', user: 'admin_kcn_yenphong', time: '2026-01-10 14:20:05', action: 'Thêm mới', changes: 'Khởi tạo hồ sơ tài sản gốc', ip: '10.0.0.12' },
];

export const AssetDetail: React.FC<AssetDetailProps> = ({ asset, onBack }) => {
  const getStatusBadge = (status: AssetStatus) => {
    switch (status) {
      case 'Tốt':
        return <span className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
          <CheckCircle2 size={14} /> HOẠT ĐỘNG TỐT
        </span>;
      case 'Cần bảo trì':
        return <span className="px-3 py-1.5 bg-amber-50 text-amber-600 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
          <Clock size={14} /> CẦN BẢO TRÌ
        </span>;
      case 'Sự cố':
        return <span className="px-3 py-1.5 bg-red-50 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
          <AlertTriangle size={14} /> SỰ CỐ
        </span>;
      case 'Mất kết nối':
        return <span className="px-3 py-1.5 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
          <Wifi size={14} /> MẤT KẾT NỐI
        </span>;
    }
  };

  const getGroupIcon = (group: AssetGroup) => {
    switch (group) {
      case 'Điện': return <Zap size={24} className="text-amber-500" />;
      case 'Nước': return <Droplets size={24} className="text-blue-500" />;
      case 'Giao thông': return <Navigation size={24} className="text-slate-500" />;
      case 'Môi trường': return <Wind size={24} className="text-emerald-500" />;
      case 'Viễn thông': return <Wifi size={24} className="text-indigo-500" />;
      case 'PCCC': return <Flame size={24} className="text-red-500" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Detail Header */}
      <div className="bg-white border-b border-slate-100 px-8 py-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack}
            className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-2xl transition-all"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-600/20">
              {getGroupIcon(asset.group)}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{asset.name}</h2>
                {getStatusBadge(asset.status)}
              </div>
              <div className="flex items-center gap-4 mt-2">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Mã tài sản: <span className="text-blue-600">{asset.code}</span></p>
                <div className="w-1 h-1 bg-slate-200 rounded-full" />
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Khu vực: <span className="text-slate-600">{asset.zone}</span></p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            <Edit size={18} /> CHỈNH SỬA HỒ SƠ
          </button>
          <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition-all shadow-xl">
            <Wrench size={18} /> LẬP LỊCH BẢO TRÌ
          </button>
        </div>
      </div>

      {/* Detail Content */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Static Info & Specs */}
          <div className="lg:col-span-1 space-y-8">
            {/* Technical Specs Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center gap-3">
                <Settings2 size={18} className="text-blue-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Thông số kỹ thuật gốc</h3>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Công suất thiết kế</p>
                    <p className="text-xl font-black text-slate-900">{asset.designCapacity.toLocaleString()} <span className="text-xs font-bold text-slate-400">{asset.unit}</span></p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Định vị GIS (GPS)</p>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-slate-400">LAT:</span>
                        <span className="text-sm font-mono font-bold text-slate-700">{asset.location.lat.toFixed(6)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-black text-slate-400">LNG:</span>
                        <span className="text-sm font-mono font-bold text-slate-700">{asset.location.lng.toFixed(6)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Mô tả hạng mục</p>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {asset.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-50 space-y-3">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Hồ sơ đính kèm (DMS)</p>
                  <div className="space-y-2">
                    <button className="w-full flex items-center justify-between p-3 bg-blue-50/50 hover:bg-blue-50 rounded-xl transition-all group">
                      <div className="flex items-center gap-3">
                        <FileText size={16} className="text-blue-600" />
                        <span className="text-xs font-bold text-blue-900">Bản vẽ hoàn công.pdf</span>
                      </div>
                      <ExternalLink size={14} className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                    <button className="w-full flex items-center justify-between p-3 bg-blue-50/50 hover:bg-blue-50 rounded-xl transition-all group">
                      <div className="flex items-center gap-3">
                        <FileText size={16} className="text-blue-600" />
                        <span className="text-xs font-bold text-blue-900">HDSD_Van_hanh.pdf</span>
                      </div>
                      <ExternalLink size={14} className="text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Audit Log Card */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center gap-3">
                <ShieldCheck size={18} className="text-blue-600" />
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Nhật ký kiểm toán (Audit Log)</h3>
              </div>
              <div className="p-6 space-y-6">
                {MOCK_AUDIT_LOGS.map((log) => (
                  <div key={log.id} className="relative pl-6 border-l-2 border-slate-100 space-y-1 pb-4 last:pb-0">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 bg-white border-2 border-blue-600 rounded-full" />
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">{log.action}</span>
                      <span className="text-[10px] text-slate-400 font-bold">{log.time}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-900">{log.changes}</p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                      <User size={10} /> {log.user}
                      <span className="mx-1">•</span>
                      IP: {log.ip}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic History & Tickets */}
          <div className="lg:col-span-2 space-y-8">
            {/* Maintenance History */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <History size={18} className="text-blue-600" />
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Lịch sử bảo trì</h3>
                </div>
                <button className="text-[10px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest">Xem tất cả</button>
              </div>
              <div className="p-0">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/30 border-b border-slate-50">
                      <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày thực hiện</th>
                      <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại</th>
                      <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Kỹ thuật viên</th>
                      <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nội dung xử lý</th>
                      <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {MOCK_MAINTENANCE_HISTORY.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/30 transition-colors">
                        <td className="px-6 py-4 text-xs font-bold text-slate-900">{item.date}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest ${
                            item.type === 'Định kỳ' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                          }`}>
                            {item.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs font-medium text-slate-600">{item.technician}</td>
                        <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">{item.notes}</td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{item.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Incident Tickets */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle size={18} className="text-red-600" />
                  <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Danh sách Ticket sự cố</h3>
                </div>
                <button className="text-[10px] font-black text-blue-600 hover:text-blue-700 uppercase tracking-widest">Xem tất cả</button>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {MOCK_INCIDENT_TICKETS.map((ticket) => (
                  <div key={ticket.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-all group">
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest ${
                        ticket.severity === 'Cao' ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
                      }`}>
                        Mức độ: {ticket.severity}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">{ticket.date}</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{ticket.title}</h4>
                    <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">{ticket.description}</p>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200/50">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${ticket.status === 'Đang xử lý' ? 'bg-blue-500 animate-pulse' : 'bg-emerald-500'}`} />
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{ticket.status}</span>
                      </div>
                      <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
