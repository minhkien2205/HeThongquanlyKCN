import React, { useState } from 'react';
import { IndustrialZone, UserRole } from '../types';
import { Search, FileText, LayoutDashboard, List, Plus, ChevronRight, MapPin, Calendar, Users, Trash2, Edit3, LayoutGrid, AlertCircle } from 'lucide-react';
import { Dashboard } from './Dashboard';
import { motion, AnimatePresence } from 'motion/react';

interface SidePanelProps {
  zones: IndustrialZone[];
  role: UserRole;
  onSelectZone: (zone: IndustrialZone) => void;
  onAddZone: () => void;
  onDeleteZone: (id: string) => void;
  onEditZone: (zone: IndustrialZone) => void;
}

export const SidePanel: React.FC<SidePanelProps> = ({ zones, role, onSelectZone, onAddZone, onDeleteZone, onEditZone }) => {
  const [activeTab, setActiveTab] = useState<'list' | 'report' | 'dashboard'>(role === 'lanh_dao' ? 'dashboard' : 'list');
  const [search, setSearch] = useState('');

  const filteredZones = zones.filter(z => 
    z.ten_kcn.toLowerCase().includes(search.toLowerCase()) || 
    z.huyen_thi_xa.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="w-96 h-full bg-slate-50 border-l border-slate-200 flex flex-col shadow-2xl z-10">
      {/* Header */}
      <div className="p-6 bg-white border-b border-slate-200">
        <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase italic font-serif">
          GIS Industrial Manager
        </h1>
        <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase mt-1">
          Provincial Management System • {role === 'can_bo' ? 'Supervisor Mode' : 'Leader Mode'}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white">
        {role === 'lanh_dao' && (
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-3 flex items-center justify-center gap-2 text-xs font-bold transition-all ${activeTab === 'dashboard' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <LayoutDashboard size={14} />
            DASHBOARD
          </button>
        )}
        <button 
          onClick={() => setActiveTab('list')}
          className={`flex-1 py-3 flex items-center justify-center gap-2 text-xs font-bold transition-all ${activeTab === 'list' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <List size={14} />
          DANH SÁCH
        </button>
        <button 
          onClick={() => setActiveTab('report')}
          className={`flex-1 py-3 flex items-center justify-center gap-2 text-xs font-bold transition-all ${activeTab === 'report' ? 'text-emerald-600 border-b-2 border-emerald-600 bg-emerald-50/30' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <FileText size={14} />
          BÁO CÁO
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && role === 'lanh_dao' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Dashboard zones={zones} />
            </motion.div>
          )}

          {activeTab === 'list' && (
            <motion.div 
              key="list"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-4 space-y-4"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm KCN, địa bàn..."
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {role === 'can_bo' && (
                <button 
                  onClick={onAddZone}
                  className="w-full py-2.5 bg-slate-900 text-white rounded-lg text-xs font-black flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/10"
                >
                  <Plus size={14} />
                  THÊM MỚI KHU CÔNG NGHIỆP
                </button>
              )}

              <div className="space-y-2">
                {filteredZones.map((zone) => (
                  <div 
                    key={zone.id}
                    onClick={() => onSelectZone(zone)}
                    className="group bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-200 hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
                  >
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                      zone.trang_thai === 'trong_nhieu' ? 'bg-emerald-500' : 
                      zone.trang_thai === 'trung_binh' ? 'bg-amber-500' : 'bg-red-500'
                    }`} />
                    
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-600 transition-colors">
                        {zone.ten_kcn}
                      </h4>
                      <ChevronRight size={14} className="text-slate-300 group-hover:text-emerald-400 transition-all group-hover:translate-x-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-y-2 text-[11px]">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin size={12} />
                        <span>{zone.huyen_thi_xa}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <LayoutGrid size={12} />
                        <span>{zone.tong_dien_tich_ha} ha</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Users size={12} />
                        <span>{zone.ds_nha_dau_tu.length} NĐT</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-amber-600 font-bold">
                        <AlertCircle size={12} />
                        <span>Trống: {zone.dien_tich_trong_ha} ha</span>
                      </div>
                    </div>

                    {role === 'can_bo' && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onEditZone(zone); }}
                          className="p-1.5 hover:bg-slate-100 rounded text-slate-600"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onDeleteZone(zone.id); }}
                          className="p-1.5 hover:bg-red-50 rounded text-red-500"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'report' && (
            <motion.div 
              key="report"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                <h3 className="text-lg font-black text-slate-900 italic font-serif">Xuất báo cáo tổng hợp</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Khu vực</label>
                    <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                      <option>Tất cả địa bàn</option>
                      {Array.from(new Set(zones.map(z => z.huyen_thi_xa))).map(d => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 block">Trạng thái lấp đầy</label>
                    <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                      <option>Tất cả trạng thái</option>
                      <option>Trống nhiều (&gt;50%)</option>
                      <option>Trung bình (20-50%)</option>
                      <option>Gần đầy (&lt;20%)</option>
                    </select>
                  </div>
                </div>

                <button className="w-full py-3 bg-emerald-600 text-white rounded-xl text-xs font-black hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2">
                  <FileText size={16} />
                  TẢI BÁO CÁO (PDF/EXCEL)
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <span>REAL-TIME SYNC</span>
        </div>
        <span>LAST UPDATED: {new Date().toLocaleTimeString()}</span>
      </div>
    </div>
  );
};
