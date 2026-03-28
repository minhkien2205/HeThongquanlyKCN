import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  FileText, 
  Calendar, 
  Building2, 
  Maximize2, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Download,
  Info,
  ChevronRight,
  X,
  Plus,
  Save,
  Box,
  Edit,
  Trash2 as Trash
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LandPlot, LeaseContract, UserRole, Enterprise } from '../types';
import { toast } from 'sonner';
import { MOCK_ENTERPRISES } from '../data/mockData';

interface LeaseContractTabProps {
  plots: LandPlot[];
  role: UserRole;
  onUpdatePlots?: (newPlots: LandPlot[]) => void;
}

export const LeaseContractTab: React.FC<LeaseContractTabProps> = ({ plots, role, onUpdatePlots }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired' | 'terminated'>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<LeaseContract | null>(null);
  const [terminatingContract, setTerminatingContract] = useState<LeaseContract | null>(null);

  // Flatten all contracts from all plots
  const allContracts = useMemo(() => {
    const contracts: (LeaseContract & { plotCode: string; plotId: string })[] = [];
    plots.forEach(plot => {
      if (plot.leaseHistory) {
        plot.leaseHistory.forEach(contract => {
          contracts.push({
            ...contract,
            plotCode: plot.code,
            plotId: plot.id
          });
        });
      }
    });
    // Sort by start date descending
    return contracts.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  }, [plots]);

  const filteredContracts = useMemo(() => {
    return allContracts.filter(c => {
      const matchesSearch = 
        c.contractNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.enterpriseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.plotCode.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [allContracts, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: allContracts.length,
      active: allContracts.filter(c => c.status === 'active').length,
      totalArea: allContracts.filter(c => c.status === 'active').reduce((sum, c) => sum + c.actualArea, 0).toFixed(2)
    };
  }, [allContracts]);

  const getStatusBadge = (status: LeaseContract['status']) => {
    switch (status) {
      case 'active': return { label: 'Đang hiệu lực', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle2 size={12} /> };
      case 'expired': return { label: 'Hết hạn', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: <Clock size={12} /> };
      case 'terminated': return { label: 'Đã thanh lý', color: 'bg-red-100 text-red-700 border-red-200', icon: <AlertCircle size={12} /> };
      default: return { label: status, color: 'bg-slate-100 text-slate-600 border-slate-200', icon: <Info size={12} /> };
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng số hợp đồng</p>
            <h4 className="text-2xl font-black text-slate-900">{stats.total}</h4>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đang hiệu lực</p>
            <h4 className="text-2xl font-black text-emerald-600">{stats.active}</h4>
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600">
            <Maximize2 size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng diện tích thuê</p>
            <h4 className="text-2xl font-black text-purple-600">{stats.totalArea} ha</h4>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Tìm theo Số HĐ, Doanh nghiệp, Mã lô..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          
          <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
            {(['all', 'active', 'expired', 'terminated'] as const).map(status => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  statusFilter === status 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {status === 'all' ? 'Tất cả' : getStatusBadge(status).label}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
        >
          <Plus size={16} />
          Tạo Hợp đồng mới
        </button>
      </div>

      {/* Contracts Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Số Hợp đồng</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Lô đất</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Diện tích (ha)</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời hạn</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredContracts.map((contract) => {
                const badge = getStatusBadge(contract.status);
                return (
                  <tr key={contract.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded bg-blue-50 flex items-center justify-center text-blue-600">
                          <FileText size={16} />
                        </div>
                        <span className="font-bold text-slate-900">{contract.contractNumber}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Building2 size={14} className="text-slate-400" />
                        <span className="text-sm font-medium text-slate-700">{contract.enterpriseName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                        {contract.plotCode}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{contract.actualArea}</td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Calendar size={12} className="text-slate-400" />
                          <span>Từ: {contract.startDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <Clock size={12} className="text-slate-400" />
                          <span>Đến: {contract.endDate}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${badge.color}`}>
                        {badge.icon}
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setEditingContract(contract)}
                          className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-all"
                          title="Chỉnh sửa"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => setTerminatingContract(contract)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Thanh lý hợp đồng"
                        >
                          <X size={16} />
                        </button>
                        <button 
                          onClick={() => toast.success(`Đang tải xuống hợp đồng ${contract.contractNumber}...`)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Tải xuống"
                        >
                          <Download size={16} />
                        </button>
                        <button 
                          onClick={() => toast.info('Xem chi tiết hợp đồng...')}
                          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
                          title="Chi tiết"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredContracts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Info size={48} strokeWidth={1} />
                      <p className="text-sm font-medium">Không tìm thấy hợp đồng nào phù hợp</p>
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
        {isAddModalOpen && (
          <AddLeaseContractModal 
            plots={plots.filter(p => p.status === 'ready' || p.status === 'negotiating')}
            enterprises={MOCK_ENTERPRISES}
            onClose={() => setIsAddModalOpen(false)}
            onSave={(contract, plotId) => {
              if (onUpdatePlots) {
                const newPlots = plots.map(p => {
                  if (p.id === plotId) {
                    return {
                      ...p,
                      status: 'leased' as const,
                      currentContractId: contract.id,
                      leaseHistory: [contract, ...(p.leaseHistory || [])]
                    };
                  }
                  return p;
                });
                onUpdatePlots(newPlots);
              }
              toast.success(`Đã ký kết hợp đồng ${contract.contractNumber} thành công!`);
              setIsAddModalOpen(false);
            }}
          />
        )}

        {editingContract && (
          <EditLeaseContractModal 
            contract={editingContract}
            onClose={() => setEditingContract(null)}
            onSave={(updatedContract) => {
              if (onUpdatePlots) {
                const newPlots = plots.map(p => {
                  if (p.leaseHistory?.some(c => c.id === updatedContract.id)) {
                    return {
                      ...p,
                      leaseHistory: p.leaseHistory.map(c => c.id === updatedContract.id ? updatedContract : c)
                    };
                  }
                  return p;
                });
                onUpdatePlots(newPlots);
              }
              toast.success(`Đã cập nhật hợp đồng ${updatedContract.contractNumber} thành công!`);
              setEditingContract(null);
            }}
          />
        )}

        {terminatingContract && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-600 mx-auto">
                  <AlertCircle size={32} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Xác nhận thanh lý</h3>
                  <p className="text-sm text-slate-500">Bạn có chắc chắn muốn thanh lý hợp đồng <span className="font-bold text-slate-900">{terminatingContract.contractNumber}</span>?</p>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setTerminatingContract(null)}
                    className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    onClick={() => {
                      if (onUpdatePlots) {
                        const newPlots = plots.map(p => {
                          if (p.leaseHistory?.some(c => c.id === terminatingContract.id)) {
                            return {
                              ...p,
                              status: 'available' as const,
                              currentContractId: undefined,
                              leaseHistory: p.leaseHistory.map(c => c.id === terminatingContract.id ? { ...c, status: 'terminated' as const } : c)
                            };
                          }
                          return p;
                        });
                        onUpdatePlots(newPlots);
                      }
                      toast.success(`Đã thanh lý hợp đồng ${terminatingContract.contractNumber} thành công!`);
                      setTerminatingContract(null);
                    }}
                    className="flex-1 py-3 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                  >
                    Xác nhận thanh lý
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

// --- Sub-components ---

const EditLeaseContractModal = ({ 
  contract, 
  onClose, 
  onSave 
}: { 
  contract: LeaseContract, 
  onClose: () => void, 
  onSave: (contract: LeaseContract) => void 
}) => {
  const [formData, setFormData] = useState({
    ...contract
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Cập nhật Hợp đồng</h3>
            <p className="text-xs text-slate-500 font-medium">Chỉnh sửa thông tin hợp đồng {contract.contractNumber}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số Hợp đồng</label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  value={formData.contractNumber}
                  onChange={e => setFormData({...formData, contractNumber: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</label>
              <div className="relative">
                <CheckCircle2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <select 
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                >
                  <option value="active">Đang hiệu lực</option>
                  <option value="expired">Hết hạn</option>
                  <option value="terminated">Đã thanh lý</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày bắt đầu</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="date" 
                  value={formData.startDate}
                  onChange={e => setFormData({...formData, startDate: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày kết thúc</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="date" 
                  value={formData.endDate}
                  onChange={e => setFormData({...formData, endDate: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-xs font-bold text-blue-700">Diện tích thuê thực tế (ha)</p>
              <input 
                type="number" 
                step="0.01"
                value={formData.actualArea}
                onChange={e => setFormData({...formData, actualArea: parseFloat(e.target.value) || 0})}
                className="w-32 px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm font-black text-blue-600 text-right outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
          <button 
            onClick={onClose} 
            className="px-8 py-3 text-sm font-black uppercase tracking-widest text-slate-500 hover:bg-slate-200 rounded-2xl transition-all"
          >
            Hủy bỏ
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="px-10 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center gap-2"
          >
            <Save size={18} />
            Lưu thay đổi
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const AddLeaseContractModal = ({ 
  plots, 
  enterprises, 
  onClose, 
  onSave 
}: { 
  plots: LandPlot[], 
  enterprises: Enterprise[], 
  onClose: () => void, 
  onSave: (contract: LeaseContract, plotId: string) => void 
}) => {
  const [formData, setFormData] = useState({
    contractNumber: `HD-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
    enterpriseId: '',
    plotId: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 50)).toISOString().split('T')[0],
    actualArea: 0,
  });

  const selectedPlot = plots.find(p => p.id === formData.plotId);
  const selectedEnterprise = enterprises.find(e => e.id === formData.enterpriseId);

  const handlePlotChange = (plotId: string) => {
    const plot = plots.find(p => p.id === plotId);
    setFormData({
      ...formData,
      plotId,
      actualArea: plot ? plot.area_ha : 0
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Soạn thảo Hợp đồng thuê đất</h3>
            <p className="text-xs text-slate-500 font-medium">Khởi tạo hồ sơ pháp lý cho việc bàn giao quỹ đất</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số Hợp đồng *</label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  value={formData.contractNumber}
                  onChange={e => setFormData({...formData, contractNumber: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Lô đất thuê *</label>
              <div className="relative">
                <Box className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <select 
                  value={formData.plotId}
                  onChange={e => handlePlotChange(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                >
                  <option value="">-- Chọn lô đất trống --</option>
                  {plots.map(p => (
                    <option key={p.id} value={p.id}>{p.code} - {p.area_ha} ha ({p.status === 'ready' ? 'Sẵn sàng' : 'Đang đàm phán'})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh nghiệp thuê *</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <select 
                value={formData.enterpriseId}
                onChange={e => setFormData({...formData, enterpriseId: e.target.value})}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
              >
                <option value="">-- Chọn doanh nghiệp --</option>
                {enterprises.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.taxCode})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày bắt đầu *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="date" 
                  value={formData.startDate}
                  onChange={e => setFormData({...formData, startDate: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày kết thúc *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="date" 
                  value={formData.endDate}
                  onChange={e => setFormData({...formData, endDate: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-blue-50 rounded-2xl border border-blue-100 space-y-4">
            <div className="flex justify-between items-center">
              <p className="text-xs font-bold text-blue-700">Diện tích thuê thực tế (ha)</p>
              <input 
                type="number" 
                step="0.01"
                value={formData.actualArea}
                onChange={e => setFormData({...formData, actualArea: parseFloat(e.target.value) || 0})}
                className="w-32 px-3 py-2 bg-white border border-blue-200 rounded-lg text-sm font-black text-blue-600 text-right outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {selectedPlot && formData.actualArea > selectedPlot.area_ha && (
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle size={14} />
                <p className="text-[10px] font-bold uppercase tracking-tight">Diện tích thuê không được lớn hơn diện tích lô đất ({selectedPlot.area_ha} ha)</p>
              </div>
            )}
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
          <button 
            onClick={onClose} 
            className="px-8 py-3 text-sm font-black uppercase tracking-widest text-slate-500 hover:bg-slate-200 rounded-2xl transition-all"
          >
            Hủy bỏ
          </button>
          <button 
            disabled={!formData.plotId || !formData.enterpriseId || !formData.contractNumber || formData.actualArea <= 0 || (selectedPlot && formData.actualArea > selectedPlot.area_ha)}
            onClick={() => onSave({
              id: Math.random().toString(36).substr(2, 9),
              enterpriseId: formData.enterpriseId,
              enterpriseName: selectedEnterprise?.name || '',
              contractNumber: formData.contractNumber,
              startDate: formData.startDate,
              endDate: formData.endDate,
              actualArea: formData.actualArea,
              status: 'active',
              createdAt: new Date().toISOString()
            }, formData.plotId)}
            className="px-10 py-3 bg-slate-900 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50 flex items-center gap-2"
          >
            <Save size={18} />
            Ký kết hợp đồng
          </button>
        </div>
      </motion.div>
    </div>
  );
};
