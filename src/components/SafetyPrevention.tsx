import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar as CalendarIcon, 
  List, 
  MoreVertical, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Upload, 
  MapPin, 
  ChevronLeft, 
  ChevronRight,
  ShieldAlert,
  History,
  Download,
  Trash2,
  Edit2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SafetyAsset, SafetyAuditLog, User } from '../types';
import { MOCK_SAFETY_ASSETS, MOCK_SAFETY_AUDIT_LOGS } from '../data/monitoringData';
import { toast } from 'sonner';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// --- Helper Functions ---

const getStatusColor = (status: string) => {
  switch (status) {
    case 'ready': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'maintenance': return 'bg-amber-100 text-amber-700 border-amber-200';
    case 'danger': return 'bg-red-100 text-red-700 border-red-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const getDueDateStyle = (nextDate: string) => {
  const today = new Date();
  const due = new Date(nextDate);
  const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'text-red-600 font-black animate-pulse';
  if (diffDays <= 15) return 'text-red-600 font-black';
  if (diffDays <= 30) return 'text-amber-600 font-bold';
  return 'text-slate-600';
};

// --- Sub-components ---

const MapPicker: React.FC<{ 
  position: { lat: number, lng: number } | null, 
  onPick: (lat: number, lng: number) => void 
}> = ({ position, onPick }) => {
  const MapEvents = () => {
    useMapEvents({
      click(e) {
        onPick(e.latlng.lat, e.latlng.lng);
      },
    });
    return null;
  };

  return (
    <div className="h-48 w-full rounded-xl overflow-hidden border border-slate-200">
      <MapContainer 
        center={position ? [position.lat, position.lng] : [20.9325, 106.8125]} 
        zoom={15} 
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapEvents />
        {position && <Marker position={[position.lat, position.lng]} />}
      </MapContainer>
    </div>
  );
};

export const SafetyPrevention: React.FC<{ user: User | null }> = ({ user }) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [activeCategory, setActiveCategory] = useState<'pccc' | 'atld' | 'other'>('pccc');
  const [assets, setAssets] = useState<SafetyAsset[]>(MOCK_SAFETY_ASSETS);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isInspectionModalOpen, setIsInspectionModalOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<SafetyAsset | null>(null);
  const [auditLogs, setAuditLogs] = useState<SafetyAuditLog[]>(MOCK_SAFETY_AUDIT_LOGS);

  // Form States
  const [formData, setFormData] = useState<Partial<SafetyAsset>>({});
  const [inspectionFile, setInspectionFile] = useState<File | null>(null);

  const filteredAssets = useMemo(() => {
    return assets.filter(a => 
      a.category === activeCategory && 
      (a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.code.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [assets, activeCategory, searchTerm]);

  const logAudit = (action: SafetyAuditLog['action'], assetId: string, changes: any[]) => {
    const newLog: SafetyAuditLog = {
      id: `log-${Date.now()}`,
      assetId,
      userId: user?.id || 'unknown',
      userName: user?.fullName || 'Hệ thống',
      action,
      timestamp: new Date().toISOString(),
      ipAddress: '127.0.0.1',
      changes
    };
    setAuditLogs(prev => [newLog, ...prev]);
    console.log('AUDIT LOG:', newLog);
  };

  const handleSaveAsset = () => {
    if (!formData.code || !formData.name || !formData.type || !formData.coordinates || !formData.inspectionCycleMonths) {
      toast.error('Vui lòng nhập đầy đủ thông tin bắt buộc và chọn tọa độ trên bản đồ');
      return;
    }

    if (selectedAsset) {
      // Update
      const updatedAssets = assets.map(a => a.id === selectedAsset.id ? { ...a, ...formData } as SafetyAsset : a);
      setAssets(updatedAssets);
      logAudit('UPDATE', selectedAsset.id, [{ field: 'all', oldValue: selectedAsset, newValue: formData }]);
      toast.success('Cập nhật thiết bị thành công');
    } else {
      // Create
      const newAsset: SafetyAsset = {
        ...formData as SafetyAsset,
        id: `sa-${Date.now()}`,
        status: 'ready',
        lastInspectionDate: formData.lastInspectionDate || new Date().toISOString().split('T')[0],
        nextInspectionDate: calculateNextDate(formData.lastInspectionDate || new Date().toISOString().split('T')[0], formData.inspectionCycleMonths),
        inspectionReports: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setAssets(prev => [...prev, newAsset]);
      logAudit('CREATE', newAsset.id, [{ field: 'all', oldValue: null, newValue: newAsset }]);
      toast.success('Thêm thiết bị mới thành công');
    }
    setIsFormOpen(false);
    setSelectedAsset(null);
    setFormData({});
  };

  const calculateNextDate = (lastDate: string, cycleMonths: number) => {
    const date = new Date(lastDate);
    date.setMonth(date.getMonth() + cycleMonths);
    return date.toISOString().split('T')[0];
  };

  const handleUpdateInspection = () => {
    if (!inspectionFile || !selectedAsset) {
      toast.error('BẮT BUỘC đính kèm Biên bản kiểm định (PDF)');
      return;
    }

    // Simulate storage upload
    const isStorageOk = Math.random() > 0.05; // 95% success
    if (!isStorageOk) {
      toast.error('Lỗi kết nối kho lưu trữ (MinIO). Vui lòng thử lại!', {
        description: 'Hệ thống đã Rollback giao dịch để đảm bảo tính toàn vẹn dữ liệu.'
      });
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const nextDate = calculateNextDate(today, selectedAsset.inspectionCycleMonths);
    
    const newReport = {
      id: `rep-${Date.now()}`,
      fileName: inspectionFile.name,
      url: URL.createObjectURL(inspectionFile),
      date: today
    };

    const updatedAssets = assets.map(a => {
      if (a.id === selectedAsset.id) {
        return {
          ...a,
          lastInspectionDate: today,
          nextInspectionDate: nextDate,
          status: 'ready',
          inspectionReports: [newReport, ...a.inspectionReports],
          updatedAt: new Date().toISOString()
        } as SafetyAsset;
      }
      return a;
    });

    setAssets(updatedAssets);
    logAudit('INSPECTION_UPDATE', selectedAsset.id, [
      { field: 'lastInspectionDate', oldValue: selectedAsset.lastInspectionDate, newValue: today },
      { field: 'nextInspectionDate', oldValue: selectedAsset.nextInspectionDate, newValue: nextDate },
      { field: 'report', oldValue: null, newValue: newReport.fileName }
    ]);

    toast.success('Cập nhật kết quả kiểm định thành công', {
      description: 'Hạn kiểm định tiếp theo đã được tự động gia hạn.'
    });
    setIsInspectionModalOpen(false);
    setInspectionFile(null);
  };

  // Cronjob Simulation (Runs on mount)
  useEffect(() => {
    const today = new Date();
    let ticketsGenerated = 0;

    const updatedAssets = assets.map(asset => {
      const due = new Date(asset.nextInspectionDate);
      const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      let newStatus = asset.status;
      if (diffDays < 0 && asset.status !== 'danger') {
        newStatus = 'danger';
      }

      if (diffDays <= 15 && asset.status === 'ready') {
        ticketsGenerated++;
        // Simulate API call to Epic 09
        console.log('AUTO-TICKET GENERATED:', {
          assetCode: asset.code,
          type: 'Bảo trì khẩn cấp',
          reason: 'Sắp hết hạn kiểm định (<= 15 ngày)',
          location: asset.location,
          coordinates: asset.coordinates
        });
      }

      return { ...asset, status: newStatus };
    });

    if (JSON.stringify(updatedAssets) !== JSON.stringify(assets)) {
      setAssets(updatedAssets);
    }

    if (ticketsGenerated > 0) {
      toast.warning(`Hệ thống tự động sinh ${ticketsGenerated} phiếu bảo trì`, {
        description: 'Phát hiện thiết bị sắp hết hạn kiểm định (<= 15 ngày).'
      });
    }
  }, []);

  return (
    <div className="h-full flex flex-col bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
            <ShieldAlert className="text-blue-600" />
            QUẢN LÝ PHÒNG NGỪA & KIỂM ĐỊNH
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-1">Theo dõi, nhắc nhở và số hóa bằng chứng tuân thủ an toàn</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              <List size={18} />
            </button>
            <button 
              onClick={() => setViewMode('calendar')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'calendar' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
            >
              <CalendarIcon size={18} />
            </button>
          </div>
          <button 
            onClick={() => { setFormData({}); setSelectedAsset(null); setIsFormOpen(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
          >
            <Plus size={18} />
            Thêm hạng mục
          </button>
        </div>
      </div>

      {/* Sub-tabs & Search */}
      <div className="px-6 py-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
          {(['pccc', 'atld', 'other'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              {cat === 'pccc' ? 'An toàn PCCC' : cat === 'atld' ? 'ATLĐ & Vệ sinh' : 'Khác'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="Tìm theo mã, tên thiết bị..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs w-64 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
          <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-all border border-slate-200">
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'list' ? (
          <div className="h-full overflow-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 z-10">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Mã điểm</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Tên hạng mục</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Vị trí</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Trạng thái</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Kiểm tra gần nhất</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100">Hạn tiếp theo</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-100 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredAssets.map(asset => (
                  <tr key={asset.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <span className="text-xs font-mono font-bold text-blue-600">{asset.code}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-900">{asset.name}</span>
                        <span className="text-[10px] text-slate-400">{asset.type}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <MapPin size={12} />
                        {asset.location}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase border ${getStatusColor(asset.status)}`}>
                        {asset.status === 'ready' ? 'Sẵn sàng' : asset.status === 'maintenance' ? 'Bảo trì' : 'Nguy hiểm'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600 font-medium">
                      {asset.lastInspectionDate}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <span className={getDueDateStyle(asset.nextInspectionDate)}>
                        {asset.nextInspectionDate}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => { setSelectedAsset(asset); setIsInspectionModalOpen(true); }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                          title="Cập nhật kết quả"
                        >
                          <CheckCircle2 size={16} />
                        </button>
                        <button 
                          onClick={() => { setSelectedAsset(asset); setFormData(asset); setIsFormOpen(true); }}
                          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-full p-6 flex flex-col items-center justify-center bg-slate-50/30">
            <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
                <h3 className="font-black uppercase tracking-widest text-sm">Lịch kiểm định an toàn - Tháng 04/2026</h3>
                <div className="flex items-center gap-2">
                  <button className="p-1.5 hover:bg-white/10 rounded-lg transition-all"><ChevronLeft size={20} /></button>
                  <span className="text-xs font-bold">Tháng 04, 2026</span>
                  <button className="p-1.5 hover:bg-white/10 rounded-lg transition-all"><ChevronRight size={20} /></button>
                </div>
              </div>
              <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => (
                  <div key={d} className="py-3 text-center text-[10px] font-black text-slate-400 uppercase">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 h-[400px]">
                {Array.from({ length: 35 }).map((_, i) => {
                  const day = i - 2; // Offset for April 2026 starting on Wednesday
                  const isToday = day === 6;
                  const hasEvent = assets.some(a => new Date(a.nextInspectionDate).getDate() === day && new Date(a.nextInspectionDate).getMonth() === 3);
                  const event = assets.find(a => new Date(a.nextInspectionDate).getDate() === day && new Date(a.nextInspectionDate).getMonth() === 3);

                  return (
                    <div key={i} className={`border-r border-b border-slate-100 p-2 relative ${day < 1 || day > 30 ? 'bg-slate-50/50' : 'bg-white'}`}>
                      {day > 0 && day <= 30 && (
                        <>
                          <span className={`text-[10px] font-bold ${isToday ? 'bg-blue-600 text-white w-5 h-5 flex items-center justify-center rounded-full' : 'text-slate-400'}`}>
                            {day}
                          </span>
                          {hasEvent && (
                            <div className={`mt-1 p-1 rounded text-[8px] font-black uppercase truncate border ${event?.status === 'danger' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                              {event?.code}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden"
            >
              <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500 rounded-xl">
                    <ShieldAlert size={20} />
                  </div>
                  <h3 className="text-lg font-black tracking-tight uppercase">
                    {selectedAsset ? 'Cập nhật thông tin thiết bị' : 'Thêm hạng mục an toàn mới'}
                  </h3>
                </div>
                <button onClick={() => setIsFormOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                  <XIcon size={24} />
                </button>
              </div>
              <div className="p-6 grid grid-cols-2 gap-6 overflow-y-auto max-h-[70vh]">
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Mã điểm (Duy nhất) *</label>
                    <input 
                      type="text" 
                      value={formData.code || ''}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      disabled={!!selectedAsset}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Tên hạng mục *</label>
                    <input 
                      type="text" 
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Loại thiết bị *</label>
                    <select 
                      value={formData.type || ''}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    >
                      <option value="">Chọn loại...</option>
                      <option value="Bình chữa cháy">Bình chữa cháy</option>
                      <option value="Hệ thống báo cháy">Hệ thống báo cháy</option>
                      <option value="Trụ nước">Trụ nước</option>
                      <option value="Thang thoát hiểm">Thang thoát hiểm</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Chu kỳ (Tháng) *</label>
                      <input 
                        type="number" 
                        value={formData.inspectionCycleMonths || ''}
                        onChange={(e) => setFormData({ ...formData, inspectionCycleMonths: parseInt(e.target.value) })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Phân loại</label>
                      <select 
                        value={formData.category || 'pccc'}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                      >
                        <option value="pccc">An toàn PCCC</option>
                        <option value="atld">ATLĐ & Vệ sinh</option>
                        <option value="other">Khác</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Vị trí lắp đặt</label>
                    <input 
                      type="text" 
                      value={formData.location || ''}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Tọa độ GIS (Chấm trên bản đồ) *</label>
                    <MapPicker 
                      position={formData.coordinates || null} 
                      onPick={(lat, lng) => setFormData({ ...formData, coordinates: { lat, lng } })} 
                    />
                    {formData.coordinates && (
                      <p className="text-[10px] font-mono text-blue-600 mt-1">
                        Lat: {formData.coordinates.lat.toFixed(6)}, Lng: {formData.coordinates.lng.toFixed(6)}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Đơn vị quản lý</label>
                    <input 
                      type="text" 
                      value={formData.managementUnit || ''}
                      onChange={(e) => setFormData({ ...formData, managementUnit: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="px-6 py-2.5 text-slate-600 font-black text-xs uppercase tracking-widest hover:bg-slate-100 rounded-xl transition-all"
                >
                  Hủy
                </button>
                <button 
                  onClick={handleSaveAsset}
                  className="px-8 py-2.5 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg"
                >
                  Lưu thông tin
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Inspection Update Modal */}
      <AnimatePresence>
        {isInspectionModalOpen && selectedAsset && (
          <div className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden"
            >
              <div className="bg-emerald-600 p-6 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-xl">
                    <CheckCircle2 size={20} />
                  </div>
                  <h3 className="text-lg font-black tracking-tight uppercase">Cập nhật kết quả kiểm tra</h3>
                </div>
                <button onClick={() => setIsInspectionModalOpen(false)} className="text-white/60 hover:text-white transition-colors">
                  <XIcon size={24} />
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Thiết bị đang xử lý</p>
                  <p className="text-sm font-bold text-slate-900">{selectedAsset.name}</p>
                  <p className="text-xs font-mono text-blue-600">{selectedAsset.code}</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Tải lên Biên bản kiểm định (PDF) *</label>
                  <div className="relative group">
                    <input 
                      type="file" 
                      accept=".pdf"
                      onChange={(e) => setInspectionFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className={`p-8 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 transition-all ${inspectionFile ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200 group-hover:border-blue-300 group-hover:bg-blue-50/30'}`}>
                      {inspectionFile ? (
                        <>
                          <FileText size={32} className="text-emerald-600" />
                          <div className="text-center">
                            <p className="text-xs font-bold text-emerald-700 truncate max-w-[200px]">{inspectionFile.name}</p>
                            <p className="text-[10px] text-emerald-500">{(inspectionFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                        </>
                      ) : (
                        <>
                          <Upload size={32} className="text-slate-300" />
                          <p className="text-xs font-bold text-slate-500">Kéo thả hoặc Click để chọn file PDF</p>
                          <p className="text-[10px] text-slate-400 italic">Dung lượng tối đa: 10MB</p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                  <Clock size={18} className="text-amber-600 mt-0.5" />
                  <div>
                    <p className="text-[10px] font-black text-amber-900 uppercase mb-1">Tự động gia hạn</p>
                    <p className="text-xs text-amber-700">
                      Hạn tiếp theo sẽ được cộng thêm <b>{selectedAsset.inspectionCycleMonths} tháng</b> kể từ ngày hôm nay.
                    </p>
                  </div>
                </div>

                <button 
                  onClick={handleUpdateInspection}
                  className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2"
                >
                  Xác nhận & Lưu bằng chứng
                  <CheckCircle2 size={18} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const XIcon = ({ size, className }: { size?: number, className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
