import React, { useState } from 'react';
import { 
  ChevronRight, 
  MapPin, 
  Edit, 
  Download, 
  FileText, 
  Building2, 
  LayoutGrid, 
  Info, 
  Calendar, 
  Clock, 
  DollarSign, 
  Maximize2, 
  Mail, 
  Phone, 
  Hash,
  ArrowLeft,
  History as HistoryIcon
} from 'lucide-react';
import { motion } from 'motion/react';
import { IndustrialZone, UserRole, LandPlot, Enterprise } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { LandPlotTab } from './LandPlotTab';
import { LeaseContractTab } from './LeaseContractTab';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';

interface IndustrialZoneDetailProps {
  zone: IndustrialZone;
  role: UserRole;
  onBack: () => void;
  onEdit: (zone: IndustrialZone) => void;
  onViewOnMap: (zone: IndustrialZone | LandPlot) => void;
  onViewEnterprise?: (enterprise: Enterprise) => void;
}

type TabType = 'overview' | 'plots' | 'contracts' | 'enterprises' | 'legal';

export const IndustrialZoneDetail: React.FC<IndustrialZoneDetailProps> = ({ 
  zone: initialZone, 
  role, 
  onBack, 
  onEdit, 
  onViewOnMap,
  onViewEnterprise
}) => {
  const { user } = useAuth();
  const [zone, setZone] = useState<IndustrialZone>(initialZone);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const handleUpdatePlots = (newPlots: LandPlot[]) => {
    setZone(prev => ({ ...prev, land_plots: newPlots }));
  };

  const occupancy = (zone.tong_dien_tich_ha > 0 ? ((1 - (zone.dien_tich_trong_ha || 0) / zone.tong_dien_tich_ha) * 100) : 0).toFixed(1);

  const renderOverview = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* General Info Widget */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Info size={18} className="text-blue-600" />
            <h3 className="font-bold text-slate-900">Thông tin cơ bản</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pháp lý & Quy mô</h4>
              <div className="space-y-3">
                <InfoItem icon={<Hash size={14}/>} label="Số Quyết định" value={zone.so_quyet_dinh || 'N/A'} />
                <InfoItem icon={<Calendar size={14}/>} label="Ngày ban hành" value={zone.ngay_ban_hanh || 'N/A'} />
                <InfoItem icon={<Clock size={14}/>} label="Thời hạn dự án" value={zone.thoi_han_du_an || 'N/A'} />
                <InfoItem icon={<Maximize2 size={14}/>} label="Tổng diện tích" value={`${zone.tong_dien_tich_ha} ha`} />
                <InfoItem icon={<DollarSign size={14}/>} label="Tổng vốn đầu tư" value={`${zone.tong_von_dau_tu || 0} tỷ VNĐ`} />
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chủ đầu tư</h4>
              <div className="space-y-3">
                <InfoItem icon={<Building2 size={14}/>} label="Tên doanh nghiệp" value={zone.chu_dau_tu || 'N/A'} />
                <InfoItem icon={<Hash size={14}/>} label="Mã số thuế" value={zone.mst || 'N/A'} />
                <InfoItem icon={<Mail size={14}/>} label="Email liên hệ" value={zone.email || 'N/A'} />
                <InfoItem icon={<Phone size={14}/>} label="Số điện thoại" value={zone.phone || 'N/A'} />
              </div>
            </div>
          </div>
        </div>

        {/* Progress Trackers */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <LayoutGrid size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Tiến độ Giải phóng mặt bằng</h4>
                  <p className="text-xs text-slate-500">Tỷ lệ diện tích đã hoàn thành đền bù, GPMB</p>
                </div>
              </div>
              <span className="text-2xl font-black text-emerald-600">{zone.tien_do_gpmb || 0}%</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${zone.tien_do_gpmb || 0}%` }}
                className="h-full bg-emerald-500 rounded-full"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                  <Building2 size={18} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Tỷ lệ lấp đầy</h4>
                  <p className="text-xs text-slate-500">Tỷ lệ diện tích đất công nghiệp đã cho thuê</p>
                </div>
              </div>
              <span className="text-2xl font-black text-blue-600">{occupancy}%</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-full overflow-hidden flex cursor-pointer" onClick={() => setActiveTab('plots')}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${occupancy}%` }}
                className="h-full bg-blue-500"
                title="Đã lấp đầy"
              />
              <div className="h-full bg-slate-200 flex-1" title="Đất trống" />
            </div>
            <p className="text-[10px] text-slate-400 text-center italic">Click vào thanh tiến trình để xem chi tiết danh sách lô đất</p>
          </div>
        </div>
      </div>

      {/* Land Use Structure Chart */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">Cơ cấu sử dụng đất</h3>
          <p className="text-xs text-slate-500">Phân tích tỷ lệ các loại đất trong quy hoạch</p>
        </div>
        <div className="flex-1 min-h-[300px] p-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={zone.co_cau_su_dung_dat || []}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="area"
                nameKey="type"
                onClick={() => setActiveTab('plots')}
                className="cursor-pointer"
              >
                {(zone.co_cau_su_dung_dat || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                formatter={(value: number) => [`${value} ha`, 'Diện tích']}
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-100 rounded-b-xl">
          <p className="text-[10px] text-slate-500 text-center">Click vào biểu đồ để xem chi tiết từng lô đất theo phân loại</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-full">
      {/* Breadcrumb & Header */}
      <div className="space-y-4">
        <nav className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <button onClick={onBack} className="hover:text-blue-600 transition-colors">Danh sách Khu công nghiệp</button>
          <ChevronRight size={14} />
          <span className="text-slate-900">{zone.ten_kcn}</span>
        </nav>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-center overflow-hidden p-2">
              {zone.logo_url ? (
                <img src={zone.logo_url} alt={zone.ten_kcn} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
              ) : (
                <Building2 size={32} className="text-slate-300" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-[28px] font-black text-slate-900 tracking-tight font-verdana not-italic">{zone.ten_kcn}</h1>
                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  zone.trang_thai === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                  zone.trang_thai === 'implementing' ? 'bg-blue-100 text-blue-700' : 
                  zone.trang_thai === 'suspended' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                }`}>
                  {zone.trang_thai === 'active' ? 'Đang hoạt động' : 
                   zone.trang_thai === 'implementing' ? 'Đang triển khai' : 
                   zone.trang_thai === 'suspended' ? 'Tạm ngưng' : 'Bị khóa'}
                </span>
              </div>
              <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                <div className="flex items-center gap-1">
                  <MapPin size={14} />
                  {zone.huyen_thi_xa}, {zone.tinh_thanh}
                </div>
                <div className="flex items-center gap-1">
                  <FileText size={14} />
                  Mã: {zone.ma_kcn}
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => onViewOnMap(zone)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
            >
              <MapPin size={16} />
              Xem trên bản đồ
            </button>
            {user?.role === 'admin' && (
              <button 
                onClick={() => {
                  toast.info('Đang chuyển đến tab Bảo mật & Audit...');
                }}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
              >
                <HistoryIcon size={16} />
                Lịch sử Audit
              </button>
            )}
            {(role === 'admin' || role === 'can_bo') && !zone.is_example && (
              <button 
                onClick={() => onEdit(zone)}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
              >
                <Edit size={16} />
                Sửa hồ sơ
              </button>
            )}
            <button 
              onClick={() => {
                toast.success(`Đang khởi tạo báo cáo chi tiết cho KCN ${zone.ten_kcn}...`);
                setTimeout(() => {
                  toast.success('Báo cáo đã được tạo thành công! Đang tải xuống...');
                }, 1500);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
            >
              <Download size={16} />
              Xuất báo cáo
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-8">
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label="Tổng quan (Dashboard)" />
        <TabButton active={activeTab === 'plots'} onClick={() => setActiveTab('plots')} label="Danh sách Lô đất" />
        <TabButton active={activeTab === 'contracts'} onClick={() => setActiveTab('contracts')} label="Hợp đồng thuê" />
        <TabButton active={activeTab === 'enterprises'} onClick={() => setActiveTab('enterprises')} label="Doanh nghiệp & Dự án" />
        <TabButton active={activeTab === 'legal'} onClick={() => setActiveTab('legal')} label="Hồ sơ Pháp lý" />
      </div>

      {/* Tab Content */}
      <div className="py-4">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'plots' && (
          <LandPlotTab 
            zoneId={zone.id}
            zone={zone}
            plots={zone.land_plots || []}
            role={role}
            onUpdatePlots={handleUpdatePlots}
            onUpdateZone={setZone}
            onViewOnMap={onViewOnMap}
          />
        )}
        {activeTab === 'contracts' && (
          <LeaseContractTab 
            plots={zone.land_plots || []}
            role={role}
            onUpdatePlots={handleUpdatePlots}
          />
        )}
        {activeTab === 'enterprises' && (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên doanh nghiệp</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngành nghề</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vốn đầu tư (tỷ VNĐ)</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Diện tích thuê (ha)</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(zone.enterprises || []).map((ent) => (
                  <tr key={ent.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => {
                          // In a real app, we'd fetch the full enterprise object
                          // For now, we'll pass what we have or mock it
                          onViewEnterprise?.(ent as any);
                        }}
                        className="font-bold text-slate-900 hover:text-blue-600 transition-colors text-left"
                      >
                        {ent.name}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ent.type}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ent.investment_capital} tỷ VNĐ</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{ent.land_area} ha</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        ent.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                        ent.status === 'implementing' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {ent.status === 'active' ? 'Đang hoạt động' : 
                         ent.status === 'implementing' ? 'Đang triển khai' : 'Tạm ngưng'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {activeTab === 'legal' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(zone.legal_documents || []).map((doc) => (
              <div key={doc.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <FileText size={24} />
                  </div>
                  <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                    doc.status === 'valid' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {doc.status === 'valid' ? 'Còn hiệu lực' : 'Hết hiệu lực'}
                  </span>
                </div>
                <div className="mt-4 space-y-1">
                  <h4 className="font-bold text-slate-900 line-clamp-2">{doc.title}</h4>
                  <p className="text-xs text-slate-500">{doc.type} • {doc.issue_date}</p>
                </div>
                <button 
                  onClick={() => {
                    // Mock download action
                    toast.success(`Đang tải xuống tài liệu: ${doc.title}`);
                  }}
                  className="mt-6 w-full flex items-center justify-center gap-2 py-2 bg-slate-50 text-slate-700 rounded-lg text-sm font-bold hover:bg-blue-50 hover:text-blue-600 transition-all border border-slate-100"
                >
                  <Download size={16} />
                  Tải xuống hồ sơ
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="flex items-start gap-3">
    <div className="mt-1 text-slate-400">{icon}</div>
    <div>
      <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">{label}</p>
      <p className="text-sm font-bold text-slate-700">{value}</p>
    </div>
  </div>
);

const TabButton = ({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) => (
  <button 
    onClick={onClick}
    className={`pb-4 text-sm font-bold transition-all relative ${
      active ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'
    }`}
  >
    {label}
    {active && (
      <motion.div 
        layoutId="activeTab"
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
      />
    )}
  </button>
);
