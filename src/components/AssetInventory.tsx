import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Download, 
  MoreVertical, 
  Eye, 
  Edit, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Zap,
  Droplets,
  Navigation,
  Wind,
  Wifi,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';

// --- Types ---

export type AssetStatus = 'Tốt' | 'Cần bảo trì' | 'Sự cố' | 'Mất kết nối';
export type AssetGroup = 'Điện' | 'Nước' | 'Giao thông' | 'Môi trường' | 'Viễn thông' | 'PCCC';

export interface InfrastructureAsset {
  id: string;
  code: string;
  name: string;
  description: string;
  group: AssetGroup;
  status: AssetStatus;
  lastMaintenance: string;
  lastUpdate: string;
  designCapacity: number;
  unit: string;
  location: { lat: number; lng: number };
  zone: string;
  hasOpenTickets?: boolean;
}

// --- Mock Data ---

export const MOCK_ASSETS: InfrastructureAsset[] = [
  { 
    id: '1', 
    code: 'TBA-001', 
    name: 'Trạm biến áp T1', 
    description: 'Trạm biến áp tổng khu A, cung cấp điện cho xưởng A1-A5',
    group: 'Điện', 
    status: 'Sự cố', 
    lastMaintenance: '2026-01-15',
    lastUpdate: '2026-03-20',
    designCapacity: 100, 
    unit: 'MVA', 
    location: { lat: 21.195, lng: 105.985 },
    zone: 'KCN Yên Phong',
    hasOpenTickets: true
  },
  { 
    id: '2', 
    code: 'CN-042', 
    name: 'Cống thoát nước D1000', 
    description: 'Tuyến thoát nước chính trục đường số 4',
    group: 'Nước', 
    status: 'Cần bảo trì', 
    lastMaintenance: '2025-11-20',
    lastUpdate: '2026-02-15',
    designCapacity: 5000, 
    unit: 'm³/h', 
    location: { lat: 21.196, lng: 105.987 },
    zone: 'KCN Yên Phong'
  },
  { 
    id: '3', 
    code: 'DEN-125', 
    name: 'Hệ thống đèn chiếu sáng', 
    description: 'Dàn đèn LED 150W khu vực cổng chính',
    group: 'Giao thông', 
    status: 'Tốt', 
    lastMaintenance: '2026-02-10',
    lastUpdate: '2026-03-25',
    designCapacity: 50, 
    unit: 'kW', 
    location: { lat: 21.194, lng: 105.983 },
    zone: 'KCN Yên Phong'
  },
  { 
    id: '4', 
    code: 'PCCC-05', 
    name: 'Trụ nước PCCC số 5', 
    description: 'Trụ nước chữa cháy khu vực xưởng B2',
    group: 'PCCC', 
    status: 'Mất kết nối', 
    lastMaintenance: '2025-12-05',
    lastUpdate: '2026-01-10',
    designCapacity: 200, 
    unit: 'L/s', 
    location: { lat: 21.197, lng: 105.988 },
    zone: 'KCN Yên Phong'
  },
  { 
    id: '5', 
    code: 'VT-022', 
    name: 'Tủ cáp quang trung tâm', 
    description: 'Điểm đấu nối cáp quang cho nhà điều hành',
    group: 'Viễn thông', 
    status: 'Tốt', 
    lastMaintenance: '2026-03-01',
    lastUpdate: '2026-03-28',
    designCapacity: 1000, 
    unit: 'Mbps', 
    location: { lat: 21.193, lng: 105.982 },
    zone: 'KCN Yên Phong'
  },
  { 
    id: '6', 
    code: 'XLNT-01', 
    name: 'Máy bơm bùn', 
    description: 'Máy bơm bùn ly tâm nhà máy xử lý nước thải',
    group: 'Môi trường', 
    status: 'Sự cố', 
    lastMaintenance: '2026-01-20',
    lastUpdate: '2026-03-15',
    designCapacity: 120, 
    unit: 'm³/h', 
    location: { lat: 21.198, lng: 105.989 },
    zone: 'KCN Yên Phong',
    hasOpenTickets: true
  },
  // Add more mock data to test pagination
  ...Array.from({ length: 25 }).map((_, i) => ({
    id: `mock-${i}`,
    code: `ASSET-${100 + i}`,
    name: `Thiết bị phụ trợ ${i + 1}`,
    description: `Mô tả chi tiết cho thiết bị phụ trợ số ${i + 1}`,
    group: ['Điện', 'Nước', 'Giao thông', 'Môi trường', 'Viễn thông', 'PCCC'][i % 6] as AssetGroup,
    status: ['Tốt', 'Cần bảo trì', 'Sự cố'][i % 3] as AssetStatus,
    lastMaintenance: '2026-02-15',
    lastUpdate: '2026-03-20',
    designCapacity: 500,
    unit: 'đơn vị',
    location: { lat: 21.195 + (i * 0.001), lng: 105.985 + (i * 0.001) },
    zone: 'KCN Yên Phong'
  }))
];

interface AssetInventoryProps {
  onViewDetail: (asset: InfrastructureAsset) => void;
  onEdit: (asset: InfrastructureAsset) => void;
}

export const AssetInventory: React.FC<AssetInventoryProps> = ({ onViewDetail, onEdit }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterGroup, setFilterGroup] = useState<string>('Tất cả');
  const [filterStatus, setFilterStatus] = useState<string>('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 20;

  // Data Scope Filtering (ABAC)
  const userZone = Array.isArray(user?.dataScope) ? user.dataScope[0] : 'KCN Yên Phong';
  
  const filteredAssets = useMemo(() => {
    return MOCK_ASSETS.filter(asset => {
      const matchesZone = asset.zone === userZone;
      const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           asset.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesGroup = filterGroup === 'Tất cả' || asset.group === filterGroup;
      const matchesStatus = filterStatus === 'Tất cả' || asset.status === filterStatus;
      
      return matchesZone && matchesSearch && matchesGroup && matchesStatus;
    });
  }, [searchQuery, filterGroup, filterStatus, userZone]);

  const totalPages = Math.ceil(filteredAssets.length / pageSize);
  const paginatedAssets = filteredAssets.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleDelete = (asset: InfrastructureAsset) => {
    if (asset.hasOpenTickets) {
      toast.error("Không thể xóa tài sản đang có sự cố hoặc lịch bảo trì đang xử lý. Vui lòng đóng các tác vụ liên quan trước.");
      return;
    }
    
    // Using toast with action for confirmation instead of window.confirm
    toast("Xác nhận xóa tài sản?", {
      description: `Bạn có chắc chắn muốn xóa tài sản ${asset.code}?`,
      action: {
        label: "Xóa",
        onClick: () => {
          toast.success(`Đã xóa mềm tài sản ${asset.code} (is_deleted = true)`);
          // In real app, this would trigger an API call and refresh
        },
      },
      cancel: {
        label: "Hủy",
        onClick: () => {},
      }
    });
  };

  const handleExport = () => {
    toast.info("Đang chuẩn bị dữ liệu xuất bản kê tài sản (Excel/CSV)...");
    setTimeout(() => {
      toast.success("Đã xuất dữ liệu thành công!");
    }, 1500);
  };

  const getStatusBadge = (status: AssetStatus) => {
    switch (status) {
      case 'Tốt':
        return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 w-fit">
          <CheckCircle2 size={12} /> HOẠT ĐỘNG TỐT
        </span>;
      case 'Cần bảo trì':
        return <span className="px-2.5 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 w-fit">
          <Clock size={12} /> CẦN BẢO TRÌ
        </span>;
      case 'Sự cố':
        return <span className="px-2.5 py-1 bg-red-50 text-red-600 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 w-fit">
          <AlertTriangle size={12} /> SỰ CỐ
        </span>;
      case 'Mất kết nối':
        return <span className="px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 w-fit">
          <Wifi size={12} /> MẤT KẾT NỐI
        </span>;
    }
  };

  const getGroupIcon = (group: AssetGroup) => {
    switch (group) {
      case 'Điện': return <Zap size={14} className="text-amber-500" />;
      case 'Nước': return <Droplets size={14} className="text-blue-500" />;
      case 'Giao thông': return <Navigation size={14} className="text-slate-500" />;
      case 'Môi trường': return <Wind size={14} className="text-emerald-500" />;
      case 'Viễn thông': return <Wifi size={14} className="text-indigo-500" />;
      case 'PCCC': return <Flame size={14} className="text-red-500" />;
    }
  };

  return (
    <div className="p-8 space-y-6 bg-slate-50 min-h-full">
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Tìm mã tài sản, tên hạng mục..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all outline-none"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative">
              <select 
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
              >
                <option>Tất cả nhóm</option>
                <option>Điện</option>
                <option>Nước</option>
                <option>Giao thông</option>
                <option>Môi trường</option>
                <option>Viễn thông</option>
                <option>PCCC</option>
              </select>
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>

            <div className="relative">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
              >
                <option>Tất cả trạng thái</option>
                <option>Tốt</option>
                <option>Cần bảo trì</option>
                <option>Sự cố</option>
                <option>Mất kết nối</option>
              </select>
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={16} /> XUẤT DỮ LIỆU
          </button>
          <button 
            onClick={() => onEdit({} as InfrastructureAsset)} // Empty asset triggers "Add" mode
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            <Plus size={16} /> THÊM TÀI SẢN
          </button>
        </div>
      </div>

      {/* Data Grid */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã tài sản</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên hạng mục</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhóm hạ tầng</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Bảo trì gần nhất</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cập nhật</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginatedAssets.map((asset) => (
                <tr key={asset.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-4">
                    <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                      {asset.code}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <button 
                        onClick={() => onViewDetail(asset)}
                        className="text-sm font-bold text-slate-900 hover:text-blue-600 text-left transition-colors"
                      >
                        {asset.name}
                      </button>
                      <span className="text-[11px] text-slate-400 line-clamp-1">{asset.description}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
                        {getGroupIcon(asset.group)}
                      </div>
                      <span className="text-xs font-bold text-slate-600">{asset.group}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(asset.status)}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                      <Clock size={14} className="text-slate-400" />
                      {asset.lastMaintenance}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs font-bold text-slate-400">
                    {asset.lastUpdate}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onViewDetail(asset)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        title="Xem chi tiết"
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        onClick={() => onEdit(asset)}
                        className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                        title="Chỉnh sửa"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(asset)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        title="Xóa"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedAssets.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                        <FileText size={32} />
                      </div>
                      <p className="text-sm font-bold text-slate-400">Không tìm thấy tài sản nào phù hợp</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs font-bold text-slate-500">
            Hiển thị <span className="text-slate-900">{Math.min(filteredAssets.length, (currentPage - 1) * pageSize + 1)}</span> - <span className="text-slate-900">{Math.min(filteredAssets.length, currentPage * pageSize)}</span> trong tổng số <span className="text-slate-900">{filteredAssets.length}</span> tài sản
          </p>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-slate-900 disabled:opacity-50 transition-all"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button 
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-xs font-black transition-all ${
                    currentPage === i + 1 
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                      : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-slate-900 disabled:opacity-50 transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
