import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Flame, 
  Users, 
  MapPin, 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Activity,
  ChevronRight,
  Clock,
  ExternalLink,
  Plus,
  WifiOff,
  RefreshCw,
  LayoutDashboard,
  Map as MapIcon,
  ClipboardList,
  AlertOctagon,
  BookOpen,
  FileText
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  Legend
} from 'recharts';
import { useAuth } from '../AuthContext';
import { 
  MOCK_SAFETY_KPIS, 
  MOCK_EMERGENCY_INCIDENTS, 
  MOCK_INCIDENT_TRENDS, 
  MOCK_INCIDENT_BY_CATEGORY 
} from '../data/monitoringData';
import { SafetyKPI, EmergencyIncident, IndustrialZone, User } from '../types';
import { toast } from 'sonner';
import { SafetyMap } from './SafetyMap';
import { SafetyPrevention } from './SafetyPrevention';
import { SafetyIncidents } from './SafetyIncidents';
import { SafetyTraining } from './SafetyTraining';
import { SafetyReports } from './SafetyReports';

// --- Sub-components ---

const KPICard: React.FC<{ kpi: SafetyKPI; onClick: () => void }> = ({ kpi, onClick }) => {
  const Icon = {
    Shield,
    CheckCircle,
    AlertTriangle,
    Flame,
    Users,
    MapPin
  }[kpi.icon] || Shield;

  const TrendIcon = kpi.trend === 'up' ? TrendingUp : kpi.trend === 'down' ? TrendingDown : Minus;
  const trendColor = kpi.trend === 'up' ? 'text-emerald-600' : kpi.trend === 'down' ? 'text-red-600' : 'text-slate-400';

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      onClick={onClick}
      className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm cursor-pointer hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-${kpi.color}-50 text-${kpi.color}-600 group-hover:scale-110 transition-transform`}>
          <Icon size={24} />
        </div>
        <div className={`flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-50 border border-slate-100 ${trendColor}`}>
          <TrendIcon size={12} />
          {kpi.trendValue}
        </div>
      </div>
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{kpi.label}</p>
        <div className="flex items-baseline gap-1">
          <h3 className="text-2xl font-black text-slate-900">{kpi.value.toLocaleString()}</h3>
          <span className="text-xs font-bold text-slate-400">{kpi.unit}</span>
        </div>
      </div>
    </motion.div>
  );
};

const EmergencyIncidentCard: React.FC<{ 
  incident: EmergencyIncident; 
  onLocate: (id: string) => void;
  isNew?: boolean;
}> = ({ incident, onLocate, isNew }) => {
  const severityColors = {
    critical: 'bg-red-600 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-yellow-500 text-slate-900',
    low: 'bg-blue-500 text-white'
  };

  const typeIcons = {
    fire: Flame,
    accident: AlertOctagon,
    leak: Activity,
    other: AlertTriangle
  };

  const Icon = typeIcons[incident.type] || AlertTriangle;

  return (
    <motion.div
      initial={isNew ? { x: -20, opacity: 0 } : false}
      animate={{ x: 0, opacity: 1 }}
      className={`p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-200 transition-all group relative overflow-hidden ${isNew ? 'ring-2 ring-red-500 ring-offset-2' : ''}`}
    >
      {isNew && (
        <div className="absolute top-0 right-0">
          <div className="bg-red-500 text-white text-[8px] font-black px-2 py-0.5 rounded-bl-lg animate-pulse">
            MỚI
          </div>
        </div>
      )}
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-lg ${severityColors[incident.severity]} shrink-0`}>
          <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h4 className="text-sm font-black text-slate-900 truncate">{incident.title}</h4>
            <span className="text-[10px] font-bold text-slate-400">
              {new Date(incident.timestamp).toLocaleTimeString('vi-VN')}
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-3 flex items-center gap-1">
            <MapPin size={12} />
            {incident.location} • <span className="font-bold">{incident.enterpriseName}</span>
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${severityColors[incident.severity]}`}>
                {incident.severity}
              </span>
              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded uppercase">
                {incident.status}
              </span>
            </div>
            <button 
              onClick={() => onLocate(incident.id)}
              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
              title="Xem trên bản đồ"
            >
              <MapIcon size={14} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// --- Main Module ---

export const SafetyModule: React.FC<{ zones: IndustrialZone[] }> = ({ zones }) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'map' | 'prevention' | 'incidents' | 'training' | 'reports'>('overview');
  const [incidents, setIncidents] = useState<EmergencyIncident[]>(MOCK_EMERGENCY_INCIDENTS);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(true);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [newIncidentIds, setNewIncidentIds] = useState<Set<string>>(new Set());

  const isAdmin = user?.role === 'admin' || user?.role === 'lanh_dao' || user?.role === 'can_bo';

  const filteredKPIs = useMemo(() => {
    return MOCK_SAFETY_KPIS.filter(kpi => {
      if (kpi.isSensitive && !isAdmin) return false;
      return true;
    });
  }, [isAdmin]);

  // Simulate WebSocket for Emergency Incidents
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      if (Math.random() > 0.8) { // 20% chance of new incident
        const types: ('fire' | 'accident' | 'leak')[] = ['fire', 'accident', 'leak'];
        const severities: ('critical' | 'high' | 'medium')[] = ['critical', 'high', 'medium'];
        
        const newIncident: EmergencyIncident = {
          id: `emg-${Date.now()}`,
          title: `Sự cố khẩn cấp: ${['Cháy nổ', 'Tai nạn lao động', 'Rò rỉ khí gas'][Math.floor(Math.random() * 3)]}`,
          description: 'Cảnh báo tự động từ hệ thống giám sát thông minh.',
          type: types[Math.floor(Math.random() * 3)],
          severity: severities[Math.floor(Math.random() * 3)],
          status: 'Mới',
          timestamp: new Date().toISOString(),
          location: `Lô ${['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)]}${Math.floor(Math.random() * 20) + 1}, KCN VSIP 1`,
          coordinates: { lat: 10.9333 + (Math.random() - 0.5) * 0.01, lng: 106.7000 + (Math.random() - 0.5) * 0.01 },
          enterpriseId: `ent-${Math.floor(Math.random() * 10)}`,
          enterpriseName: `Công ty ${['Alpha', 'Beta', 'Gamma', 'Delta'][Math.floor(Math.random() * 4)]}`,
          slaDeadline: new Date(Date.now() + 3600000).toISOString(),
          timeline: [
            { id: 't1', status: 'Mới', timestamp: new Date().toISOString(), note: 'Hệ thống tự động phát hiện sự cố', userName: 'Hệ thống AI' }
          ]
        };

        setIncidents(prev => [newIncident, ...prev.slice(0, 9)]);
        setNewIncidentIds(prev => new Set([...prev, newIncident.id]));
        
        toast.error(`CẢNH BÁO KHẨN CẤP: ${newIncident.title}`, {
          description: `Vị trí: ${newIncident.location}. Mức độ: ${newIncident.severity.toUpperCase()}`,
          duration: 10000
        });

        // Remove "new" highlight after 10s
        setTimeout(() => {
          setNewIncidentIds(prev => {
            const next = new Set(prev);
            next.delete(newIncident.id);
            return next;
          });
        }, 10000);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [isConnected]);

  // Simulate Connection Loss & Auto-reconnect
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.95 && isConnected) {
        setIsConnected(false);
        toast.warning('Mất kết nối thời gian thực', {
          description: 'Đang thử kết nối lại...',
          duration: 0
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [isConnected]);

  useEffect(() => {
    if (!isConnected && !isReconnecting) {
      setIsReconnecting(true);
      const timer = setTimeout(() => {
        setIsConnected(true);
        setIsReconnecting(false);
        toast.dismiss();
        toast.success('Đã khôi phục kết nối thời gian thực');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isConnected, isReconnecting]);

  const handleKPIClick = (status?: string) => {
    setActiveTab('incidents');
    // In real app, we would push state to URL or use a global filter
    console.log('DRILL DOWN TO INCIDENTS:', { status });
  };

  const handleLocateOnMap = (incidentOrId: string | EmergencyIncident) => {
    const id = typeof incidentOrId === 'string' ? incidentOrId : incidentOrId.id;
    const title = typeof incidentOrId === 'string' ? 'sự cố' : incidentOrId.title;
    setSelectedIncidentId(id);
    setActiveTab('map');
    toast.info(`Đang chuyển tới vị trí ${title}...`);
  };

  const handleReportIncident = (newIncident: Partial<EmergencyIncident>) => {
    setIncidents(prev => [newIncident as EmergencyIncident, ...prev]);
    // Simulate push notification to mobile app
    console.log('PUSH NOTIFICATION:', {
      title: 'ĐIỀU ĐỘNG THANH TRA HIỆN TRƯỜNG',
      body: `Sự cố mới: ${newIncident.title}. Vị trí: ${newIncident.location}`,
      deepLink: `safety-app://incident/${newIncident.id}`
    });
  };

  const handleDrillDown = (id: string) => {
    setActiveTab('incidents');
    setSelectedIncidentId(id);
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {filteredKPIs.length > 0 ? (
          filteredKPIs.map(kpi => (
            <KPICard 
              key={kpi.id} 
              kpi={kpi} 
              onClick={() => handleKPIClick(kpi.id === 'kpi-3' ? 'open' : undefined)} 
            />
          ))
        ) : (
          <div className="col-span-full bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center">
            <div className="flex flex-col items-center gap-3">
              <Shield size={48} className="text-slate-300" />
              <h3 className="text-lg font-bold text-slate-500">Chưa có dữ liệu an toàn</h3>
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all">
                <Plus size={16} />
                Thêm hạng mục an toàn
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Charts Section */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-slate-900 flex items-center gap-2">
                <TrendingUp size={18} className="text-blue-600" />
                XU HƯỚNG SỰ CỐ THEO THÁNG
              </h3>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button className="px-3 py-1 text-[10px] font-black bg-white text-blue-600 rounded-md shadow-sm">6 THÁNG</button>
                <button className="px-3 py-1 text-[10px] font-black text-slate-500 hover:text-slate-700">1 NĂM</button>
              </div>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={MOCK_INCIDENT_TRENDS}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#3b82f6" 
                    strokeWidth={4} 
                    dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-slate-900 flex items-center gap-2">
                <Activity size={18} className="text-orange-600" />
                PHÂN LOẠI SỰ CỐ THEO NHÓM
              </h3>
            </div>
            <div className="h-[300px] flex items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={MOCK_INCIDENT_BY_CATEGORY}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {MOCK_INCIDENT_BY_CATEGORY.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="middle" align="right" layout="vertical" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Real-time Incident Feed */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-red-600" />
              <h3 className="text-xs font-black text-slate-900">SỰ CỐ KHẨN CẤP GẦN ĐÂY</h3>
            </div>
            <div className="flex items-center gap-2">
              {!isConnected && (
                <div className="flex items-center gap-1 text-[10px] font-bold text-orange-600 animate-pulse">
                  <WifiOff size={12} />
                  MẤT KẾT NỐI
                </div>
              )}
              <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                LIVE
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[700px]">
            <AnimatePresence initial={false}>
              {incidents.map(incident => (
                <EmergencyIncidentCard 
                  key={incident.id} 
                  incident={incident} 
                  onLocate={handleLocateOnMap}
                  isNew={newIncidentIds.has(incident.id)}
                />
              ))}
            </AnimatePresence>
            {incidents.length === 0 && (
              <div className="py-12 text-center text-slate-400">
                <CheckCircle size={32} className="mx-auto mb-2 opacity-20" />
                <p className="text-xs italic">Chưa ghi nhận sự cố khẩn cấp nào</p>
              </div>
            )}
          </div>
          <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
            <button 
              onClick={() => setActiveTab('incidents')}
              className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest flex items-center justify-center gap-1 mx-auto"
            >
              Xem tất cả sự cố
              <ChevronRight size={12} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-red-100 text-red-600 rounded-xl">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight font-verdana not-italic">An toàn & Sự cố</h1>
            <p className="text-xs text-slate-500 font-medium">Giám sát rủi ro và ứng phó khẩn cấp thời gian thực</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <LayoutDashboard size={16} />
            A1. Tổng quan
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'map' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <MapIcon size={16} />
            A2. Bản đồ an toàn
          </button>
          <button 
            onClick={() => setActiveTab('prevention')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'prevention' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <ClipboardList size={16} />
            A3. Quản lý phòng ngừa
          </button>
          <button 
            onClick={() => setActiveTab('incidents')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'incidents' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <AlertTriangle size={16} />
            A4. Nhật ký sự cố
          </button>
          <button 
            onClick={() => setActiveTab('training')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'training' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <BookOpen size={16} />
            A5. Kế hoạch & Huấn luyện
          </button>
          <button 
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'reports' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <FileText size={16} />
            A6. Báo cáo
          </button>
        </div>
      </div>

      {/* Connection Status Banner */}
      {!isConnected && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="bg-orange-500 text-white px-6 py-2 flex items-center justify-center gap-3 text-xs font-bold"
        >
          <RefreshCw size={14} className="animate-spin" />
          MẤT KẾT NỐI THỜI GIAN THỰC - ĐANG THỬ KẾT NỐI LẠI...
        </motion.div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'overview' ? (
          <div className="h-full overflow-y-auto p-6">
            {renderOverview()}
          </div>
        ) : activeTab === 'map' ? (
          <div className="h-full p-6">
            <SafetyMap 
              user={user}
              zones={zones}
              incidents={incidents}
              selectedIncidentId={selectedIncidentId}
              onReportIncident={handleReportIncident}
              onDrillDown={handleDrillDown}
            />
          </div>
        ) : activeTab === 'prevention' ? (
          <div className="h-full p-6">
            <SafetyPrevention user={user} />
          </div>
        ) : activeTab === 'incidents' ? (
          <div className="h-full p-6">
            <SafetyIncidents user={user} onLocate={handleLocateOnMap} />
          </div>
        ) : activeTab === 'training' ? (
          <div className="h-full p-6">
            <SafetyTraining user={user} />
          </div>
        ) : activeTab === 'reports' ? (
          <div className="h-full p-6">
            <SafetyReports user={user} />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default SafetyModule;
