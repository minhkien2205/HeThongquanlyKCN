import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Filter, 
  Eye, 
  Edit2, 
  Trash2, 
  Building2, 
  ChevronLeft, 
  ChevronRight,
  MapPin,
  TrendingUp,
  Activity,
  CheckCircle2,
  Clock,
  DollarSign,
  BarChart3,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { InvestmentProject, ProjectStatus } from '../types';
import { MOCK_PROJECTS, MOCK_ZONES } from '../data/mockData';
import { toast } from 'sonner';
import { ProjectForm } from './ProjectForm';

const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bg: string; border: string }> = {
  contact: { 
    label: 'Tiếp xúc', 
    color: 'text-slate-600', 
    bg: 'bg-slate-100', 
    border: 'border-slate-200' 
  },
  survey: { 
    label: 'Khảo sát', 
    color: 'text-cyan-600', 
    bg: 'bg-cyan-50', 
    border: 'border-cyan-100' 
  },
  proposal: { 
    label: 'Đề xuất thuê đất', 
    color: 'text-amber-600', 
    bg: 'bg-amber-50', 
    border: 'border-amber-100' 
  },
  irc_granted: { 
    label: 'Cấp IRC', 
    color: 'text-blue-600', 
    bg: 'bg-blue-50', 
    border: 'border-blue-100' 
  },
  construction: { 
    label: 'Cấp phép xây dựng', 
    color: 'text-orange-600', 
    bg: 'bg-orange-50', 
    border: 'border-orange-100' 
  },
  operation: { 
    label: 'Hoạt động thương mại', 
    color: 'text-emerald-600', 
    bg: 'bg-emerald-50', 
    border: 'border-emerald-100' 
  },
  suspended: {
    label: 'Tạm ngưng',
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-100'
  },
  terminated: {
    label: 'Chấm dứt',
    color: 'text-slate-600',
    bg: 'bg-slate-50',
    border: 'border-slate-200'
  }
};

interface ProjectListProps {
  onViewDetail?: (project: InvestmentProject) => void;
  onEdit?: (project: InvestmentProject) => void;
}

export const ProjectList: React.FC<ProjectListProps> = ({ onViewDetail, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedZone, setSelectedZone] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<ProjectStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const itemsPerPage = 10;

  // Debounce search
  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Summary Stats
  const stats = useMemo(() => {
    const total = MOCK_PROJECTS.length;
    const prospecting = MOCK_PROJECTS.filter(p => p.status === 'contact' || p.status === 'survey' || p.status === 'proposal').length;
    const implementing = MOCK_PROJECTS.filter(p => p.status === 'irc_granted' || p.status === 'construction').length;
    const operational = MOCK_PROJECTS.filter(p => p.status === 'operation').length;

    return [
      { label: 'Tổng số Dự án', value: total, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
      { label: 'Xúc tiến & Khảo sát', value: prospecting, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
      { label: 'IRC & Xây dựng', value: implementing, icon: Activity, color: 'text-orange-600', bg: 'bg-orange-50' },
      { label: 'Hoạt động thương mại', value: operational, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    ];
  }, []);

  // Filtering Logic
  const filteredProjects = useMemo(() => {
    return MOCK_PROJECTS.filter(project => {
      const matchesSearch = 
        project.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        project.code.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        project.investorName.toLowerCase().includes(debouncedSearch.toLowerCase());
      
      const matchesZone = selectedZone === 'all' || project.industrialZoneId === selectedZone;
      const matchesStatus = selectedStatus === 'all' || project.status === selectedStatus;

      return matchesSearch && matchesZone && matchesStatus;
    });
  }, [debouncedSearch, selectedZone, selectedStatus]);

  // Pagination
  const totalItems = filteredProjects.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProjects = filteredProjects.slice(startIndex, startIndex + itemsPerPage);

  const handleDelete = (project: InvestmentProject) => {
    const restrictedStatuses: ProjectStatus[] = ['irc_granted', 'construction', 'operation'];
    if (restrictedStatuses.includes(project.status)) {
      toast.error(`Không thể xóa dự án "${project.name}" vì đã bước vào giai đoạn pháp lý chính thức (IRC trở đi).`);
      return;
    }

    if (window.confirm(`Bạn có chắc chắn muốn xóa dự án "${project.name}"? Thao tác này sẽ được ghi lại trong nhật ký hệ thống.`)) {
      console.log(`[Audit Log] Xóa dự án: ID=${project.id}, Name=${project.name}, User=CurrentAdmin, Time=${new Date().toISOString()}`);
      toast.success('Đã xóa mềm dự án thành công.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Danh sách tổng hợp Dự án đầu tư</h2>
          <p className="text-sm text-slate-500 font-medium">Quản lý vòng đời và sức khỏe dòng vốn các dự án trong KCN</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-95"
        >
          <Plus size={20} />
          Thêm Dự án mới
        </button>
      </div>

      {showAddForm && (
        <ProjectForm 
          mode="create"
          onSave={(newProject) => {
            MOCK_PROJECTS.unshift(newProject);
            setShowAddForm(false);
            toast.success('Đã khởi tạo dự án mới thành công.');
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4"
          >
            <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Tìm kiếm theo tên dự án, mã IRC, chủ đầu tư..."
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

          <select 
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="all">Tất cả Trạng thái</option>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <option key={key} value={key}>{config.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Data Table */}
      {paginatedProjects.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên Dự án</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chủ đầu tư</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Quy mô & Vốn</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vị trí</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái (Pipeline)</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedProjects.map((project) => {
                  const status = STATUS_CONFIG[project.status];
                  return (
                    <tr key={project.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{project.name}</span>
                          <span className="text-xs text-slate-400 font-mono font-bold uppercase">{project.code}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-sm font-bold text-slate-700 hover:text-blue-600 hover:underline text-left">
                          {project.investorName}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1 text-sm font-bold text-slate-900">
                            <DollarSign size={14} className="text-emerald-500" />
                            {(project.totalInvestmentVND || 0).toLocaleString()} tỷ VNĐ / {(project.totalInvestmentUSD || 0).toLocaleString()}M USD
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                            <TrendingUp size={12} />
                            Diện tích: {project.landAreaHa} ha
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1 text-sm font-bold text-slate-700">
                            <Building2 size={14} className="text-slate-400" />
                            {project.industrialZoneName}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                            <MapPin size={12} />
                            Lô đất: {project.landPlotCode}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${status.bg} ${status.color} ${status.border}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => onViewDetail?.(project)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                            title="Xem chi tiết"
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            onClick={() => onEdit?.(project)}
                            className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all" 
                            title="Điều chỉnh dự án"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(project)}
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

          {/* Pagination */}
          <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Hiển thị {startIndex + 1} đến {Math.min(startIndex + itemsPerPage, totalItems)} trong số {totalItems} dự án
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
              <Activity size={48} className="text-slate-200" />
            </div>
            <div className="text-center">
              <p className="text-xl font-black text-slate-900 uppercase tracking-tight">Không tìm thấy dự án phù hợp</p>
              <p className="text-sm font-medium mt-1">Vui lòng thử lại với từ khóa hoặc bộ lọc khác.</p>
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedZone('all');
                  setSelectedStatus('all');
                }}
                className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
