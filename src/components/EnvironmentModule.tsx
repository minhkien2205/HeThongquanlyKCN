import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Activity, 
  ShieldCheck, 
  Database, 
  HardDrive, 
  AlertCircle, 
  ChevronRight, 
  Clock, 
  FileJson, 
  Copy, 
  CheckCircle2, 
  Radio, 
  Droplets, 
  Wind,
  Filter,
  RefreshCw
} from 'lucide-react';
import { MonitoringStation, InfrastructureStatus, RawPayloadLog, ThresholdConfig, EnvironmentalIncident, IncidentAuditLog } from '../types';
import { MOCK_STATIONS, MOCK_INFRA_STATUS, MOCK_PAYLOAD_LOGS, MOCK_THRESHOLDS, generateHistoricalData, MOCK_INCIDENTS } from '../data/monitoringData';
import { toast } from 'sonner';
import { useAuth } from '../AuthContext';
import { MapPin, CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';

import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  Legend
} from 'recharts';

// --- Sub-components ---

const StatCard: React.FC<{
  label: string;
  value: number | null | undefined;
  unit: string;
  threshold: { min: number; max: number };
  color: string;
  isRealtime?: boolean;
}> = ({ label, value, unit, threshold, color, isRealtime }) => {
  const isExceeded = value !== null && value !== undefined && (value < threshold.min || value > threshold.max);
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white p-5 rounded-2xl border transition-all ${isExceeded ? 'border-red-500 shadow-lg shadow-red-100 ring-1 ring-red-500' : 'border-slate-200 shadow-sm'}`}
    >
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</p>
        {isRealtime && (
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[8px] font-black text-emerald-600 uppercase">Real-time</span>
          </div>
        )}
      </div>
      
      <div className="flex items-baseline gap-1">
        <span className={`text-3xl font-black ${isExceeded ? 'text-red-600' : color}`}>
          {value === null || value === undefined ? 'N/A' : value.toFixed(1)}
        </span>
        <span className="text-sm font-bold text-slate-400">{unit}</span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="text-[10px] text-slate-400 font-medium">
          Ngưỡng: {threshold.min} - {threshold.max}
        </div>
        {isExceeded && (
          <span className="text-[10px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded uppercase animate-bounce">
            Vượt ngưỡng
          </span>
        )}
      </div>
    </motion.div>
  );
};

const StationListItem: React.FC<{
  station: MonitoringStation;
  isActive: boolean;
  onClick: () => void;
}> = ({ station, isActive, onClick }) => {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`p-4 rounded-xl cursor-pointer transition-all border ${
        isActive 
          ? 'bg-blue-50 border-blue-200 shadow-sm' 
          : 'bg-white border-slate-100 hover:border-slate-200 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${station.status === 'connected' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
            <h4 className={`text-sm font-bold truncate ${isActive ? 'text-blue-900' : 'text-slate-900'}`}>
              {station.name}
            </h4>
          </div>
          <p className="text-xs font-mono text-slate-500 truncate">{station.code}</p>
        </div>
        <div className={`p-2 rounded-lg ${station.type === 'waste_water' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
          {station.type === 'waste_water' ? <Droplets size={14} /> : <Wind size={14} />}
        </div>
      </div>
    </motion.div>
  );
};

const InfraIndicator: React.FC<{
  label: string;
  status: 'active' | 'inactive' | 'verified' | 'unverified' | 'connected' | 'disconnected';
  icon: React.ReactNode;
}> = ({ label, status, icon }) => {
  const isActive = ['active', 'verified', 'connected'].includes(status);
  
  return (
    <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
      <div className="flex items-center gap-2">
        <div className={`text-xs ${isActive ? 'text-slate-600' : 'text-slate-400'}`}>
          {icon}
        </div>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`} />
        <span className={`text-[10px] font-black uppercase ${isActive ? 'text-emerald-600' : 'text-red-600'}`}>
          {status}
        </span>
      </div>
    </div>
  );
};

const RawPayloadRow: React.FC<{ log: RawPayloadLog }> = ({ log }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(log.checksum);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Đã sao chép mã Checksum');
  };

  return (
    <tr className="hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0">
      <td className="py-3 px-4">
        <div className="flex items-center gap-2 text-slate-500">
          <Clock size={12} />
          <span className="text-xs font-medium">
            {new Date(log.timestamp).toLocaleTimeString('vi-VN')}
          </span>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
            {log.checksum.substring(0, 8)}...
          </span>
          <button 
            onClick={handleCopy}
            className="p-1 hover:bg-white rounded transition-colors text-slate-400 hover:text-blue-600"
          >
            {copied ? <CheckCircle2 size={12} /> : <Copy size={12} />}
          </button>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <FileJson size={12} className="text-slate-400 shrink-0" />
          <span className="text-xs text-slate-600 font-mono truncate max-w-[300px]">
            {log.payload}
          </span>
        </div>
      </td>
      <td className="py-3 px-4 text-right">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 uppercase">
          Verified
        </span>
      </td>
    </tr>
  );
};

const IncidentLogRow: React.FC<{ 
  incident: EnvironmentalIncident; 
  onResolve: (id: string) => void;
  onLocate: (incident: EnvironmentalIncident) => void;
  canManage: boolean;
}> = ({ incident, onResolve, onLocate, canManage }) => {
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    const timeDiff = Date.now() - new Date(incident.timestamp).getTime();
    if (timeDiff < 10000) {
      setIsNew(true);
      const timer = setTimeout(() => setIsNew(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [incident.timestamp]);

  return (
    <motion.tr 
      initial={isNew ? { backgroundColor: '#fef2f2' } : false}
      animate={isNew ? { backgroundColor: '#ffffff' } : false}
      transition={{ duration: 5 }}
      className={`hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 ${isNew ? 'bg-red-50/50' : ''}`}
    >
      <td className="py-3 px-4">
        <div className="flex flex-col">
          <span className="text-xs font-bold text-slate-900">
            {new Date(incident.timestamp).toLocaleTimeString('vi-VN')}
          </span>
          <span className="text-[10px] text-slate-400">
            {new Date(incident.timestamp).toLocaleDateString('vi-VN')}
          </span>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="flex flex-col">
          <button 
            onClick={() => onLocate(incident)}
            className="text-xs font-bold text-blue-600 hover:underline text-left flex items-center gap-1"
          >
            {incident.stationName}
            <ExternalLink size={10} />
          </button>
          <span className="text-[10px] text-slate-400 font-mono">{incident.stationId}</span>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="flex flex-col">
          <span className="text-xs text-slate-700 font-medium">{incident.description}</span>
          {incident.repeatCount > 1 && (
            <span className="text-[10px] font-bold text-orange-600">
              Lặp lại: {incident.repeatCount} lần (Gần nhất: {new Date(incident.lastOccurrence).toLocaleTimeString('vi-VN')})
            </span>
          )}
        </div>
      </td>
      <td className="py-3 px-4">
        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
          incident.status === 'open' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
        }`}>
          {incident.status === 'open' ? 'Đang mở' : 'Đã xử lý'}
        </span>
      </td>
      <td className="py-3 px-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button 
            onClick={() => onLocate(incident)}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            title="Định vị trên bản đồ"
          >
            <MapPin size={14} />
          </button>
          {incident.status === 'open' && (
            <button 
              onClick={() => onResolve(incident.id)}
              disabled={!canManage}
              className={`p-1.5 rounded-lg transition-all ${
                canManage 
                  ? 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50' 
                  : 'text-slate-200 cursor-not-allowed'
              }`}
              title={canManage ? "Đánh dấu đã xử lý" : "Bạn không có quyền xử lý"}
            >
              <CheckCircle size={14} />
            </button>
          )}
        </div>
      </td>
    </motion.tr>
  );
};

// --- Main Module ---

export const EnvironmentModule: React.FC = () => {
  const { user } = useAuth();
  const [stations, setStations] = useState<MonitoringStation[]>(MOCK_STATIONS);
  const [infraStatus, setInfraStatus] = useState<InfrastructureStatus>(MOCK_INFRA_STATUS);
  const [payloadLogs, setPayloadLogs] = useState<RawPayloadLog[]>(MOCK_PAYLOAD_LOGS);
  const [incidents, setIncidents] = useState<EnvironmentalIncident[]>(MOCK_INCIDENTS);
  const [auditLogs, setAuditLogs] = useState<IncidentAuditLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStationId, setSelectedStationId] = useState<string>(MOCK_STATIONS[0].id);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeFilter, setTimeFilter] = useState<'1h' | '6h' | '24h' | '7d'>('1h');
  const [chartData, setChartData] = useState<any[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<any>({
    bod: 25.4,
    cod: 45.2,
    tss: 20.1,
    ph: 7.2
  });

  const canManageIncidents = user?.role === 'admin' || user?.role === 'lanh_dao' || user?.role === 'can_bo';

  const openIncidentsCount = useMemo(() => 
    incidents.filter(inc => inc.status === 'open').length,
    [incidents]
  );

  const selectedStation = useMemo(() => 
    stations.find(s => s.id === selectedStationId) || stations[0],
    [stations, selectedStationId]
  );

  const thresholds = useMemo(() => 
    MOCK_THRESHOLDS[selectedStationId] || MOCK_THRESHOLDS['1'],
    [selectedStationId]
  );

  // Initialize chart data
  useEffect(() => {
    setChartData(generateHistoricalData(selectedStationId, timeFilter === '1h' ? 1 : timeFilter === '6h' ? 6 : timeFilter === '24h' ? 24 : 168));
  }, [selectedStationId, timeFilter]);

  const filteredStations = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return stations.filter(s => 
      s.name.toLowerCase().includes(term) || 
      s.code.toLowerCase().includes(term)
    );
  }, [stations, searchTerm]);

  const handleResolveIncident = (id: string) => {
    if (!canManageIncidents) return;

    const incident = incidents.find(i => i.id === id);
    if (!incident) return;

    const oldStatus = incident.status;
    const newStatus = 'resolved';

    setIncidents(prev => prev.map(inc => 
      inc.id === id ? { ...inc, status: 'resolved' } : inc
    ));

    // Immutable Audit Log
    const auditEntry: IncidentAuditLog = {
      id: `audit-${Date.now()}`,
      incidentId: id,
      userId: user?.id || 'system',
      userName: user?.fullName || 'System',
      timestamp: new Date().toISOString(),
      oldStatus,
      newStatus,
      action: 'RESOLVE_INCIDENT'
    };

    setAuditLogs(prev => [auditEntry, ...prev]);
    toast.success(`Đã xử lý sự cố tại trạm ${incident.stationName}`);
    
    console.log('IMMUTABLE AUDIT LOG ENTRY:', auditEntry);
  };

  const handleLocateOnMap = (incident: EnvironmentalIncident) => {
    toast.info(`Đang định vị trạm ${incident.stationName} trên bản đồ...`);
    // In a real app, this would use a router to navigate or update a global state
    // For this demo, we'll simulate the navigation
    console.log('DEEP LINK TO MAP:', {
      module: 'map',
      lat: incident.coordinates.lat,
      lng: incident.coordinates.lng,
      stationId: incident.stationId,
      zoom: 18
    });
  };

  // Simulate WebSocket Stream & Real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Generate new real-time point (every 5s)
      const isMissing = Math.random() > 0.95; // 5% chance of missing data
      const newMetrics = isMissing ? {
        bod: null,
        cod: null,
        tss: null,
        ph: null
      } : {
        bod: 20 + Math.random() * 40, // Potential to exceed 50
        cod: 40 + Math.random() * 70, // Potential to exceed 100
        tss: 15 + Math.random() * 45, // Potential to exceed 50
        ph: 6.5 + Math.random() * 3    // Potential to exceed 9
      };

      setCurrentMetrics(newMetrics);

      // 2. Update chart data (shift axis)
      const timestamp = new Date().toISOString();
      const newPoint = {
        time: new Date(timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        fullTime: timestamp,
        ...newMetrics
      };

      setChartData(prev => [...prev.slice(1), newPoint]);

      // 3. Threshold Check & Alert Storm Protection (Debounce/Throttling)
      if (!isMissing) {
        Object.entries(newMetrics).forEach(([key, value]) => {
          const threshold = thresholds.metrics[key];
          if (threshold && value !== null && (value < threshold.min || value > threshold.max)) {
            
            // Check for existing open incident for this station and metric within 15 mins
            const fifteenMinsAgo = Date.now() - 15 * 60 * 1000;
            
            setIncidents(prev => {
              const existingIncident = prev.find(inc => 
                inc.stationId === selectedStation.id && 
                inc.metric === threshold.label && 
                inc.status === 'open' &&
                new Date(inc.timestamp).getTime() > fifteenMinsAgo
              );

              if (existingIncident) {
                // Throttling: Update repeat count instead of creating new incident
                return prev.map(inc => 
                  inc.id === existingIncident.id 
                    ? { ...inc, repeatCount: inc.repeatCount + 1, lastOccurrence: timestamp } 
                    : inc
                );
              } else {
                // Create new incident
                const newIncident: EnvironmentalIncident = {
                  id: `inc-${Date.now()}`,
                  stationId: selectedStation.id,
                  stationName: selectedStation.name,
                  industrialZoneId: selectedStation.industrialZoneId,
                  enterpriseId: selectedStation.enterpriseId,
                  timestamp,
                  metric: threshold.label,
                  value: value as number,
                  threshold: `${threshold.min} - ${threshold.max}`,
                  status: 'open',
                  description: `Chỉ số ${threshold.label} vượt ngưỡng (${(value as number).toFixed(1)} > ${threshold.max})`,
                  repeatCount: 1,
                  lastOccurrence: timestamp,
                  coordinates: { lat: 10.9333, lng: 106.7000 } // Mock coordinates
                };

                toast.error(`SỰ CỐ MỚI: ${threshold.label} tại ${selectedStation.name} vượt ngưỡng!`, {
                  description: `Giá trị: ${(value as number).toFixed(1)} ${threshold.unit}. Đã tự động khởi tạo Ticket.`,
                  duration: 5000
                });

                return [newIncident, ...prev];
              }
            });
          }
        });
      }

      // 4. Update Raw Payload Log
      const newLog: RawPayloadLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        checksum: Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
        payload: JSON.stringify({
          station_id: selectedStation.code,
          timestamp: Date.now(),
          metrics: newMetrics
        }),
        stationId: selectedStation.id,
        stationName: selectedStation.name,
        status: isMissing ? 'malformed' : 'success'
      };
      setPayloadLogs(prev => [newLog, ...prev.slice(0, 19)]);

    }, 5000);

    return () => clearInterval(interval);
  }, [selectedStation, thresholds]);

  const handleDownload = (format: 'Excel' | 'CSV') => {
    toast.success(`Đang trích xuất dữ liệu ${format}...`);
    
    // Audit Log for data extraction
    console.log('AUDIT LOG - DATA EXTRACTION:', {
      userId: user?.id,
      userName: user?.fullName,
      action: 'DOWNLOAD_TELEMETRY',
      stationId: selectedStation.id,
      stationName: selectedStation.name,
      format,
      timestamp: new Date().toISOString()
    });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success('Đã cập nhật dữ liệu mới nhất từ trạm');
    }, 1000);
  };

  return (
    <div className="flex h-full bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-slate-200 bg-white flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
            <Activity className="text-blue-600" size={20} />
            QUAN TRẮC MÔI TRƯỜNG
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Tìm kiếm trạm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filteredStations.length > 0 ? (
            filteredStations.map(station => (
              <StationListItem 
                key={station.id}
                station={station}
                isActive={selectedStationId === station.id}
                onClick={() => setSelectedStationId(station.id)}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Search size={32} className="mb-2 opacity-20" />
              <p className="text-xs font-medium">Không tìm thấy kết quả</p>
            </div>
          )}
        </div>

        {/* Infrastructure Status */}
        <div className="p-4 bg-slate-50 border-t border-slate-200">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">
            Hạ tầng & Bảo mật
          </h3>
          <div className="space-y-2">
            <InfraIndicator 
              label="Mã hóa TLS 1.3" 
              status={infraStatus.tlsActive ? 'active' : 'inactive'} 
              icon={<ShieldCheck size={14} />} 
            />
            <InfraIndicator 
              label="Auth Token" 
              status={infraStatus.authTokenVerified ? 'verified' : 'unverified'} 
              icon={<Radio size={14} />} 
            />
            <InfraIndicator 
              label="Time-Series DB" 
              status={infraStatus.timeSeriesConnected ? 'connected' : 'disconnected'} 
              icon={<Database size={14} />} 
            />
            <InfraIndicator 
              label="Lưu trữ NAS" 
              status={infraStatus.nasConnected ? 'connected' : 'disconnected'} 
              icon={<HardDrive size={14} />} 
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-slate-200 p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-2xl ${selectedStation.type === 'waste_water' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
              {selectedStation.type === 'waste_water' ? <Droplets size={24} /> : <Wind size={24} />}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight font-verdana not-italic">
                  {selectedStation.name}
                </h1>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                  selectedStation.status === 'connected' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}>
                  {selectedStation.status === 'connected' ? 'Online' : 'Offline'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-xs">{selectedStation.code}</span>
                <span className="flex items-center gap-1">
                  <Activity size={14} />
                  {selectedStation.enterpriseName}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
              Làm mới
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">
              <Filter size={16} />
              Bộ lọc
            </button>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Stats */}
          <div className="grid grid-cols-4 gap-6">
            <StatCard 
              label="BOD" 
              value={currentMetrics.bod} 
              unit="mg/L" 
              threshold={thresholds.metrics.bod} 
              color="text-orange-600" 
              isRealtime 
            />
            <StatCard 
              label="COD" 
              value={currentMetrics.cod} 
              unit="mg/L" 
              threshold={thresholds.metrics.cod} 
              color="text-blue-600" 
              isRealtime 
            />
            <StatCard 
              label="TSS" 
              value={currentMetrics.tss} 
              unit="mg/L" 
              threshold={thresholds.metrics.tss} 
              color="text-purple-600" 
              isRealtime 
            />
            <StatCard 
              label="Độ pH" 
              value={currentMetrics.ph} 
              unit="" 
              threshold={thresholds.metrics.ph} 
              color="text-emerald-600" 
              isRealtime 
            />
          </div>

          <div className="grid grid-cols-3 gap-6">
            {/* Main Chart */}
            <div className="col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-[450px] flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <h3 className="font-black text-slate-900 flex items-center gap-2">
                    <Activity size={18} className="text-blue-600" />
                    BIỂU ĐỒ QUAN TRẮC ĐỘNG
                  </h3>
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    {(['1h', '6h', '24h', '7d'] as const).map(t => (
                      <button 
                        key={t} 
                        onClick={() => setTimeFilter(t)}
                        className={`px-3 py-1 text-[10px] font-black rounded-md transition-all ${timeFilter === t ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                      >
                        {t.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleDownload('Excel')}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                    title="Tải xuống Excel"
                  >
                    <Copy size={16} />
                  </button>
                  <button 
                    onClick={() => handleDownload('CSV')}
                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                    title="Tải xuống CSV"
                  >
                    <FileJson size={16} />
                  </button>
                </div>
              </div>
              <div className="flex-1 bg-white rounded-xl border border-slate-100 overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="time" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                      interval="preserveStartEnd"
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10, fill: '#94a3b8' }} 
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        borderRadius: '12px', 
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                      }}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Line 
                      type="monotone" 
                      dataKey="cod" 
                      name="COD (mg/L)"
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                      animationDuration={300}
                      connectNulls={false}
                      strokeDasharray={currentMetrics.cod === null ? "5 5" : "0"}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="bod" 
                      name="BOD (mg/L)"
                      stroke="#f97316" 
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                      animationDuration={300}
                      connectNulls={false}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="tss" 
                      name="TSS (mg/L)"
                      stroke="#8b5cf6" 
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                      animationDuration={300}
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Raw Payload Log */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-[450px]">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-xs font-black text-slate-900 flex items-center gap-2">
                  <FileJson size={16} className="text-blue-600" />
                  NHẬT KÝ GÓI TIN GỐC
                </h3>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                  LIVE
                </span>
              </div>
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white shadow-sm z-10">
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      <th className="py-3 px-4">Thời gian</th>
                      <th className="py-3 px-4">Checksum</th>
                      <th className="py-3 px-4">Payload</th>
                      <th className="py-3 px-4 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {payloadLogs.map((log) => (
                        <RawPayloadRow key={log.id} log={log} />
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
              <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
                <button className="text-[10px] font-black text-blue-600 hover:underline uppercase tracking-widest">
                  Xem tất cả nhật ký
                </button>
              </div>
            </div>

            {/* Incident Log */}
            <div className="col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-[450px]">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <h3 className="text-xs font-black text-slate-900 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-red-600" />
                    NHẬT KÝ SỰ CỐ GẦN ĐÂY
                  </h3>
                  {openIncidentsCount > 0 && (
                    <div className="flex items-center gap-1.5 px-2 py-0.5 bg-red-50 border border-red-100 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                      <span className="text-[10px] font-black text-red-700">
                        {openIncidentsCount} ĐANG MỞ
                      </span>
                    </div>
                  )}
                </div>
                <button className="text-[10px] font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1">
                  XEM TẤT CẢ
                  <ChevronRight size={12} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-white shadow-sm z-10">
                    <tr className="border-b border-slate-100">
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Thời gian</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Trạm vi phạm</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Mô tả sự cố</th>
                      <th className="py-3 px-4 text-[10px] font-black text-slate-400 uppercase tracking-wider">Trạng thái</th>
                      <th className="py-3 px-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-wider">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence initial={false}>
                      {incidents.length > 0 ? (
                        incidents.map(incident => (
                          <IncidentLogRow 
                            key={incident.id} 
                            incident={incident} 
                            onResolve={handleResolveIncident}
                            onLocate={handleLocateOnMap}
                            canManage={canManageIncidents}
                          />
                        ))
                      ) : (
                        <motion.tr 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                        >
                          <td colSpan={5} className="py-12 text-center">
                            <div className="flex flex-col items-center gap-2 text-slate-400">
                              <CheckCircle size={32} className="text-emerald-500 opacity-20" />
                              <span className="text-xs font-medium">Chưa ghi nhận sự cố nào</span>
                            </div>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnvironmentModule;
