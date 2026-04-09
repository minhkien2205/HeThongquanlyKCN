import React, { useState } from 'react';
import { IndustrialZone, UserRole, ActiveTab, LandPlot, OCRRecord } from './types';
import { MOCK_ZONES } from './data/mockData';
import G2BEnterprisePortal from './components/G2BEnterprisePortal';
import G2BAdminPortal from './components/G2BAdminPortal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { MapView } from './components/MapView';
import { IndustrialZonesList } from './components/IndustrialZonesList';
import { IndustrialZoneDetail } from './components/IndustrialZoneDetail';
import { IndustrialZoneForm } from './components/IndustrialZoneForm';
import { motion, AnimatePresence } from 'motion/react';
import { Factory, FileText, AlertCircle, Search, Filter, Download, Trash2, X, FileSearch } from 'lucide-react';
import { AuthProvider, useAuth } from './AuthContext';
import { ConfigProvider } from './ConfigContext';
import { LoginPage } from './LoginPage';
import { MFASetup } from './components/MFASetup';
import { SystemAdmin } from './components/SystemAdmin';
import { ProfilePage } from './components/ProfilePage';
import { SettingsPage } from './components/SettingsPage';
import { EnterpriseList } from './components/EnterpriseList';
import { EnterpriseDetail } from './components/EnterpriseDetail';
import { EnterpriseProjectModule } from './components/EnterpriseProjectModule';
import { ProjectList } from './components/ProjectList';
import { LegalRecords } from './components/LegalRecords';
import { AIOCRRecords } from './components/AIOCRRecords';
import { AIOCRChat } from './components/AIOCRChat';
import { AIOCRVerification } from './components/AIOCRVerification';
import { AIAnalyticsModal } from './components/AIAnalyticsModal';
import { AIKnowledgeCorrectionQueue } from './components/AIKnowledgeCorrection.tsx';
import { InfrastructureModule } from './components/InfrastructureModule';
import { EnvironmentModule } from './components/EnvironmentModule';
import { SafetyModule } from './components/SafetyModule';
import { DashboardBI } from './components/DashboardBI';
import { Toaster, toast } from 'sonner';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { SSOCallback } from './components/SSOCallback';
import { SSOExternalMock } from './components/SSOExternalMock';

import { DebugTools } from './components/DebugTools';
import { Enterprise } from './types';

const AppContent: React.FC = () => {
  const { status, user, logout, roles, hasPermission } = useAuth();
  const [zones, setZones] = useState<IndustrialZone[]>(MOCK_ZONES);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [selectedZoneForMap, setSelectedZoneForMap] = useState<IndustrialZone | null>(null);
  const [selectedPlotForMap, setSelectedPlotForMap] = useState<LandPlot | null>(null);
  const [selectedZoneForDetail, setSelectedZoneForDetail] = useState<IndustrialZone | null>(null);
  const [editingZoneForForm, setEditingZoneForForm] = useState<IndustrialZone | null>(null);
  const [selectedEnterprise, setSelectedEnterprise] = useState<Enterprise | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [forbiddenError, setForbiddenError] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<IndustrialZone | null>(null);

  // Check module access based on permissions
  React.useEffect(() => {
    if (!user || !roles) return;

    const userRole = roles.find(r => r.name === user.role);
    if (!userRole) return;

    // These tabs are always accessible
    if (['profile', 'settings', 'drafts'].includes(activeTab)) {
      setForbiddenError(null);
      return;
    }

    // Super Admin always has all permissions
    if (user.role === 'Super Admin') {
      setForbiddenError(null);
      return;
    }

    const permission = userRole.permissions.find(p => p.module === activeTab);
    if (permission && !permission.actions.view) {
      setForbiddenError('Bạn không có quyền truy cập vào chức năng này');
    } else {
      setForbiddenError(null);
    }
  }, [activeTab, user, roles]);

  // Simulate direct URL access check for data scope
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const zoneId = params.get('zoneId');
    if (zoneId && user) {
      const hasAccess = user.dataScope === 'Toàn hệ thống' || 
                        (Array.isArray(user.dataScope) && (user.dataScope as string[]).includes(zoneId));
      
      if (!hasAccess) {
        setForbiddenError('Bạn không có quyền truy cập dữ liệu của khu vực này');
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

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSelectedEnterprise(null);
    setSelectedZoneForDetail(null);
  };

  const handleDeleteZone = (zone: IndustrialZone) => {
    setZones(zones.filter(z => z.id !== zone.id));
    setDeleteConfirmation(null);
    toast.success(`Đã xóa khu công nghiệp ${zone.ten_kcn} thành công`);
  };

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
        return <Dashboard onNavigate={handleTabChange} />;
      case 'legal':
        return <LegalRecords />;
      case 'ocr':
        return <AIOCRRecords />;
      case 'map':
        const mapRole = hasPermission('map', 'edit') ? 'can_bo' : 'lanh_dao';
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
        const listRole = (hasPermission('industrial_zones', 'edit') || hasPermission('industrial_zones', 'create')) ? 'can_bo' : 'lanh_dao';
        
        return (
          <>
            {selectedZoneForDetail ? (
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
                    const zone = zones.find(z => z.id === (target as LandPlot).zoneId);
                    if (zone) setSelectedZoneForMap(zone);
                  }
                  setActiveTab('map');
                }}
                onViewEnterprise={(enterprise) => {
                  setSelectedEnterprise(enterprise);
                  setActiveTab('enterprises');
                }}
              />
            ) : (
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
                  const hasSubData = zone.enterprises && zone.enterprises.length > 0;
                  if (hasSubData) {
                    toast.error(`Không thể xóa KCN đang có dữ liệu thực thể phụ thuộc. Vui lòng chuyển trạng thái các thực thể con trước.`);
                  } else {
                    setDeleteConfirmation(zone);
                  }
                }}
                onAdd={() => {
                  setEditingZoneForForm(null);
                  setIsFormOpen(true);
                }}
              />
            )}

            <AnimatePresence>
              {isFormOpen && (
                <IndustrialZoneForm 
                  zone={editingZoneForForm}
                  onCancel={() => setIsFormOpen(false)}
                  onSave={(updatedZone) => {
                    try {
                      if (editingZoneForForm) {
                        setZones(zones.map(z => z.id === updatedZone.id ? updatedZone : z));
                        if (selectedZoneForDetail?.id === updatedZone.id) {
                          setSelectedZoneForDetail(updatedZone);
                        }
                        toast.success(`Đã cập nhật khu công nghiệp ${updatedZone.ten_kcn} thành công`);
                      } else {
                        setZones([...zones, updatedZone]);
                        toast.success(`Đã thêm mới khu công nghiệp ${updatedZone.ten_kcn} thành công`);
                      }
                      setIsFormOpen(false);
                      // Mock Audit Log
                      console.log('Audit Log:', {
                        user: user?.email,
                        time: new Date().toISOString(),
                        action: editingZoneForForm ? 'UPDATE' : 'CREATE',
                        target: updatedZone.ten_kcn
                      });
                    } catch (err) {
                      toast.error('Có lỗi xảy ra khi lưu thông tin. Vui lòng thử lại.');
                    }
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
                          <h3 className="text-xl font-black text-slate-900 tracking-tight">Xác nhận xóa</h3>
                          <p className="text-sm text-slate-500">Hành động này không thể hoàn tác.</p>
                        </div>
                      </div>
                      <p className="text-slate-600 mb-8">
                        Bạn có chắc chắn muốn xóa khu công nghiệp <span className="font-bold text-slate-900">{deleteConfirmation.ten_kcn}</span>? 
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
                          onClick={() => handleDeleteZone(deleteConfirmation)}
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
          </>
        );
      case 'g2b':
        if (user?.role === 'Doanh nghiệp thứ cấp') {
          return <G2BEnterprisePortal />;
        }
        return <G2BAdminPortal />;
      case 'chatbot':
        return <AIOCRChat />;
      case 'ai_analytics':
        return <AIAnalyticsModal isOpen={true} onClose={() => setActiveTab('dashboard')} />;
      case 'ai_correction':
        return <AIKnowledgeCorrectionQueue />;
      case 'enterprises':
        if (selectedEnterprise) {
          return (
            <EnterpriseDetail 
              enterprise={selectedEnterprise} 
              onBack={() => setSelectedEnterprise(null)} 
              onViewOnMap={(target) => {
                if ('ten_kcn' in target) {
                  setSelectedZoneForMap(target as IndustrialZone);
                  setSelectedPlotForMap(null);
                } else {
                  setSelectedPlotForMap(target as LandPlot);
                  const zone = zones.find(z => z.id === (target as LandPlot).zoneId);
                  if (zone) setSelectedZoneForMap(zone);
                }
                setActiveTab('map');
              }}
              onViewZone={(zone) => {
                setSelectedZoneForDetail(zone);
                setActiveTab('industrial_zones');
              }}
            />
          );
        }
        return (
          <EnterpriseProjectModule 
            onViewEnterpriseDetail={setSelectedEnterprise} 
            onViewZoneDetail={(zone) => {
              setSelectedZoneForDetail(zone);
              setActiveTab('industrial_zones');
            }}
          />
        );
      case 'infrastructure':
        return <InfrastructureModule />;
      case 'environment':
        return <EnvironmentModule />;
      case 'safety':
        return <SafetyModule zones={filteredZones} />;
      case 'bi':
        return (
          <DashboardBI 
            onNavigate={handleTabChange}
            onViewOnMap={(target) => {
              if ('ten_kcn' in target) {
                setSelectedZoneForMap(target as IndustrialZone);
                setSelectedPlotForMap(null);
              } else {
                setSelectedPlotForMap(target as LandPlot);
                const zone = zones.find(z => z.id === (target as LandPlot).zoneId);
                if (zone) setSelectedZoneForMap(zone);
              }
              setActiveTab('map');
            }}
          />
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
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar onNavigate={handleTabChange} />
        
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
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ConfigProvider>
        <AuthProvider>
          <Routes>
            <Route path="/auth/callback" element={<SSOCallback />} />
            <Route path="/mock-iam" element={<SSOExternalMock />} />
            <Route path="*" element={<AppContent />} />
          </Routes>
        </AuthProvider>
      </ConfigProvider>
    </BrowserRouter>
  );
}

