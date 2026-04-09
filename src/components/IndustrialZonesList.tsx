import React, { useState, useMemo } from 'react';
import { IndustrialZone, UserRole } from '../types';
import { 
  Factory, 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  MapPin, 
  Edit2, 
  Trash2, 
  Mail, 
  Phone, 
  ChevronLeft, 
  ChevronRight,
  Building2,
  FileText,
  AlertCircle,
  MoreVertical,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useDebounce } from '../hooks/useDebounce';

interface IndustrialZonesListProps {
  zones: IndustrialZone[];
  role: UserRole;
  onViewOnMap: (zone: IndustrialZone) => void;
  onViewDetail: (zone: IndustrialZone) => void;
  onEdit: (zone: IndustrialZone) => void;
  onDelete: (zone: IndustrialZone) => void;
  onAdd: () => void;
  showDraftsOnly?: boolean;
}

export const IndustrialZonesList: React.FC<IndustrialZonesListProps> = ({ 
  zones, 
  role, 
  onViewOnMap, 
  onViewDetail, 
  onEdit, 
  onDelete, 
  onAdd,
  showDraftsOnly = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);
  const [filterProvince, setFilterProvince] = useState<string>('all');
  const [filterDistrict, setFilterDistrict] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Stats
  const stats = useMemo(() => {
    return {
      total: zones.length,
      active: zones.filter(z => z.trang_thai === 'active').length,
      implementing: zones.filter(z => z.trang_thai === 'implementing').length,
      suspended: zones.filter(z => z.trang_thai === 'suspended' || z.trang_thai === 'locked').length,
    };
  }, [zones]);

  // Provinces for filter
  const provinces = useMemo(() => {
    const fromData = Array.from(new Set(zones.map(z => z.tinh_thanh).filter(Boolean)));
    const commonProvinces = [
      'Hà Nội', 'TP. Hồ Chí Minh', 'Hải Phòng', 'Đà Nẵng', 'Cần Thơ', 
      'Quảng Ninh', 'Bắc Ninh', 'Bình Dương', 'Đồng Nai', 'Long An',
      'Bắc Giang', 'Hải Dương', 'Hưng Yên', 'Thái Nguyên', 'Vĩnh Phúc'
    ];
    const combined = Array.from(new Set([...fromData, ...commonProvinces])) as string[];
    return combined.sort((a, b) => a.localeCompare(b, 'vi'));
  }, [zones]);

  // Districts for filter
  const districts = useMemo(() => {
    const filteredByProvince = filterProvince === 'all' 
      ? zones 
      : zones.filter(z => z.tinh_thanh === filterProvince);
    const unique = Array.from(new Set(filteredByProvince.map(z => z.huyen_thi_xa).filter(Boolean)));
    return unique.sort();
  }, [zones, filterProvince]);

  // Filtering
  const filteredZones = useMemo(() => {
    return zones.filter(z => {
      if (showDraftsOnly) {
        if (z.trang_thai !== 'draft') return false;
      } else {
        if (z.trang_thai === 'draft') return false;
      }

      const matchesSearch = z.ten_kcn.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                           z.ma_kcn.toLowerCase().includes(debouncedSearch.toLowerCase());
      const matchesProvince = filterProvince === 'all' || z.tinh_thanh === filterProvince;
      const matchesDistrict = filterDistrict === 'all' || z.huyen_thi_xa === filterDistrict;
      const matchesStatus = filterStatus === 'all' || z.trang_thai === filterStatus;
      return matchesSearch && matchesProvince && matchesDistrict && matchesStatus;
    });
  }, [zones, debouncedSearch, filterProvince, filterDistrict, filterStatus]);

  // Pagination
  const totalPages = Math.ceil(filteredZones.length / itemsPerPage);
  const paginatedZones = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredZones.slice(start, start + itemsPerPage);
  }, [filteredZones, currentPage]);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'active': return { label: 'Đang hoạt động', color: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50' };
      case 'implementing': return { label: 'Đang triển khai / GPMB', color: 'bg-blue-500', text: 'text-blue-700', bg: 'bg-blue-50' };
      case 'suspended': return { label: 'Tạm ngưng', color: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' };
      case 'locked': return { label: 'Bị khóa', color: 'bg-red-500', text: 'text-red-700', bg: 'bg-red-50' };
      case 'draft': return { label: 'Bản nháp', color: 'bg-slate-400', text: 'text-slate-600', bg: 'bg-slate-100' };
      default: return { label: 'Khác', color: 'bg-slate-500', text: 'text-slate-700', bg: 'bg-slate-50' };
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-black text-slate-900 tracking-tighter not-italic font-verdana">
            {showDraftsOnly ? 'DANH SÁCH BẢN NHÁP' : 'QUẢN LÝ KHU CÔNG NGHIỆP'}
          </h1>
          <p className="text-slate-500 text-sm font-medium mt-1 uppercase tracking-widest">
            {showDraftsOnly 
              ? 'Các hồ sơ KCN đang trong quá trình nhập liệu, chưa xuất bản' 
              : 'Hệ thống quản lý thông tin tổng thể các KCN/CCN trên địa bàn'}
          </p>
        </div>
        {role === 'can_bo' || role === 'admin' ? (
          <button 
            onClick={onAdd}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
          >
            <Plus size={18} />
            Thêm KCN mới
          </button>
        ) : null}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Tổng số KCN', value: stats.total, icon: Factory, color: 'blue' },
          { label: 'Đang hoạt động', value: stats.active, icon: Building2, color: 'emerald' },
          { label: 'Đang triển khai', value: stats.implementing, icon: FileText, color: 'indigo' },
          { label: 'Tạm ngưng / Khóa', value: stats.suspended, icon: Lock, color: 'amber' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-${stat.color}-50 text-${stat.color}-600`}>
                <stat.icon size={24} />
              </div>
              <span className="text-3xl font-black text-slate-900 tracking-tighter">{stat.value}</span>
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Tìm kiếm theo tên hoặc mã KCN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 transition-all"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <MapPin size={16} className="text-slate-400" />
            <select 
              value={filterProvince}
              onChange={(e) => {
                setFilterProvince(e.target.value);
                setFilterDistrict('all'); // Reset district when province changes
              }}
              className="bg-transparent border-none text-sm font-bold text-slate-700 focus:ring-0 cursor-pointer"
            >
              <option value="all">Tất cả tỉnh thành</option>
              {provinces.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <Filter size={16} className="text-slate-400" />
            <select 
              value={filterDistrict}
              onChange={(e) => setFilterDistrict(e.target.value)}
              className="bg-transparent border-none text-sm font-bold text-slate-700 focus:ring-0 cursor-pointer"
            >
              <option value="all">Tất cả địa bàn</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <Building2 size={16} className="text-slate-400" />
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-transparent border-none text-sm font-bold text-slate-700 focus:ring-0 cursor-pointer"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="implementing">Đang triển khai</option>
              <option value="suspended">Tạm ngưng</option>
              <option value="locked">Bị khóa</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khu công nghiệp</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chủ đầu tư</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Quy mô & Lấp đầy</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Liên hệ</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <AnimatePresence mode="popLayout">
                {paginatedZones.length > 0 ? (
                  paginatedZones.map((zone) => {
                    const statusInfo = getStatusInfo(zone.trang_thai);
                    const occupancy = (zone.tong_dien_tich_ha > 0 ? ((1 - zone.dien_tich_trong_ha / zone.tong_dien_tich_ha) * 100) : 0).toFixed(1);
                    
                    return (
                      <motion.tr 
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        key={zone.id} 
                        className="hover:bg-slate-50/50 transition-colors group"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex-shrink-0">
                              <img 
                                src={zone.logo_url || `https://picsum.photos/seed/${zone.id}/100/100`} 
                                alt={zone.ten_kcn}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div>
                              <div className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">{zone.ten_kcn}</div>
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{zone.ma_kcn}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="max-w-[200px]">
                            <div className="text-sm font-bold text-slate-700 truncate">{zone.chu_dau_tu || 'Đang cập nhật'}</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">{zone.management_unit || 'Đơn vị quản lý trực tiếp'}</div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-2 min-w-[140px]">
                            <div className="flex justify-between items-end">
                              <span className="text-xs font-bold text-slate-900">{zone.tong_dien_tich_ha} ha</span>
                              <span className="text-[10px] font-black text-slate-400 uppercase">{occupancy}%</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${occupancy}%` }}
                                className={`h-full rounded-full ${Number(occupancy) > 80 ? 'bg-emerald-500' : Number(occupancy) > 50 ? 'bg-blue-500' : 'bg-amber-500'}`}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs text-slate-600">
                              <Mail size={12} className="text-slate-400" />
                              <span className="truncate max-w-[150px]">{zone.email || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-600">
                              <Phone size={12} className="text-slate-400" />
                              <span>{zone.phone || 'N/A'}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${statusInfo.bg} ${statusInfo.text}`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${statusInfo.color} animate-pulse`} />
                            <span className="text-[10px] font-black uppercase tracking-wider">{statusInfo.label}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => onViewDetail(zone)}
                              className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                              title="Xem chi tiết"
                            >
                              <Eye size={18} />
                            </button>
                            <button 
                              onClick={() => onViewOnMap(zone)}
                              className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all" 
                              title="Định vị bản đồ"
                            >
                              <MapPin size={18} />
                            </button>
                            {(role === 'can_bo' || role === 'admin') && !zone.is_example && (
                              <>
                                <button 
                                  onClick={() => onEdit(zone)}
                                  className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" 
                                  title="Chỉnh sửa"
                                >
                                  <Edit2 size={18} />
                                </button>
                                <button 
                                  onClick={() => onDelete(zone)}
                                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                                  title="Xóa/Khóa"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-20">
                      <div className="flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4">
                          <Search size={40} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Không có dữ liệu phù hợp</h3>
                        <p className="text-slate-500 text-sm max-w-xs mt-1">Vui lòng thử lại với từ khóa khác hoặc điều chỉnh bộ lọc của bạn.</p>
                        <button 
                          onClick={() => { setSearchTerm(''); setFilterDistrict('all'); setFilterStatus('all'); }}
                          className="mt-6 text-sm font-bold text-blue-600 hover:underline"
                        >
                          Xóa tất cả bộ lọc
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredZones.length > 0 && (
          <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-200 flex items-center justify-between">
            <div className="text-xs font-bold text-slate-500">
              Hiển thị <span className="text-slate-900">{Math.min(filteredZones.length, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(filteredZones.length, currentPage * itemsPerPage)}</span> trên tổng số <span className="text-slate-900">{filteredZones.length}</span> KCN
            </div>
            <div className="flex items-center gap-2">
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                      currentPage === page 
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => p + 1)}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
