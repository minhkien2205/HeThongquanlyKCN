import React, { useState } from 'react';
import { LayoutDashboard, Map as MapIcon, Database, Wrench, FileText } from 'lucide-react';
import { InfrastructureDashboard } from './InfrastructureDashboard';
import { InfrastructureMap } from './InfrastructureMap';
import { AssetInventory, InfrastructureAsset, MOCK_ASSETS } from './AssetInventory';
import { MaintenanceTickets } from './MaintenanceTickets';
import { InfrastructureReports } from './InfrastructureReports';
import { AssetForm } from './AssetForm';
import { AssetDetail } from './AssetDetail';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../AuthContext';

type InfrastructureTab = 'dashboard' | 'map' | 'inventory' | 'maintenance' | 'reports';

export const InfrastructureModule: React.FC = () => {
  const { user } = useAuth();
  const [activeSubTab, setActiveSubTab] = useState<InfrastructureTab>('dashboard');
  const [selectedAsset, setSelectedAsset] = useState<InfrastructureAsset | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<InfrastructureAsset | null>(null);

  const currentZone = Array.isArray(user?.dataScope) ? user.dataScope[0] : 'KCN Yên Phong';

  const handleViewDetail = (asset: InfrastructureAsset) => {
    setSelectedAsset(asset);
  };

  const handleViewDetailById = (assetId: string) => {
    const asset = MOCK_ASSETS.find(a => a.id === assetId);
    if (asset) {
      setSelectedAsset(asset);
    }
  };

  const handleEditAsset = (asset: InfrastructureAsset) => {
    setEditingAsset(asset.id ? asset : null);
    setIsFormOpen(true);
  };

  const handleSaveAsset = (assetData: Partial<InfrastructureAsset>) => {
    // In real app, this would be an API call
    console.log('Saving asset:', assetData);
    setIsFormOpen(false);
  };

  if (selectedAsset) {
    return <AssetDetail asset={selectedAsset} onBack={() => setSelectedAsset(null)} />;
  }

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Sub-navigation Header */}
      <div className="bg-white border-b border-slate-100 px-8 py-4 flex items-center justify-between shrink-0 z-10">
        <div className="flex items-center gap-8">
          <div className="flex flex-col mr-4">
            <h1 className="text-[30px] font-bold text-slate-900 tracking-tight leading-none font-verdana not-italic">Hạ tầng Kỹ thuật</h1>
            <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest mt-1">{currentZone}</p>
          </div>
          <button 
            onClick={() => setActiveSubTab('dashboard')}
            className={`flex items-center gap-2.5 pb-2 border-b-2 transition-all text-sm font-black tracking-tight ${
              activeSubTab === 'dashboard' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <LayoutDashboard size={18} />
            TỔNG QUAN
          </button>
          <button 
            onClick={() => setActiveSubTab('map')}
            className={`flex items-center gap-2.5 pb-2 border-b-2 transition-all text-sm font-black tracking-tight ${
              activeSubTab === 'map' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <MapIcon size={18} />
            BẢN ĐỒ HẠ TẦNG
          </button>
          <button 
            onClick={() => setActiveSubTab('inventory')}
            className={`flex items-center gap-2.5 pb-2 border-b-2 transition-all text-sm font-black tracking-tight ${
              activeSubTab === 'inventory' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Database size={18} />
            DANH MỤC TÀI SẢN
          </button>
          <button 
            onClick={() => setActiveSubTab('maintenance')}
            className={`flex items-center gap-2.5 pb-2 border-b-2 transition-all text-sm font-black tracking-tight ${
              activeSubTab === 'maintenance' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <Wrench size={18} />
            BẢO TRÌ VÀ SỰ CỐ
          </button>
          <button 
            onClick={() => setActiveSubTab('reports')}
            className={`flex items-center gap-2.5 pb-2 border-b-2 transition-all text-sm font-black tracking-tight ${
              activeSubTab === 'reports' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <FileText size={18} />
            BÁO CÁO
          </button>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="h-8 w-px bg-slate-100 mx-2" />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Hệ thống trực tuyến</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait">
          {activeSubTab === 'dashboard' ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-y-auto custom-scrollbar"
            >
              <InfrastructureDashboard onViewAsset={handleViewDetailById} />
            </motion.div>
          ) : activeSubTab === 'map' ? (
            <motion.div
              key="map"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <InfrastructureMap onViewAsset={handleViewDetailById} />
            </motion.div>
          ) : activeSubTab === 'inventory' ? (
            <motion.div
              key="inventory"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-y-auto custom-scrollbar"
            >
              <AssetInventory 
                onViewDetail={handleViewDetail}
                onEdit={handleEditAsset}
              />
            </motion.div>
          ) : activeSubTab === 'maintenance' ? (
            <motion.div
              key="maintenance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-hidden"
            >
              <MaintenanceTickets onGoToMap={() => setActiveSubTab('map')} />
            </motion.div>
          ) : (
            <motion.div
              key="reports"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="h-full overflow-y-auto custom-scrollbar"
            >
              <InfrastructureReports />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Asset Form Drawer */}
      <AssetForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        asset={editingAsset}
        onSave={handleSaveAsset}
      />
    </div>
  );
};
