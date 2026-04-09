import React, { useState, useMemo, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Eye, 
  Edit2, 
  Trash2, 
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Building2,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Globe,
  Briefcase,
  User as UserIcon,
  Hash,
  MapPin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Enterprise, IndustrialZone } from '../types';
import { MOCK_ENTERPRISES, MOCK_ZONES } from '../data/mockData';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';
import { EnterpriseForm } from './EnterpriseForm';

interface EnterpriseListProps {
  onViewDetail: (enterprise: Enterprise) => void;
}

export const EnterpriseList: React.FC<EnterpriseListProps> = ({ onViewDetail }) => {
  const { user, hasPermission } = useAuth();
  const [enterprises, setEnterprises] = useState<Enterprise[]>(MOCK_ENTERPRISES);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedZone, setSelectedZone] = useState<string>('all');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEnterprise, setEditingEnterprise] = useState<Enterprise | undefined>(undefined);
  
  // Advanced filters
  const [filters, setFilters] = useState({
    capitalType: 'all',
    nationality: 'all',
    status: 'all'
  });
  const [deleteConfirmation, setDeleteConfirmation] = useState<Enterprise | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // RBAC check for Add New button
  const canAddEnterprise = hasPermission('enterprises', 'create');

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Filtering logic
  const filteredEnterprises = useMemo(() => {
    return enterprises.filter(e => {
      const matchesSearch = e.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
                           e.taxCode.includes(debouncedSearch) ||
                           e.legalRepresentative.toLowerCase().includes(debouncedSearch.toLowerCase());
      
      const matchesZone = selectedZone === 'all' || e.industrialZoneId === selectedZone;
      
      const matchesCapital = filters.capitalType === 'all' || e.capitalType === filters.capitalType;
      const matchesNationality = filters.nationality === 'all' || e.nationality === filters.nationality;
      const matchesStatus = filters.status === 'all' || e.status === filters.status;

      return matchesSearch && matchesZone && matchesCapital && matchesNationality && matchesStatus;
    });
  }, [enterprises, debouncedSearch, selectedZone, filters]);

  // Pagination logic
  const totalItems = filteredEnterprises.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEnterprises = filteredEnterprises.slice(startIndex, startIndex + itemsPerPage);

  const handleExportExcel = () => {
    try {
      toast.loading('Đang chuẩn bị dữ liệu xuất Excel...', { id: 'export-excel' });
      
      const exportData = filteredEnterprises.map(e => ({
        'Tên Doanh nghiệp': e.name,
        'Người đại diện pháp luật': e.legalRepresentative,
        'Mã số thuế': e.taxCode,
        'Khu công nghiệp': e.industrialZoneName,
        'Ngành nghề': e.industry,
        'Loại hình vốn': e.capitalType,
        'Quốc tịch': e.nationality,
        'Trạng thái': e.status === 'active' ? 'Đang hoạt động' : 
                     e.status === 'implementing' ? 'Đang xây dựng' : 
                     e.status === 'suspended' ? 'Tạm ngưng' : 'Đã khóa',
        'Diện tích đất (ha)': e.landArea,
        'Vốn đăng ký (VND)': e.registeredCapitalVND,
        'Vốn đăng ký (USD)': e.registeredCapitalUSD,
        'Ngày cập nhật': new Date(e.updatedAt).toLocaleDateString('vi-VN')
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Danh sách Doanh nghiệp');
      
      XLSX.writeFile(wb, `Danh_sach_Doanh_nghiep_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      toast.success('Xuất dữ liệu thành công!', { id: 'export-excel' });
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Có lỗi xảy ra khi xuất Excel', { id: 'export-excel' });
    }
  };

  const handleDelete = (enterprise: Enterprise) => {
    if (enterprise.activeProjectsCount > 0 || enterprise.activeLeaseContractsCount > 0) {
      toast.error(`Không thể xóa doanh nghiệp "${enterprise.name}" vì đang có ${enterprise.activeProjectsCount} dự án và ${enterprise.activeLeaseContractsCount} hợp đồng thuê đất đang hoạt động.`);
      return;
    }

    setDeleteConfirmation(enterprise);
  };

  const confirmDelete = (enterprise: Enterprise) => {
    setEnterprises(prev => prev.filter(e => e.id !== enterprise.id));
    setDeleteConfirmation(null);
    toast.success(`Đã xóa doanh nghiệp ${enterprise.name} thành công`);
  };

  const handleSaveEnterprise = (enterprise: Enterprise) => {
    if (editingEnterprise) {
      setEnterprises(prev => prev.map(e => e.id === enterprise.id ? enterprise : e));
    } else {
      setEnterprises(prev => [enterprise, ...prev]);
    }
    setIsFormOpen(false);
    setEditingEnterprise(undefined);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return { label: 'Đang hoạt động', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' };
      case 'implementing':
        return { label: 'Đang xây dựng', color: 'bg-amber-50 text-amber-600 border-amber-100' };
      case 'suspended':
        return { label: 'Tạm ngưng', color: 'bg-red-50 text-red-600 border-red-100' };
      case 'locked':
        return { label: 'Đã khóa', color: 'bg-slate-50 text-slate-600 border-slate-100' };
      default:
        return { label: status, color: 'bg-slate-50 text-slate-600 border-slate-100' };
    }
  };

  const nationalities = Array.from(new Set(MOCK_ENTERPRISES.map(e => e.nationality)));

  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-[28px] font-black text-slate-900 tracking-tight not-italic font-verdana">Doanh nghiệp & Dự án</h1>
          <p className="text-slate-500 font-medium">Quản lý danh sách tổng hợp và tình hình thu hút đầu tư tại các KCN</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-6 py-2.5 border-2 border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all"
          >
            <Download size={18} />
            Xuất Excel
          </button>
          {canAddEnterprise && (
            <button 
              onClick={() => {
                setEditingEnterprise(undefined);
                setIsFormOpen(true);
              }}
              className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
            >
              <Plus size={18} />
              Thêm mới
            </button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Tìm kiếm theo tên, MST..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
          />
        </div>

        <div className="flex items-center gap-3">
          <select 
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="all">Tất cả KCN</option>
            {MOCK_ZONES.map(zone => (
              <option key={zone.id} value={zone.id}>{zone.ten_kcn}</option>
            ))}
          </select>

          <button 
            onClick={() => setIsFilterDrawerOpen(true)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              isFilterDrawerOpen ? 'bg-blue-50 text-blue-600 border-2 border-blue-200' : 'bg-slate-50 text-slate-600 border-2 border-slate-100 hover:bg-slate-100'
            }`}
          >
            <Filter size={18} />
            Lọc thêm
          </button>
        </div>
      </div>

      {/* Table Section */}
      {paginatedEnterprises.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên Doanh nghiệp</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã số thuế</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khu công nghiệp</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngành nghề</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedEnterprises.map((enterprise) => {
                  const badge = getStatusBadge(enterprise.status);
                  return (
                    <tr key={enterprise.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{enterprise.name}</span>
                          <span className="text-xs text-slate-400 font-medium italic">ĐDPL: {enterprise.legalRepresentative}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                          {enterprise.taxCode}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                          <Building2 size={14} className="text-slate-400" />
                          {enterprise.industrialZoneName}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-slate-600 font-medium">{enterprise.industry}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.color}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => onViewDetail(enterprise)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                            title="Xem chi tiết"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => {
                              setEditingEnterprise(enterprise);
                              setIsFormOpen(true);
                            }}
                            className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" 
                            title="Chỉnh sửa"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(enterprise)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                            title="Xóa mềm"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Footer / Pagination */}
          <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Hiển thị {startIndex + 1} đến {Math.min(startIndex + itemsPerPage, totalItems)} trong số {totalItems} kết quả
            </p>
            <div className="flex items-center gap-2">
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => prev - 1)}
                className="p-2 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                      currentPage === page ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button 
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="p-2 text-slate-400 hover:text-blue-600 disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-20">
          <div className="flex flex-col items-center justify-center text-slate-400 space-y-4">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center">
              <Building2 size={48} className="text-slate-200" />
            </div>
            <div className="text-center">
              <p className="text-xl font-black text-slate-900 uppercase tracking-tight">Không tìm thấy doanh nghiệp phù hợp</p>
              <p className="text-sm font-medium mt-1">Vui lòng thử lại với từ khóa hoặc bộ lọc khác.</p>
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setFilters({ capitalType: 'all', nationality: 'all', status: 'all' });
                  setSelectedZone('all');
                }}
                className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Drawer */}
      <AnimatePresence>
        {isFilterDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-2xl z-[101] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2">
                  <Filter size={20} className="text-blue-600" />
                  <h3 className="font-black text-slate-900 uppercase tracking-tight">Bộ lọc nâng cao</h3>
                </div>
                <button onClick={() => setIsFilterDrawerOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-8">
                {/* Capital Type */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loại hình vốn</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['all', 'FDI', 'DDI'].map(type => (
                      <button
                        key={type}
                        onClick={() => setFilters({...filters, capitalType: type})}
                        className={`py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                          filters.capitalType === type ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
                        }`}
                      >
                        {type === 'all' ? 'Tất cả' : type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Nationality */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quốc tịch nhà đầu tư</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select 
                      value={filters.nationality}
                      onChange={(e) => setFilters({...filters, nationality: e.target.value})}
                      className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">Tất cả quốc gia</option>
                      {nationalities.map(n => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Status */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái hoạt động</label>
                  <div className="space-y-2">
                    {[
                      { id: 'all', label: 'Tất cả trạng thái' },
                      { id: 'active', label: 'Đang hoạt động' },
                      { id: 'implementing', label: 'Đang xây dựng' },
                      { id: 'suspended', label: 'Tạm ngưng' },
                      { id: 'locked', label: 'Đã khóa' }
                    ].map(s => (
                      <button
                        key={s.id}
                        onClick={() => setFilters({...filters, status: s.id})}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold border-2 transition-all ${
                          filters.status === s.id ? 'bg-blue-50 text-blue-600 border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
                        }`}
                      >
                        {s.label}
                        {filters.status === s.id && <CheckCircle2 size={18} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 grid grid-cols-2 gap-3">
                <button 
                  onClick={() => {
                    setFilters({ capitalType: 'all', nationality: 'all', status: 'all' });
                    setSelectedZone('all');
                  }}
                  className="py-3 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-all"
                >
                  Đặt lại
                </button>
                <button 
                  onClick={() => setIsFilterDrawerOpen(false)}
                  className="py-3 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
                >
                  Áp dụng
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Enterprise Form Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <EnterpriseForm 
            enterprise={editingEnterprise}
            onClose={() => {
              setIsFormOpen(false);
              setEditingEnterprise(undefined);
            }}
            onSave={handleSaveEnterprise}
          />
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmation && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                    <Trash2 size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Xác nhận xóa doanh nghiệp</h3>
                    <p className="text-sm text-slate-500">Hành động này không thể hoàn tác.</p>
                  </div>
                </div>
                <p className="text-slate-600 mb-8">
                  Bạn có chắc chắn muốn xóa doanh nghiệp <span className="font-bold text-slate-900">{deleteConfirmation.name}</span>? 
                  Mọi dữ liệu liên quan sẽ bị gỡ bỏ khỏi hệ thống.
                </p>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setDeleteConfirmation(null)}
                    className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    onClick={() => confirmDelete(deleteConfirmation)}
                    className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                  >
                    Xác nhận xóa
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
