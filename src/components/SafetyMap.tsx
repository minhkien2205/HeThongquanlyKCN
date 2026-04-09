import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  LayersControl, 
  WMSTileLayer, 
  GeoJSON, 
  useMapEvents,
  ZoomControl
} from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, 
  Layers, 
  AlertTriangle, 
  Flame, 
  Shield, 
  Info, 
  Navigation, 
  Plus, 
  X, 
  Loader2, 
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Camera
} from 'lucide-react';
import { EmergencyIncident, IndustrialZone, User } from '../types';
import { toast } from 'sonner';

// Fix Leaflet icon issue
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// --- Types ---

interface MapLayer {
  id: string;
  name: string;
  type: 'WMS' | 'WFS';
  visible: boolean;
  loading: boolean;
  error: boolean;
  category: 'safety' | 'infrastructure' | 'planning';
}

interface SafetyMapProps {
  user: User | null;
  zones: IndustrialZone[];
  incidents: EmergencyIncident[];
  selectedIncidentId?: string | null;
  onReportIncident: (incident: Partial<EmergencyIncident>) => void;
  onDrillDown: (incidentId: string) => void;
}

// --- Sub-components ---

const MapEvents: React.FC<{ 
  isPinning: boolean; 
  onPin: (lat: number, lng: number) => void;
  onMapReady: (map: L.Map) => void;
}> = ({ isPinning, onPin, onMapReady }) => {
  const map = useMapEvents({
    click(e) {
      if (isPinning) {
        onPin(e.latlng.lat, e.latlng.lng);
      }
    },
  });

  useEffect(() => {
    if (map) {
      onMapReady(map);
    }
  }, [map, onMapReady]);

  return null;
};

export const SafetyMap: React.FC<SafetyMapProps> = ({ 
  user, 
  zones, 
  incidents, 
  selectedIncidentId,
  onReportIncident,
  onDrillDown
}) => {
  const [isPinning, setIsPinning] = useState(false);
  const [pinnedLocation, setPinnedLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [isReporting, setIsReporting] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportSeverity, setReportSeverity] = useState<'critical' | 'high' | 'medium' | 'low'>('medium');
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);

  const [layers, setLayers] = useState<MapLayer[]>([
    { id: 'boundary', name: 'Ranh giới KCN (WMS)', type: 'WMS', visible: true, loading: false, error: false, category: 'planning' },
    { id: 'infrastructure', name: 'Hạ tầng kỹ thuật (WMS)', type: 'WMS', visible: true, loading: false, error: false, category: 'infrastructure' },
    { id: 'pccc', name: 'Thiết bị PCCC (WFS)', type: 'WFS', visible: true, loading: false, error: false, category: 'safety' },
    { id: 'incidents', name: 'Sự cố an toàn (WFS)', type: 'WFS', visible: true, loading: false, error: false, category: 'safety' },
    { id: 'cameras', name: 'Camera an ninh (WFS)', type: 'WFS', visible: false, loading: false, error: false, category: 'safety' },
  ]);

  // Find user's zone to zoom in
  const userZone = useMemo(() => {
    if (!user) return zones[0];
    if (user.dataScope === 'Toàn hệ thống') return zones[0];
    if (Array.isArray(user.dataScope) && user.dataScope.length > 0) {
      return zones.find(z => z.id === user.dataScope[0]) || zones[0];
    }
    return zones[0];
  }, [user, zones]);

  useEffect(() => {
    if (mapInstance && selectedIncidentId) {
      const incident = incidents.find(i => i.id === selectedIncidentId);
      if (incident) {
        mapInstance.setView([incident.coordinates.lat, incident.coordinates.lng], 18);
        // Ensure incidents layer is visible
        setLayers(prev => prev.map(l => l.id === 'incidents' ? { ...l, visible: true } : l));
      }
    } else if (mapInstance && userZone?.toa_do) {
      mapInstance.setView([userZone.toa_do.lat, userZone.toa_do.lng], 15);
      
      // Simulate WMS boundary loading
      if (userZone.boundary) {
        const polygon = L.polygon(userZone.boundary as L.LatLngExpression[]);
        mapInstance.fitBounds(polygon.getBounds(), { padding: [50, 50] });
      }
    }
  }, [mapInstance, userZone, selectedIncidentId, incidents]);

  const toggleLayer = (id: string) => {
    setLayers(prev => prev.map(l => {
      if (l.id === id) {
        // Simulate loading and potential error
        const nextVisible = !l.visible;
        if (nextVisible) {
          // Simulate 5s timeout error for some layers randomly
          const shouldError = Math.random() > 0.9;
          return { ...l, visible: nextVisible, loading: true, error: false };
        }
        return { ...l, visible: nextVisible, loading: false, error: false };
      }
      return l;
    }));

    // Simulate async loading
    const layer = layers.find(l => l.id === id);
    if (layer && !layer.visible) {
      setTimeout(() => {
        setLayers(prev => prev.map(l => {
          if (l.id === id) {
            const isError = Math.random() > 0.9; // 10% chance of error
            if (isError) {
              toast.error(`Lỗi tải lớp dữ liệu: ${l.name}`, {
                description: 'GeoServer không phản hồi trong vòng 5 giây.'
              });
            }
            return { ...l, loading: false, error: isError };
          }
          return l;
        }));
      }, 1500);
    }
  };

  const handlePin = (lat: number, lng: number) => {
    setPinnedLocation({ lat, lng });
    setIsPinning(false);
    setIsReporting(true);
    toast.info('Đã xác định tọa độ sự cố. Vui lòng nhập thông tin chi tiết.');
  };

  const submitReport = () => {
    if (!reportTitle) {
      toast.error('Vui lòng nhập tiêu đề sự cố');
      return;
    }

    const newIncident: EmergencyIncident = {
      id: `emg-web-${Date.now()}`,
      title: reportTitle,
      description: 'Báo cáo thủ công từ bản đồ GIS.',
      type: 'other',
      severity: reportSeverity,
      status: 'Mới',
      timestamp: new Date().toISOString(),
      location: `Tọa độ: ${pinnedLocation?.lat.toFixed(4)}, ${pinnedLocation?.lng.toFixed(4)}`,
      coordinates: pinnedLocation!,
      enterpriseId: 'system',
      enterpriseName: 'Báo cáo từ Web Portal',
      slaDeadline: new Date(Date.now() + 7200000).toISOString(),
      timeline: [
        { id: 't1', status: 'Mới', timestamp: new Date().toISOString(), note: 'Báo cáo được tạo từ bản đồ GIS', userName: user?.fullName || 'Người dùng' }
      ]
    };

    onReportIncident(newIncident);
    
    // Simulate Mobile Dispatch Sync
    toast.success('Báo cáo sự cố thành công!', {
      description: 'Đã tự động tạo Ticket xử lý và gửi lệnh điều động tới đội Thanh tra hiện trường.'
    });

    // Reset form
    setIsReporting(false);
    setPinnedLocation(null);
    setReportTitle('');
  };

  // Custom Markers
  const getIncidentIcon = (severity: string) => {
    const color = severity === 'critical' ? '#ef4444' : severity === 'high' ? '#f97316' : '#eab308';
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: ${color}; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); display: flex; items-center; justify-content: center; color: white;">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
            </div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  };

  const getPCCCIcon = () => {
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: #dc2626; width: 28px; height: 28px; border-radius: 8px; border: 2px solid white; box-shadow: 0 2px 4px rgb(0 0 0 / 0.1); display: flex; items-center; justify-content: center; color: white;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.292 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>
            </div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28]
    });
  };

  const getCameraIcon = () => {
    return L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: #4f46e5; width: 28px; height: 28px; border-radius: 8px; border: 2px solid white; box-shadow: 0 2px 4px rgb(0 0 0 / 0.1); display: flex; items-center; justify-content: center; color: white;">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
            </div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28]
    });
  };

  return (
    <div className="h-full w-full relative flex flex-col bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-inner">
      {/* Map Container */}
      <div className="flex-1 relative z-0">
        <MapContainer 
          center={[10.9333, 106.7000]} 
          zoom={15} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <ZoomControl position="bottomright" />
          <MapEvents 
            isPinning={isPinning} 
            onPin={handlePin} 
            onMapReady={setMapInstance} 
          />
          
          <LayersControl position="topright">
            <LayersControl.BaseLayer checked name="Vệ tinh Google">
              <TileLayer
                url="https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}"
                subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
                attribution="&copy; Google Maps"
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Bản đồ đường phố">
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
            </LayersControl.BaseLayer>

            {/* WMS Layers */}
            {layers.find(l => l.id === 'boundary')?.visible && (
              <LayersControl.Overlay checked name="Ranh giới KCN">
                <WMSTileLayer
                  url="https://mesonet.agron.iastate.edu/cgi-bin/wms/nexrad/n0r.cgi"
                  layers="nexrad-n0r-900913"
                  format="image/png"
                  transparent={true}
                  attribution="Weather data © IEM Nexrad"
                  opacity={0.5}
                />
              </LayersControl.Overlay>
            )}

            {layers.find(l => l.id === 'infrastructure')?.visible && (
              <LayersControl.Overlay checked name="Hạ tầng kỹ thuật">
                <WMSTileLayer
                  url="https://mesonet.agron.iastate.edu/cgi-bin/wms/nexrad/n0r.cgi"
                  layers="nexrad-n0r-900913"
                  format="image/png"
                  transparent={true}
                  opacity={0.3}
                />
              </LayersControl.Overlay>
            )}
          </LayersControl>

          {/* WFS / Point Data with Clustering */}
          {layers.find(l => l.id === 'incidents')?.visible && (
            <MarkerClusterGroup chunkedLoading>
              {incidents.map(incident => (
                <Marker 
                  key={incident.id} 
                  position={[incident.coordinates.lat, incident.coordinates.lng]}
                  icon={getIncidentIcon(incident.severity)}
                >
                  <Popup className="custom-popup">
                    <div className="p-1 min-w-[200px]">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-2 h-2 rounded-full ${incident.severity === 'critical' ? 'bg-red-500' : 'bg-orange-500'}`} />
                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{incident.title}</h4>
                      </div>
                      <div className="space-y-1.5 mb-4">
                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                          <MapPin size={10} /> {incident.location}
                        </p>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Shield size={10} /> Mức độ rủi ro: <span className="font-bold uppercase">{incident.severity}</span>
                        </p>
                        <p className="text-[10px] text-slate-500 flex items-center gap-1">
                          <Info size={10} /> Trạng thái: <span className={`font-bold uppercase ${incident.status === 'Mới' ? 'text-blue-600' : incident.status === 'Đang xử lý' ? 'text-amber-600' : 'text-emerald-600'}`}>{incident.status}</span>
                        </p>
                      </div>
                      <button 
                        onClick={() => onDrillDown(incident.id)}
                        className="w-full py-2 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                      >
                        Xử lý chi tiết
                        <ExternalLink size={12} />
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MarkerClusterGroup>
          )}

          {layers.find(l => l.id === 'pccc')?.visible && (
            <MarkerClusterGroup chunkedLoading>
              {/* Mock PCCC Devices */}
              {[1, 2, 3, 4, 5].map(i => (
                <Marker 
                  key={`pccc-${i}`} 
                  position={[10.9333 + (i * 0.002), 106.7000 + (i * 0.001)]}
                  icon={getPCCCIcon()}
                >
                  <Popup>
                    <div className="p-1">
                      <h4 className="text-sm font-bold mb-1">Trụ nước PCCC #{i}</h4>
                      <p className="text-xs text-slate-500 mb-2">Trạng thái: <span className="text-emerald-600 font-bold">Sẵn sàng</span></p>
                      <p className="text-[10px] text-slate-400">Kiểm định gần nhất: 15/03/2026</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MarkerClusterGroup>
          )}

          {layers.find(l => l.id === 'cameras')?.visible && (
            <MarkerClusterGroup chunkedLoading>
              {/* Mock Cameras - Spatial RBAC simulation: only show if user has access */}
              {[1, 2, 3].map(i => (
                <Marker 
                  key={`cam-${i}`} 
                  position={[10.9310 + (i * 0.0015), 106.6980 + (i * 0.002)]}
                  icon={getCameraIcon()}
                >
                  <Popup>
                    <div className="p-1">
                      <h4 className="text-sm font-bold mb-1">Camera An ninh CAM-0{i}</h4>
                      <div className="aspect-video bg-slate-900 rounded-lg mb-2 flex items-center justify-center text-white text-[10px] font-mono italic">
                        [ LIVE STREAMING ]
                      </div>
                      <button className="w-full py-1.5 bg-blue-600 text-white rounded-md text-[10px] font-bold flex items-center justify-center gap-1">
                        <Camera size={12} /> Xem trực tiếp
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MarkerClusterGroup>
          )}

          {/* Pinned Location Marker */}
          {pinnedLocation && (
            <Marker position={[pinnedLocation.lat, pinnedLocation.lng]}>
              <Popup>
                <div className="text-[10px] font-bold">Vị trí sự cố mới</div>
              </Popup>
            </Marker>
          )}
        </MapContainer>

        {/* Floating Controls */}
        <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsPinning(!isPinning)}
            className={`p-4 rounded-2xl shadow-xl flex items-center gap-3 transition-all ${isPinning ? 'bg-red-600 text-white' : 'bg-white text-slate-900 hover:bg-slate-50'}`}
          >
            <MapPin size={20} className={isPinning ? 'animate-bounce' : ''} />
            <span className="text-sm font-black uppercase tracking-widest">
              {isPinning ? 'Đang chọn vị trí...' : 'Cắm cờ sự cố'}
            </span>
            {isPinning && <X size={16} className="ml-2" onClick={(e) => { e.stopPropagation(); setIsPinning(false); }} />}
          </motion.button>

          <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20 w-64">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-black text-slate-900 flex items-center gap-2">
                <Layers size={16} className="text-blue-600" />
                LỚP DỮ LIỆU AN TOÀN
              </h3>
            </div>
            <div className="space-y-2">
              {layers.map(layer => (
                <div key={layer.id} className="flex items-center justify-between group">
                  <button 
                    onClick={() => toggleLayer(layer.id)}
                    className={`flex-1 flex items-center gap-2 text-[11px] font-bold transition-all ${layer.visible ? 'text-slate-900' : 'text-slate-400'}`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${layer.visible ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'}`}>
                      {layer.visible && <CheckCircle2 size={10} />}
                    </div>
                    {layer.name}
                  </button>
                  {layer.loading && <Loader2 size={12} className="text-blue-600 animate-spin" />}
                  {layer.error && (
                    <div title="Lỗi tải lớp dữ liệu">
                      <AlertCircle size={12} className="text-red-500" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reporting Modal */}
        <AnimatePresence>
          {isReporting && (
            <div className="absolute inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden"
              >
                <div className="bg-slate-900 p-6 text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-500 rounded-xl">
                      <AlertTriangle size={20} />
                    </div>
                    <h3 className="text-lg font-black tracking-tight uppercase">Báo cáo sự cố mới</h3>
                  </div>
                  <button onClick={() => setIsReporting(false)} className="text-slate-400 hover:text-white transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Tiêu đề sự cố</label>
                    <input 
                      type="text" 
                      value={reportTitle}
                      onChange={(e) => setReportTitle(e.target.value)}
                      placeholder="Ví dụ: Cháy nổ tại kho A, Rò rỉ nước..."
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Mức độ nghiêm trọng</label>
                    <div className="grid grid-cols-4 gap-2">
                      {(['low', 'medium', 'high', 'critical'] as const).map(s => (
                        <button
                          key={s}
                          onClick={() => setReportSeverity(s)}
                          className={`py-2 rounded-lg text-[10px] font-black uppercase tracking-tighter border transition-all ${reportSeverity === s ? 'bg-slate-900 text-white border-slate-900 shadow-lg' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-start gap-3">
                    <Navigation size={18} className="text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-[10px] font-black text-blue-900 uppercase mb-1">Tọa độ hiện trường</p>
                      <p className="text-xs text-blue-700 font-mono">
                        Lat: {pinnedLocation?.lat.toFixed(6)}<br/>
                        Lng: {pinnedLocation?.lng.toFixed(6)}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <button 
                      onClick={submitReport}
                      className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-2"
                    >
                      Lưu báo cáo & Điều động
                      <Navigation size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Legend */}
        <div className="absolute bottom-6 left-6 z-[1000] bg-white/80 backdrop-blur-md p-3 rounded-xl border border-white/20 shadow-lg flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
            <div className="w-3 h-3 rounded-full bg-red-500" /> Nguy cấp
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
            <div className="w-3 h-3 rounded-full bg-orange-500" /> Cao
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
            <div className="w-3 h-3 rounded-full bg-yellow-500" /> Trung bình
          </div>
          <div className="h-4 w-px bg-slate-300 mx-1" />
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
            <div className="w-3 h-3 rounded bg-red-600" /> PCCC
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-600">
            <div className="w-3 h-3 rounded bg-indigo-600" /> Camera
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafetyMap;
