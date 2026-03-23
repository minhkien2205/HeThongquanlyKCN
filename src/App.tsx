import React, { useState } from 'react';
import { IndustrialZone, UserRole, ActiveTab, LandPlot } from './types';
import { MOCK_ZONES } from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { MapView } from './components/MapView';
import { IndustrialZonesList } from './components/IndustrialZonesList';
import { IndustrialZoneDetail } from './components/IndustrialZoneDetail';
import { IndustrialZoneForm } from './components/IndustrialZoneForm';
import { motion, AnimatePresence } from 'motion/react';
import { Factory, FileText, AlertCircle, Search, Filter, Download } from 'lucide-react';
import { AuthProvider, useAuth } from './AuthContext';
import { LoginPage } from './LoginPage';
import { MFASetup } from './components/MFASetup';
import { SystemAdmin } from './components/SystemAdmin';
import { ProfilePage } from './components/ProfilePage';
import { SettingsPage } from './components/SettingsPage';

import { DebugTools } from './components/DebugTools';

const AppContent: React.FC = () => {
  const { status, user, logout } = useAuth();
  const [zones, setZones] = useState<IndustrialZone[]>(MOCK_ZONES);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedZoneForMap, setSelectedZoneForMap] = useState<IndustrialZone | null>(null);
  const [selectedPlotForMap, setSelectedPlotForMap] = useState<LandPlot | null>(null);
  const [selectedZoneForDetail, setSelectedZoneForDetail] = useState<IndustrialZone | null>(null);
  const [editingZoneForForm, setEditingZoneForForm] = useState<IndustrialZone | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [forbiddenError, setForbiddenError] = useState<string | null>(null);

  // Simulate direct URL access check
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const zoneId = params.get('zoneId');
    if (zoneId && user) {
      const hasAccess = user.dataScope === 'Toàn hệ thống' || 
                        (Array.isArray(user.dataScope) && (user.dataScope as string[]).includes(zoneId));
      
      if (!hasAccess) {
        setForbiddenError('Bạn không có quyền truy cập dữ liệu của khu vực này');
      } else {
        setForbiddenError(null);
      }
    }
  }, [user]);

  // Filter zones based on user's data scope
  const filteredZones = React.useMemo(() => {
    if (!user) return [];
    if (user.dataScope === 'Toàn hệ thống') return zones;
    if (Array.isArray(user.dataScope)) {
      return zones.filter(zone => (user.dataScope as string[]).includes(zone.id));
    }
    if (user.dataScope === 'Chỉ dữ liệu doanh nghiệp') {
      // For now, assume they see nothing or we need more logic. 
      // Let's assume they see the KCN they are associated with if we had that data.
      // For the sake of the demo, let's say they see no zones in the general list/map
      // unless we specifically assign them one.
      return [];
    }
    return [];
  }, [user, zones]);

  if (user?.mfaSetupRequired) {
    return <MFASetup />;
  }

  if (status === 'unauthenticated') {
    return <LoginPage />;
  }

  const renderContent = () => {
    if (forbiddenError) {
      return (
        <div className="flex flex-col items-center justify-center h-full bg-slate-50 p-8">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center text-red-600 mb-6">
            <AlertCircle size={48} />
          </div>
          <h2 className="text-4xl font-black text-slate-900 mb-2 font-serif italic tracking-tighter">403 Forbidden</h2>
          <p className="text-slate-500 text-lg font-medium text-center max-w-md">
            {forbiddenError}
          </p>
          <button 
            onClick={() => {
              const url = new URL(window.location.href);
              url.searchParams.delete('zoneId');
              window.history.replaceState({}, '', url.toString());
              setForbiddenError(null);
            }}
            className="mt-8 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-slate-800 transition-all shadow-xl"
          >
            Quay lại Trang chủ
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'map':
        const mapRole = (user?.role === 'Super Admin' || user?.role === 'Admin' || user?.role === 'Quản trị viên' || user?.role === 'Chuyên viên') ? 'can_bo' : 'lanh_dao';
        return (
          <MapView 
            zones={filteredZones} 
            role={mapRole} 
            onUpdateZones={setZones} 
            initialSelectedZone={selectedZoneForMap}
            initialSelectedPlot={selectedPlotForMap}
            onClearSelection={() => {
              setSelectedZoneForMap(null);
              setSelectedPlotForMap(null);
            }}
          />
        );
      case 'industrial_zones':
      case 'drafts':
        const listRole = (user?.role === 'Super Admin' || user?.role === 'Admin' || user?.role === 'Quản trị viên' || user?.role === 'Chuyên viên') ? 'can_bo' : 'lanh_dao';
        
        if (selectedZoneForDetail) {
          return (
            <IndustrialZoneDetail 
              zone={selectedZoneForDetail}
              role={listRole}
              onBack={() => setSelectedZoneForDetail(null)}
              onEdit={(zone) => {
                setEditingZoneForForm(zone);
                setIsFormOpen(true);
              }}
              onViewOnMap={(target) => {
                if ('ten_kcn' in target) {
                  setSelectedZoneForMap(target as IndustrialZone);
                  setSelectedPlotForMap(null);
                } else {
                  setSelectedPlotForMap(target as LandPlot);
                  // Also find the zone for context if needed, but MapView can handle plot directly
                  const zone = zones.find(z => z.id === (target as LandPlot).zoneId);
                  if (zone) setSelectedZoneForMap(zone);
                }
                setActiveTab('map');
              }}
            />
          );
        }

        return (
          <>
            <IndustrialZonesList 
              zones={zones} 
              role={listRole}
              showDraftsOnly={activeTab === 'drafts'}
              onViewOnMap={(zone) => {
                setSelectedZoneForMap(zone);
                setActiveTab('map');
              }}
              onViewDetail={(zone) => {
                setSelectedZoneForDetail(zone);
              }}
              onEdit={(zone) => {
                setEditingZoneForForm(zone);
                setIsFormOpen(true);
              }}
              onDelete={(zone) => {
                // Check for sub-data as per BA Note
                const hasSubData = true; // Mock check
                if (hasSubData) {
                  alert(`Không thể xóa KCN đang có dữ liệu thực thể phụ thuộc. Vui lòng chuyển trạng thái các thực thể con trước.`);
                } else {
                  if (confirm(`Bạn có chắc chắn muốn xóa KCN ${zone.ten_kcn}?`)) {
                    setZones(zones.filter(z => z.id !== zone.id));
                  }
                }
              }}
              onAdd={() => {
                setEditingZoneForForm(null);
                setIsFormOpen(true);
              }}
            />
            <AnimatePresence>
              {isFormOpen && (
                <IndustrialZoneForm 
                  zone={editingZoneForForm}
                  onCancel={() => setIsFormOpen(false)}
                  onSave={(updatedZone) => {
                    if (editingZoneForForm) {
                      setZones(zones.map(z => z.id === updatedZone.id ? updatedZone : z));
                      if (selectedZoneForDetail?.id === updatedZone.id) {
                        setSelectedZoneForDetail(updatedZone);
                      }
                    } else {
                      setZones([...zones, updatedZone]);
                    }
                    setIsFormOpen(false);
                    // Mock Audit Log
                    console.log('Audit Log:', {
                      user: user?.email,
                      time: new Date().toISOString(),
                      action: editingZoneForForm ? 'UPDATE' : 'CREATE',
                      target: updatedZone.ten_kcn
                    });
                  }}
                />
              )}
            </AnimatePresence>
          </>
        );
      case 'system_admin':
        return <SystemAdmin />;
      case 'profile':
        return <ProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
              <FileText size={32} />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">Tính năng đang phát triển</h3>
              <p className="text-sm">Phân hệ {activeTab} sẽ sớm được cập nhật trong phiên bản tiếp theo.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar onNavigate={(tab) => setActiveTab(tab)} />
        
        <main className="flex-1 overflow-y-auto relative bg-slate-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <DebugTools />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

