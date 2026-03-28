import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Save, 
  History, 
  Building2, 
  FileText, 
  Calendar, 
  Maximize2, 
  CheckCircle2, 
  AlertCircle,
  Clock,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { LandPlot, LandPlotStatus, LeaseContract, IndustrialZone } from '../types';
import { MOCK_LAND_PLOTS } from '../data/mockData';
import { toast } from 'sonner';

interface LandPlotEditModalProps {
  plot: LandPlot;
  zone: IndustrialZone;
  onClose: () => void;
  onSave: (updatedPlot: LandPlot) => void;
}

export const LandPlotEditModal: React.FC<LandPlotEditModalProps> = ({ plot, zone, onClose, onSave }) => {
  const [status, setStatus] = useState<LandPlotStatus>(plot.status);
  
  // Find current active contract if any
  const existingActiveContract = plot.leaseHistory?.find(c => c.id === plot.currentContractId);
  
  const [contract, setContract] = useState<Partial<LeaseContract>>(
    existingActiveContract || {
      enterpriseId: '',
      enterpriseName: '',
      contractNumber: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      actualArea: plot.area_ha,
      status: 'active'
    }
  );
  
  const [showHistory, setShowHistory] = useState(false);
  const [isContractExpanded, setIsContractExpanded] = useState(status === 'negotiating' || status === 'leased');

  const isContractRequired = status === 'negotiating' || status === 'leased';

  const handleStatusChange = (newStatus: LandPlotStatus) => {
    setStatus(newStatus);
    if (newStatus === 'negotiating' || newStatus === 'leased') {
      setIsContractExpanded(true);
    } else {
      setIsContractExpanded(false);
    }
  };

  const handleSave = () => {
    // US 05.04: Concurrency / Race Condition
    const currentPlotInDB = MOCK_LAND_PLOTS.find(p => p.id === plot.id);
    if (currentPlotInDB && currentPlotInDB.last_updated !== plot.last_updated) {
      toast.error('Dữ liệu đã được thay đổi bởi một người dùng khác. Vui lòng đóng Form và Refresh để cập nhật bản mới nhất.');
      return;
    }

    // Validation
    if (isContractRequired) {
      if (!contract.enterpriseId || !contract.contractNumber || !contract.startDate || !contract.endDate) {
        toast.error('Vui lòng nhập đầy đủ thông tin hợp đồng (Doanh nghiệp, Số hợp đồng, Thời hạn).');
        return;
      }

      // US 05.07: Date Validation
      if (new Date(contract.startDate!) > new Date(contract.endDate!)) {
        toast.error('Vui lòng kiểm tra lại Thông tin hợp đồng.');
        return;
      }

      // US 05.06: Over-leasing
      const actualArea = Number(contract.actualArea) || plot.area_ha;
      if (actualArea > plot.area_ha) {
        toast.error(`Diện tích cho thuê không được vượt quá diện tích tối đa của lô đất (${plot.area_ha} ha).`);
        return;
      }
    }

    let updatedLeaseHistory = [...(plot.leaseHistory || [])];
    let currentContractId = plot.currentContractId;

    if (isContractRequired) {
      const selectedEnterprise = zone.enterprises?.find(e => e.id === contract.enterpriseId);
      const newContract: LeaseContract = {
        id: contract.id || `c-${Date.now()}`,
        enterpriseId: contract.enterpriseId!,
        enterpriseName: selectedEnterprise?.name || '',
        contractNumber: contract.contractNumber!,
        startDate: contract.startDate!,
        endDate: contract.endDate!,
        actualArea: Number(contract.actualArea) || plot.area_ha,
        status: (contract.status as any) || 'active',
        createdAt: contract.createdAt || new Date().toISOString()
      };

      // US 05.06: Overlapping Contracts
      if (newContract.status === 'active') {
        const overlappingContract = updatedLeaseHistory.find(c => {
          if (c.id === newContract.id || c.status !== 'active') return false;
          
          const newStart = new Date(newContract.startDate).getTime();
          const oldStart = new Date(c.startDate).getTime();
          const oldEnd = new Date(c.endDate).getTime();
          
          // Check if new start date falls within old contract period
          return newStart >= oldStart && newStart <= oldEnd;
        });

        if (overlappingContract) {
          toast.error(`Lô đất đang có Hợp đồng (${overlappingContract.contractNumber}) còn hiệu lực. Vui lòng thanh lý Hợp đồng cũ trước khi tạo mới.`);
          return;
        }

        // Check for conflicts (one active contract at a time) - existing logic
        const hasConflict = updatedLeaseHistory.some(c => c.id !== newContract.id && c.status === 'active');
        if (hasConflict) {
          toast.error('Lỗi: Một lô đất tại một thời điểm chỉ được phép có tối đa 01 Hợp đồng ở trạng thái "Hiệu lực" (Active).');
          return;
        }
      }

      const existingIndex = updatedLeaseHistory.findIndex(c => c.id === newContract.id);
      if (existingIndex > -1) {
        updatedLeaseHistory[existingIndex] = newContract;
      } else {
        updatedLeaseHistory.push(newContract);
      }
      currentContractId = newContract.id;
    }

    const updatedPlot: LandPlot = {
      ...plot,
      status,
      owner: isContractRequired ? zone.enterprises?.find(e => e.id === contract.enterpriseId)?.name : undefined,
      leaseHistory: updatedLeaseHistory,
      currentContractId,
      last_updated: new Date().toISOString()
    };

    onSave(updatedPlot);
  };

  const getStatusLabel = (s: LandPlotStatus) => {
    switch (s) {
      case 'planning': return 'Lập quy hoạch';
      case 'clearance': return 'Đang GPMB';
      case 'ready': return 'Sẵn sàng cho thuê';
      case 'negotiating': return 'Đang đàm phán';
      case 'leased': return 'Đã cho thuê / Bàn giao';
      default: return s;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-auto overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
              <Edit2 size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black italic font-serif tracking-tight">Cập nhật Lô đất {plot.code}</h2>
              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">Quản lý vòng đời & Hợp đồng</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-all text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          {/* Status Selection */}
          <div className="space-y-3">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Clock size={12} />
              Trạng thái vòng đời
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {(['planning', 'clearance', 'ready', 'negotiating', 'leased'] as LandPlotStatus[]).map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${
                    status === s 
                      ? 'border-blue-600 bg-blue-50 text-blue-700' 
                      : 'border-slate-100 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    s === 'planning' ? 'bg-slate-400' :
                    s === 'clearance' ? 'bg-orange-500' :
                    s === 'ready' ? 'bg-emerald-500' :
                    s === 'negotiating' ? 'bg-amber-500' : 'bg-blue-600'
                  }`} />
                  <span className="text-xs font-bold">{getStatusLabel(s)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Contract Information Section */}
          <div className="border border-slate-100 rounded-2xl overflow-hidden">
            <button 
              onClick={() => setIsContractExpanded(!isContractExpanded)}
              className="w-full px-5 py-3 bg-slate-50 flex items-center justify-between hover:bg-slate-100 transition-all"
            >
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-blue-600" />
                <span className="text-sm font-bold text-slate-700">Thông tin Hợp đồng thuê đất</span>
                {isContractRequired && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-black uppercase">Bắt buộc</span>}
              </div>
              {isContractExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            <AnimatePresence>
              {isContractExpanded && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="p-5 bg-white space-y-4 border-t border-slate-100"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Doanh nghiệp thuê</label>
                      <div className="relative">
                        <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <select 
                          value={contract.enterpriseId}
                          onChange={(e) => setContract({ ...contract, enterpriseId: e.target.value })}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                          <option value="">-- Chọn doanh nghiệp --</option>
                          {zone.enterprises?.map(e => (
                            <option key={e.id} value={e.id}>{e.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Số Hợp đồng / Quyết định</label>
                      <div className="relative">
                        <FileText size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="text"
                          value={contract.contractNumber}
                          onChange={(e) => setContract({ ...contract, contractNumber: e.target.value })}
                          placeholder="VD: 123/HĐ-KCN"
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Thời hạn thuê (Từ ngày)</label>
                      <div className="relative">
                        <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="date"
                          value={contract.startDate}
                          onChange={(e) => setContract({ ...contract, startDate: e.target.value })}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Thời hạn thuê (Đến ngày)</label>
                      <div className="relative">
                        <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="date"
                          value={contract.endDate}
                          onChange={(e) => setContract({ ...contract, endDate: e.target.value })}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Diện tích thuê thực tế (ha)</label>
                      <div className="relative">
                        <Maximize2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="number"
                          value={contract.actualArea}
                          onChange={(e) => setContract({ ...contract, actualArea: Number(e.target.value) })}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trạng thái Hợp đồng</label>
                      <div className="relative">
                        <CheckCircle2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <select 
                          value={contract.status}
                          onChange={(e) => setContract({ ...contract, status: e.target.value as any })}
                          className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        >
                          <option value="active">Hiệu lực (Active)</option>
                          <option value="expired">Hết hạn (Expired)</option>
                          <option value="terminated">Chấm dứt trước hạn (Terminated)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Lease History Timeline */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <History size={12} />
                Lịch sử giao đất / Cho thuê
              </label>
              <button 
                onClick={() => setShowHistory(!showHistory)}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                {showHistory ? 'Ẩn lịch sử' : 'Xem chi tiết'}
              </button>
            </div>

            {showHistory && (
              <div className="space-y-4">
                {(!plot.leaseHistory || plot.leaseHistory.length === 0) ? (
                  <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    <p className="text-xs text-slate-400 font-medium italic">Chưa có lịch sử giao dịch cho lô đất này.</p>
                  </div>
                ) : (
                  <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                    {plot.leaseHistory.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()).map((item, idx) => (
                      <div key={item.id} className="relative">
                        <div className={`absolute -left-[21px] top-1.5 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                          item.status === 'active' ? 'bg-blue-600' : 'bg-slate-300'
                        }`} />
                        <div className={`p-4 rounded-xl border transition-all ${
                          item.status === 'active' 
                            ? 'bg-blue-50/50 border-blue-100 ring-1 ring-blue-100' 
                            : 'bg-white border-slate-100'
                        }`}>
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className={`text-sm font-bold ${item.status === 'active' ? 'text-blue-900' : 'text-slate-700'}`}>
                                {item.enterpriseName}
                                {item.status === 'active' && (
                                  <span className="ml-2 text-[9px] bg-blue-600 text-white px-1.5 py-0.5 rounded uppercase tracking-tighter">Hiện tại</span>
                                )}
                              </h4>
                              <p className="text-[10px] text-slate-500 font-medium">Hợp đồng: {item.contractNumber}</p>
                            </div>
                            <div className="text-right">
                              <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                                item.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                                item.status === 'expired' ? 'bg-slate-100 text-slate-600' : 'bg-red-100 text-red-600'
                              }`}>
                                {item.status === 'active' ? 'Hiệu lực' : item.status === 'expired' ? 'Hết hạn' : 'Chấm dứt'}
                              </span>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-[11px]">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <Calendar size={12} />
                              <span>{item.startDate} → {item.endDate}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 justify-end">
                              <Maximize2 size={12} />
                              <span>{item.actualArea} ha</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2 text-amber-600">
            <AlertCircle size={16} />
            <span className="text-[10px] font-bold uppercase tracking-tight">Dữ liệu sẽ được ghi vào Audit Log</span>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-all"
            >
              Hủy bỏ
            </button>
            <button 
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
            >
              <Save size={18} />
              Lưu thay đổi
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

import { Edit2 } from 'lucide-react';
