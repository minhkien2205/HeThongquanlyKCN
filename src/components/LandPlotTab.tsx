import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  Plus, 
  Scissors, 
  Combine, 
  MapPin, 
  Edit2, 
  Trash2, 
  Info,
  AlertTriangle,
  CheckCircle2,
  X,
  History,
  Building2,
  FileText,
  Calendar,
  Maximize2,
  Clock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LandPlot, LandPlotStatus, UserRole, IndustrialZone } from '../types';
import { LandPlotEditModal } from './LandPlotEditModal';
import { toast } from 'sonner';

interface LandPlotTabProps {
  zoneId: string;
  zone: IndustrialZone;
  plots: LandPlot[];
  role: UserRole;
  onUpdatePlots: (newPlots: LandPlot[]) => void;
  onUpdateZone: (updatedZone: IndustrialZone) => void;
  onViewOnMap: (plot: LandPlot) => void;
}

export const LandPlotTab: React.FC<LandPlotTabProps> = ({ 
  zoneId, 
  zone,
  plots, 
  role, 
  onUpdatePlots,
  onUpdateZone,
  onViewOnMap
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatuses, setFilterStatuses] = useState<LandPlotStatus[]>([]);
  const [selectedPlots, setSelectedPlots] = useState<string[]>([]);
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSplitModalOpen, setIsSplitModalOpen] = useState(false);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [activePlot, setActivePlot] = useState<LandPlot | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<LandPlot | null>(null);
  const [expandedPlotId, setExpandedPlotId] = useState<string | null>(null);

  // Filtering logic
  const filteredPlots = useMemo(() => {
    return plots.filter(p => {
      const matchesSearch = p.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           (p.name && p.name.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = filterStatuses.length === 0 || filterStatuses.includes(p.status);
      const isNotArchived = p.status !== 'archived_split' && p.status !== 'archived_merged';
      return matchesSearch && matchesStatus && isNotArchived;
    });
  }, [plots, searchTerm, filterStatuses]);

  const stats = useMemo(() => {
    return {
      total: filteredPlots.length,
      totalArea: (filteredPlots.reduce((sum, p) => sum + (p.area_ha || 0), 0)).toFixed(2)
    };
  }, [filteredPlots]);

  const getStatusBadge = (status: LandPlotStatus) => {
    switch (status) {
      case 'planning': return { label: 'Lập quy hoạch', color: 'bg-slate-100 text-slate-600 border-slate-200' };
      case 'clearance': return { label: 'Đang GPMB', color: 'bg-orange-100 text-orange-700 border-orange-200' };
      case 'ready': return { label: 'Sẵn sàng cho thuê', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' };
      case 'negotiating': return { label: 'Đang đàm phán', color: 'bg-amber-100 text-amber-700 border-amber-200' };
      case 'leased': return { label: 'Đã cho thuê / Bàn giao', color: 'bg-blue-100 text-blue-700 border-blue-200' };
      default: return { label: status, color: 'bg-slate-100 text-slate-600 border-slate-200' };
    }
  };

  const toggleStatusFilter = (status: LandPlotStatus) => {
    setFilterStatuses(prev => 
      prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
    );
  };

  const handleSelectPlot = (id: string) => {
    setSelectedPlots(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const handleDeletePlot = (plot: LandPlot) => {
    if (plot.status === 'leased' || plot.status === 'negotiating') {
      toast.error('Không thể xóa lô đất đang có doanh nghiệp thuê hoặc đang đàm phán.');
      return;
    }
    setDeleteConfirmation(plot);
  };

  const confirmDeletePlot = (plot: LandPlot) => {
    const newPlots = plots.filter(p => p.id !== plot.id);
    onUpdatePlots(newPlots);
    setDeleteConfirmation(null);
    toast.success(`Đã xóa lô đất ${plot.code} thành công`);
    // Log audit would go here
    console.log(`Audit Log: User deleted land plot ${plot.code}`);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Tìm theo Mã lô / Tên lô..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-100 transition-all">
              <Filter size={16} />
              Bộ lọc trạng thái
              {filterStatuses.length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-blue-600 text-white text-[10px] rounded-full">
                  {filterStatuses.length}
                </span>
              )}
            </button>
            <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-4 hidden group-hover:block z-50">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Chọn trạng thái</h4>
              <div className="space-y-2">
                {(['planning', 'clearance', 'ready', 'negotiating', 'leased'] as LandPlotStatus[]).map(status => (
                  <label key={status} className="flex items-center gap-2 cursor-pointer group/item">
                    <input 
                      type="checkbox"
                      checked={filterStatuses.includes(status)}
                      onChange={() => toggleStatusFilter(status)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-slate-600 group-hover/item:text-slate-900">{getStatusBadge(status).label}</span>
                  </label>
                ))}
              </div>
              {filterStatuses.length > 0 && (
                <button 
                  onClick={() => setFilterStatuses([])}
                  className="mt-4 w-full py-1.5 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  Xóa tất cả bộ lọc
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {selectedPlots.length === 1 && (
            <button 
              onClick={() => {
                const plot = plots.find(p => p.id === selectedPlots[0]);
                if (plot?.status === 'ready') {
                  setActivePlot(plot);
                  setIsSplitModalOpen(true);
                } else {
                  toast.error('Chỉ có thể tách thửa đối với lô đất ở trạng thái "Sẵn sàng cho thuê".');
                }
              }}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
            >
              <Scissors size={16} className="text-orange-500" />
              Tách thửa
            </button>
          )}
          {selectedPlots.length > 1 && (
            <button 
              onClick={() => setIsMergeModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all shadow-sm"
            >
              <Combine size={16} className="text-blue-500" />
              Gộp thửa ({selectedPlots.length})
            </button>
          )}
          {(role === 'admin' || role === 'can_bo') && (
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
            >
              <Plus size={16} />
              Thêm Lô đất mới
            </button>
          )}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="flex items-center gap-6 text-sm">
        <div className="flex items-center gap-2 text-slate-500">
          <span className="font-medium">Tổng số lô:</span>
          <span className="font-black text-slate-900">{stats.total}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-500">
          <span className="font-medium">Tổng diện tích:</span>
          <span className="font-black text-slate-900">{stats.totalArea} ha</span>
        </div>
        {selectedPlots.length > 0 && (
          <div className="flex items-center gap-2 text-blue-600 font-bold">
            <span>Đã chọn: {selectedPlots.length} lô</span>
            <button 
              onClick={() => setSelectedPlots([])}
              className="text-[10px] uppercase tracking-widest hover:underline"
            >
              Hủy chọn
            </button>
          </div>
        )}
      </div>

      {/* Data Grid */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 w-10">
                  <input 
                    type="checkbox" 
                    checked={selectedPlots.length === filteredPlots.length && filteredPlots.length > 0}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedPlots(filteredPlots.map(p => p.id));
                      else setSelectedPlots([]);
                    }}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã Lô đất</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên / Ký hiệu</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Diện tích (ha)</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Đơn giá (tỷ/ha)</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhà đầu tư</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPlots.map((plot) => {
                const badge = getStatusBadge(plot.status);
                return (
                  <React.Fragment key={plot.id}>
                    <tr 
                      className={`hover:bg-slate-50 transition-colors ${selectedPlots.includes(plot.id) ? 'bg-blue-50/30' : ''}`}
                    >
                      <td className="px-6 py-4">
                        <input 
                          type="checkbox" 
                          checked={selectedPlots.includes(plot.id)}
                          onChange={() => handleSelectPlot(plot.id)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs font-bold text-slate-900 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                          {plot.code}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-700">{plot.name || '-'}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-900">{plot.area_ha}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{plot.unit_price ? `${plot.unit_price} tỷ` : '-'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${badge.color}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {['negotiating', 'leased'].includes(plot.status) ? (
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">
                                {(plot.leaseHistory?.find(c => c.id === plot.currentContractId)?.enterpriseName || plot.owner || '-').charAt(0)}
                              </div>
                              <span className="font-bold text-slate-900 truncate max-w-[120px]">
                                {plot.leaseHistory?.find(c => c.id === plot.currentContractId)?.enterpriseName || plot.owner || '-'}
                              </span>
                            </div>
                            {plot.status === 'leased' && plot.currentContractId && (
                              <span className="text-[10px] text-blue-600 font-bold ml-8">
                                HĐ: {plot.leaseHistory?.find(c => c.id === plot.currentContractId)?.contractNumber}
                              </span>
                            )}
                          </div>
                        ) : '-'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => setExpandedPlotId(expandedPlotId === plot.id ? null : plot.id)}
                            className={`p-2 rounded-lg transition-all ${expandedPlotId === plot.id ? 'bg-blue-100 text-blue-600' : 'hover:bg-slate-100 text-slate-400'}`}
                            title="Xem lịch sử thuê"
                          >
                            <History size={16} />
                          </button>
                          <button 
                            onClick={() => onViewOnMap(plot)}
                            title="Xem trên bản đồ"
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          >
                            <MapPin size={16} />
                          </button>
                          {(role === 'admin' || role === 'can_bo') && (
                            <>
                              <button 
                                onClick={() => {
                                  setActivePlot(plot);
                                  setIsEditModalOpen(true);
                                }}
                                title="Sửa thông tin"
                                className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeletePlot(plot)}
                                title="Xóa lô đất"
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                    {expandedPlotId === plot.id && (
                      <tr className="bg-slate-50/50">
                        <td colSpan={8} className="px-6 py-4">
                          <motion.div 
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-4"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <History size={14} />
                                Lịch sử thuê đất & Hợp đồng
                              </h4>
                            </div>
                            
                            {plot.leaseHistory && plot.leaseHistory.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {plot.leaseHistory.map((contract) => (
                                  <div key={contract.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                                    <div className="flex justify-between items-start mb-3">
                                      <div>
                                        <p className="text-sm font-bold text-slate-900">{contract.enterpriseName}</p>
                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Số HĐ: {contract.contractNumber}</p>
                                      </div>
                                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                        contract.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                                        contract.status === 'expired' ? 'bg-slate-100 text-slate-700' : 'bg-red-100 text-red-700'
                                      }`}>
                                        {contract.status === 'active' ? 'Hiệu lực' : contract.status === 'expired' ? 'Hết hạn' : 'Chấm dứt'}
                                      </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-[11px]">
                                      <div className="flex items-center gap-2 text-slate-600">
                                        <Calendar size={12} className="text-slate-400" />
                                        <span>{contract.startDate} - {contract.endDate}</span>
                                      </div>
                                      <div className="flex items-center gap-2 text-slate-600">
                                        <Maximize2 size={12} className="text-slate-400" />
                                        <span>Diện tích: {contract.actualArea} ha</span>
                                      </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t border-slate-50 flex justify-end gap-2">
                                      <button className="text-[10px] font-black uppercase tracking-widest text-blue-600 hover:underline">Tải HĐ (PDF)</button>
                                      <button className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600">Chi tiết</button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-8 text-center bg-white border border-dashed border-slate-200 rounded-xl">
                                <p className="text-xs text-slate-400 italic">Chưa có lịch sử thuê đất.</p>
                              </div>
                            )}
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {filteredPlots.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Info size={48} strokeWidth={1} />
                      <p className="text-sm font-medium">Không tìm thấy lô đất nào phù hợp</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {isEditModalOpen && activePlot && (
          <LandPlotEditModal 
            plot={activePlot}
            zone={zone}
            onClose={() => {
              setIsEditModalOpen(false);
              setActivePlot(null);
            }}
            onSave={(updatedPlot) => {
              const newPlots = plots.map(p => p.id === updatedPlot.id ? updatedPlot : p);
              onUpdatePlots(newPlots);
              
              // Trigger occupancy calculation
              const totalLeasedArea = newPlots.reduce((sum, p) => {
                if (p.status === 'leased' && p.currentContractId) {
                  const activeContract = p.leaseHistory?.find(c => c.id === p.currentContractId);
                  return sum + (activeContract?.actualArea || p.area_ha);
                }
                return sum;
              }, 0);

              // Find industrial land area from co_cau_su_dung_dat
              const industrialLand = zone.co_cau_su_dung_dat?.find(c => c.type.toLowerCase().includes('công nghiệp'))?.area || zone.tong_dien_tich_ha * 0.7;
              
              const updatedZone = {
                ...zone,
                land_plots: newPlots,
                dien_tich_trong_ha: Math.max(0, industrialLand - totalLeasedArea)
              };
              
              onUpdateZone(updatedZone);
              setIsEditModalOpen(false);
              setActivePlot(null);

              // Mock Audit Log
              console.log(`[Audit Log] User updated Land Plot ${updatedPlot.code}. Status: ${updatedPlot.status}.`);
            }}
          />
        )}
        {isAddModalOpen && (
          <AddPlotModal 
            onClose={() => setIsAddModalOpen(false)}
            onSave={(newPlot) => {
              onUpdatePlots([...plots, newPlot]);
              setIsAddModalOpen(false);
            }}
          />
        )}
        {isSplitModalOpen && activePlot && (
          <SplitPlotModal 
            plot={activePlot}
            onClose={() => {
              setIsSplitModalOpen(false);
              setActivePlot(null);
            }}
            onSave={(parent, children) => {
              const updatedPlots = plots.map(p => p.id === parent.id ? parent : p);
              onUpdatePlots([...updatedPlots, ...children]);
              setIsSplitModalOpen(false);
              setActivePlot(null);
              setSelectedPlots([]);
            }}
          />
        )}
        {isMergeModalOpen && (
          <MergePlotModal 
            selectedPlots={plots.filter(p => selectedPlots.includes(p.id))}
            onClose={() => setIsMergeModalOpen(false)}
            onSave={(components, newPlot) => {
              const updatedPlots = plots.map(p => {
                const comp = components.find(c => c.id === p.id);
                return comp ? comp : p;
              });
              onUpdatePlots([...updatedPlots, newPlot]);
              setIsMergeModalOpen(false);
              setSelectedPlots([]);
            }}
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
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Xác nhận xóa lô đất</h3>
                    <p className="text-sm text-slate-500">Hành động này không thể hoàn tác.</p>
                  </div>
                </div>
                <p className="text-slate-600 mb-8">
                  Bạn có chắc chắn muốn xóa lô đất <span className="font-bold text-slate-900">{deleteConfirmation.code}</span>? 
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
                    onClick={() => confirmDeletePlot(deleteConfirmation)}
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

// --- Sub-components (Modals) ---

const AddPlotModal = ({ onClose, onSave }: { onClose: () => void, onSave: (plot: LandPlot) => void }) => {
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    area: '',
    usage: 'Đất công nghiệp',
    status: 'planning' as LandPlotStatus
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h3 className="font-black text-slate-900 uppercase tracking-tight">Khai báo Lô đất mới</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã Lô đất *</label>
              <input 
                type="text" 
                value={formData.code}
                onChange={e => setFormData({...formData, code: e.target.value})}
                placeholder="LD-YP-001"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên / Ký hiệu</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Lô CN-01"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Diện tích (ha) *</label>
              <input 
                type="number" 
                value={formData.area}
                onChange={e => setFormData({...formData, area: e.target.value})}
                placeholder="0.00"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mục đích sử dụng</label>
              <select 
                value={formData.usage}
                onChange={e => setFormData({...formData, usage: e.target.value})}
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option>Đất công nghiệp</option>
                <option>Đất dịch vụ</option>
                <option>Đất cây xanh</option>
                <option>Đất giao thông</option>
                <option>Đất hạ tầng</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái khởi tạo</label>
            <select 
              value={formData.status}
              onChange={e => setFormData({...formData, status: e.target.value as LandPlotStatus})}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="planning">Lập quy hoạch</option>
              <option value="clearance">Đang GPMB</option>
            </select>
          </div>
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-all">Hủy</button>
          <button 
            disabled={!formData.code || !formData.area}
            onClick={() => onSave({
              id: Math.random().toString(36).substr(2, 9),
              zoneId: '',
              code: formData.code,
              name: formData.name,
              area_ha: parseFloat(formData.area) || 0,
              status: formData.status,
              usage_type: formData.usage,
              boundary: [],
              last_updated: new Date().toISOString()
            })}
            className="px-8 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
          >
            Lưu hồ sơ
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const SplitPlotModal = ({ plot, onClose, onSave }: { plot: LandPlot, onClose: () => void, onSave: (parent: LandPlot, children: LandPlot[]) => void }) => {
  const [numChildren, setNumChildren] = useState(2);
  const [childAreas, setChildAreas] = useState<string[]>(['', '']);

  const totalChildArea = childAreas.reduce((sum, a) => sum + (parseFloat(a) || 0), 0);
  const isValid = Math.abs(totalChildArea - plot.area_ha) < 0.0001;

  const handleNumChange = (n: number) => {
    setNumChildren(n);
    setChildAreas(Array(n).fill(''));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-orange-50/50">
          <div className="flex items-center gap-2">
            <Scissors size={20} className="text-orange-600" />
            <h3 className="font-black text-slate-900 uppercase tracking-tight">Nghiệp vụ Tách thửa</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lô đất gốc (Lô mẹ)</p>
              <h4 className="font-bold text-slate-900">{plot.code} - {plot.name}</h4>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Diện tích gốc</p>
              <h4 className="font-black text-orange-600 text-xl">{plot.area_ha} ha</h4>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-700">Số lượng lô con muốn tách:</label>
              <div className="flex items-center gap-2">
                {[2, 3, 4, 5].map(n => (
                  <button 
                    key={n}
                    onClick={() => handleNumChange(n)}
                    className={`w-8 h-8 rounded-lg text-sm font-bold transition-all ${numChildren === n ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {childAreas.map((area, idx) => (
                <div key={idx} className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Diện tích Lô con {idx + 1} (ha)</label>
                  <input 
                    type="number" 
                    value={area}
                    onChange={e => {
                      const newAreas = [...childAreas];
                      newAreas[idx] = e.target.value;
                      setChildAreas(newAreas);
                    }}
                    placeholder="0.00"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {!isValid && totalChildArea > 0 && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600">
              <AlertTriangle size={18} />
              <p className="text-xs font-bold">
                Lỗi: Tổng diện tích lô con ({totalChildArea.toFixed(2)} ha) phải bằng chính xác diện tích lô mẹ ({plot.area_ha} ha).
              </p>
            </div>
          )}
          {isValid && totalChildArea > 0 && (
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-center gap-3 text-emerald-600">
              <CheckCircle2 size={18} />
              <p className="text-xs font-bold">Hợp lệ: Diện tích khớp hoàn toàn.</p>
            </div>
          )}
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-all">Hủy</button>
          <button 
            disabled={!isValid}
            onClick={() => {
              const archivedParent: LandPlot = { ...plot, status: 'archived_split', last_updated: new Date().toISOString() };
              const children: LandPlot[] = childAreas.map((area, idx) => ({
                id: Math.random().toString(36).substr(2, 9),
                zoneId: plot.zoneId,
                code: `${plot.code}-${idx + 1}`,
                name: `${plot.name} (Tách ${idx + 1})`,
                area_ha: parseFloat(area) || 0,
                status: 'ready',
                usage_type: plot.usage_type,
                boundary: [],
                last_updated: new Date().toISOString()
              }));
              onSave(archivedParent, children);
              toast.success('Tách thửa thành công. Đã gửi yêu cầu cập nhật bản đồ GIS cho Quản trị viên.');
            }}
            className="px-8 py-2 bg-orange-600 text-white rounded-lg text-sm font-bold hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20 disabled:opacity-50"
          >
            Xác nhận Tách thửa
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const MergePlotModal = ({ selectedPlots, onClose, onSave }: { selectedPlots: LandPlot[], onClose: () => void, onSave: (components: LandPlot[], newPlot: LandPlot) => void }) => {
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  
  const totalArea = selectedPlots.reduce((sum, p) => sum + (p.area_ha || 0), 0);
  const firstUsage = selectedPlots[0]?.usage_type;
  const sameUsage = selectedPlots.every(p => p.usage_type === firstUsage);
  const noLeased = selectedPlots.every(p => p.status !== 'leased' && p.status !== 'negotiating');
  
  const isValid = sameUsage && noLeased && newCode;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-blue-50/50">
          <div className="flex items-center gap-2">
            <Combine size={20} className="text-blue-600" />
            <h3 className="font-black text-slate-900 uppercase tracking-tight">Nghiệp vụ Gộp thửa</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Các lô thành phần ({selectedPlots.length})</p>
            <div className="flex flex-wrap gap-2">
              {selectedPlots.map(p => (
                <span key={p.id} className="px-3 py-1 bg-slate-100 border border-slate-200 rounded-full text-xs font-bold text-slate-700">
                  {p.code} ({p.area_ha} ha)
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã Lô gộp mới *</label>
              <input 
                type="text" 
                value={newCode}
                onChange={e => setNewCode(e.target.value)}
                placeholder="LD-YP-NEW"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tên / Ký hiệu mới</label>
              <input 
                type="text" 
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Lô CN-NEW"
                className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Diện tích sau khi gộp</p>
              <h4 className="font-black text-blue-600 text-2xl">{totalArea.toFixed(2)} ha</h4>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Mục đích sử dụng</p>
              <h4 className="font-bold text-slate-700">{firstUsage}</h4>
            </div>
          </div>

          {!sameUsage && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600">
              <AlertTriangle size={18} />
              <p className="text-xs font-bold">Lỗi: Các lô thành phần phải có cùng mục đích sử dụng.</p>
            </div>
          )}
          {!noLeased && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-3 text-red-600">
              <AlertTriangle size={18} />
              <p className="text-xs font-bold">Lỗi: Không thể gộp lô đất đang có hợp đồng thuê hoặc đang đàm phán.</p>
            </div>
          )}
        </div>
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-all">Hủy</button>
          <button 
            disabled={!isValid}
            onClick={() => {
              const archivedComponents = selectedPlots.map(p => ({ ...p, status: 'archived_merged' as LandPlotStatus, last_updated: new Date().toISOString() }));
              const newPlot: LandPlot = {
                id: Math.random().toString(36).substr(2, 9),
                zoneId: selectedPlots[0].zoneId,
                code: newCode,
                name: newName,
                area_ha: totalArea,
                status: 'ready',
                usage_type: firstUsage,
                boundary: [],
                last_updated: new Date().toISOString()
              };
              onSave(archivedComponents, newPlot);
              toast.success('Gộp thửa thành công. Đã gửi yêu cầu cập nhật bản đồ GIS cho Quản trị viên.');
            }}
            className="px-8 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
          >
            Xác nhận Gộp thửa
          </button>
        </div>
      </motion.div>
    </div>
  );
};
