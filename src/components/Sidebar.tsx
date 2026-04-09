import React from 'react';
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Factory, 
  Briefcase, 
  FileText, 
  Settings2, 
  Activity, 
  ShieldAlert, 
  MessageSquare, 
  Bot, 
  ScanText, 
  BarChart3, 
  Settings,
  FileSearch,
  TrendingUp,
  History
} from 'lucide-react';
import { ActiveTab } from '../types';
import { useAuth } from '../AuthContext';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard Điều hành', icon: LayoutDashboard },
  { id: 'map', label: 'Bản đồ GIS & Quỹ đất', icon: MapIcon },
  { id: 'industrial_zones', label: 'Khu công nghiệp', icon: Factory },
  { id: 'enterprises', label: 'Doanh nghiệp & Dự án', icon: Briefcase },
  { id: 'legal', label: 'Hồ sơ pháp lý', icon: FileText },
  { id: 'infrastructure', label: 'Hạ tầng kỹ thuật', icon: Settings2 },
  { id: 'environment', label: 'Môi trường & Quan trắc', icon: Activity },
  { id: 'safety', label: 'An toàn & Sự cố', icon: ShieldAlert },
  { id: 'g2b', label: 'Cổng G2B / Ticketing', icon: MessageSquare },
  { id: 'chatbot', label: 'AI Chatbot', icon: Bot },
  { id: 'ai_correction', label: 'Hiệu đính AI', icon: FileSearch },
  { id: 'ocr', label: 'AI OCR Hồ sơ', icon: ScanText },
  { id: 'bi', label: 'Báo cáo & BI ', icon: BarChart3 },
  { id: 'system_admin', label: 'Quản trị hệ thống', icon: Settings },
  { id: 'drafts', label: 'Bản nháp', icon: FileText },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { user, roles } = useAuth();

  const filteredMenuItems = React.useMemo(() => {
    if (!user || !roles) return MENU_ITEMS.filter(item => item.id !== 'drafts');

    const userRole = roles.find(r => r.name === user.role);
    if (!userRole) return MENU_ITEMS.filter(item => item.id !== 'drafts');

    // Super Admin always sees all menu items (except drafts which is handled separately)
    if (user.role === 'Super Admin') return MENU_ITEMS.filter(item => item.id !== 'drafts');

    return MENU_ITEMS.filter(item => {
      if (item.id === 'drafts') return false;
      if (item.id === 'profile' || item.id === 'settings') return true; // Always visible

      const permission = userRole.permissions.find(p => p.module === item.id);
      return permission?.actions.view;
    });
  }, [user, roles]);

  return (
    <div className="w-64 h-full bg-[#0F172A] text-slate-300 flex flex-col shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <Activity className="text-white" size={20} />
        </div>
        <span className="text-xl font-bold text-white tracking-tight">SmartIPM</span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 space-y-1 custom-scrollbar">
        {filteredMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                  : 'hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400'} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-white/5 space-y-1">
        <button
          onClick={() => setActiveTab('drafts')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'drafts' 
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/20' 
              : 'hover:bg-white/5 hover:text-white text-slate-400'
          }`}
        >
          <FileText size={18} />
          Bản nháp hồ sơ
        </button>
        <div className="text-[10px] text-slate-500 font-medium leading-relaxed px-4 pt-2">
          Smart Industrial Park Management<br />
          Version 2.0.0
        </div>
      </div>
    </div>
  );
};
