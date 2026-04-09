import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  useMap, 
  useMapEvents,
  LayersControl,
  LayerGroup,
  Circle,
  ScaleControl
} from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Search, 
  Target, 
  Layers, 
  Info, 
  AlertTriangle, 
  Wrench, 
  FileText, 
  X, 
  ChevronRight,
  Navigation,
  Droplets,
  Zap,
  Wifi,
  Flame,
  Wind,
  Settings2,
  Activity,
  ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../AuthContext';
import { toast } from 'sonner';

// --- Types ---

interface GeoPoint {
  lat: number;
  lng: number;
}

interface InfrastructureAsset {
  id: string;
  code: string;
  name: string;
  group: 'Giao thông' | 'Điện' | 'Nước' | 'Môi trường' | 'Viễn thông' | 'PCCC';
  location: GeoPoint;
  designCapacity: number;
  currentLoadPct: number | null; // null means N/A
  unit: string;
  status: 'Tốt' | 'Cần bảo trì' | 'Sự cố' | 'Mất kết nối';
  description: string;
  lastMaintenance: string;
  conditionScore: number;
}

// --- Mock Data ---

const MOCK_ASSETS: InfrastructureAsset[] = [
  { 
    id: '1', 
    code: 'TBA-001', 
    name: 'Trạm biến áp T1', 
    group: 'Điện', 
    location: { lat: 21.195, lng: 105.985 }, 
    designCapacity: 100, 
    currentLoadPct: 92, 
    unit: 'MVA', 
    status: 'Sự cố', 
    description: 'Trạm biến áp tổng khu A',
    lastMaintenance: '2026-01-15',
    conditionScore: 45
  },
  { 
    id: '2', 
    code: 'CN-042', 
    name: 'Cống thoát nước D1000', 
    group: 'Nước', 
    location: { lat: 21.196, lng: 105.987 }, 
    designCapacity: 5000, 
    currentLoadPct: 45, 
    unit: 'm³/h', 
    status: 'Cần bảo trì', 
    description: 'Tuyến đường số 4',
    lastMaintenance: '2025-11-20',
    conditionScore: 65
  },
  { 
    id: '3', 
    code: 'DEN-125', 
    name: 'Hệ thống đèn chiếu sáng', 
    group: 'Điện', 
    location: { lat: 21.194, lng: 105.983 }, 
    designCapacity: 50, 
    currentLoadPct: 85, 
    unit: 'kW', 
    status: 'Tốt', 
    description: 'Cổng chính KCN',
    lastMaintenance: '2026-02-10',
    conditionScore: 90
  },
  { 
    id: '4', 
    code: 'PCCC-05', 
    name: 'Trụ nước PCCC số 5', 
    group: 'PCCC', 
    location: { lat: 21.197, lng: 105.988 }, 
    designCapacity: 200, 
    currentLoadPct: null, // N/A
    unit: 'L/s', 
    status: 'Mất kết nối', 
    description: 'Khu vực xưởng B2',
    lastMaintenance: '2025-12-05',
    conditionScore: 80
  },
  { 
    id: '5', 
    code: 'VT-022', 
    name: 'Tủ cáp quang trung tâm', 
    group: 'Viễn thông', 
    location: { lat: 21.193, lng: 105.982 }, 
    designCapacity: 1000, 
    currentLoadPct: 60, 
    unit: 'Mbps', 
    status: 'Tốt', 
    description: 'Nhà điều hành',
    lastMaintenance: '2026-03-01',
    conditionScore: 95
  },
  { 
    id: '6', 
    code: 'XLNT-01', 
    name: 'Máy bơm bùn', 
    group: 'Môi trường', 
    location: { lat: 21.198, lng: 105.989 }, 
    designCapacity: 120, 
    currentLoadPct: 95, 
    unit: 'm³/h', 
    status: 'Sự cố', 
    description: 'Nhà máy XLNT',
    lastMaintenance: '2026-01-20',
    conditionScore: 30
  },
];

// --- Helper Components ---

const MouseCoordinates = () => {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const map = useMap();

  useEffect(() => {
    const handleMouseMove = (e: L.LeafletMouseEvent) => {
      setCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
    };
    map.on('mousemove', handleMouseMove);
    return () => {
      map.off('mousemove', handleMouseMove);
    };
  }, [map]);

  if (!coords) return null;

  return (
    <div className="absolute bottom-2 right-2 z-[1000] bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-md border border-white/10 pointer-events-none">
      <p className="text-[9px] font-mono text-white/70 flex gap-3">
        <span>LAT: <span className="text-blue-400 font-bold">{coords.lat.toFixed(6)}</span></span>
        <span>LNG: <span className="text-blue-400 font-bold">{coords.lng.toFixed(6)}</span></span>
      </p>
    </div>
  );
};

const MapController = ({ center, zoom }: { center: [number, number], zoom: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

const LocationMarker = () => {
  const [position, setPosition] = useState<L.LatLng | null>(null);
  const map = useMap();

  useEffect(() => {
    map.locate().on("locationfound", function (e) {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    });
  }, [map]);

  return position === null ? null : (
    <Marker position={position}>
      <Popup>Bạn đang ở đây</Popup>
    </Marker>
  );
};

// --- Custom Marker Icons ---

const createCustomIcon = (asset: InfrastructureAsset, zoom: number) => {
  const isOverloaded = asset.currentLoadPct !== null && asset.currentLoadPct >= 90;
  const isDisconnected = asset.status === 'Mất kết nối' || asset.currentLoadPct === null;
  
  let color = 'bg-blue-600';
  if (isOverloaded) color = 'bg-red-600';
  if (isDisconnected) color = 'bg-slate-400';
  if (asset.status === 'Cần bảo trì') color = 'bg-amber-500';

  const blinkingClass = isOverloaded ? 'animate-blink-red' : '';
  // Show label permanently if zoomed in enough
  const showLabelClass = zoom >= 16 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100';

  const html = `
    <div class="relative flex items-center justify-center group">
      <!-- High-Visibility Halo -->
      <div class="absolute inset-0 rounded-full bg-white/60 scale-[1.8] blur-md group-hover:scale-[2.2] transition-transform duration-300"></div>
      <div class="absolute inset-0 rounded-full ${color.replace('bg-', 'bg-')}/20 scale-[2.5] blur-xl animate-pulse"></div>
      
      <!-- Main Marker Body (Increased size to 44px) -->
      <div class="w-11 h-11 ${color} ${blinkingClass} rounded-full border-[3px] border-white shadow-[0_8px_20px_rgba(0,0,0,0.4)] flex items-center justify-center text-white z-10 transform transition-transform group-hover:scale-110">
        ${getIconHtml(asset.group)}
      </div>
      
      <!-- Dynamic Label -->
      <div class="absolute top-14 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-black rounded-lg shadow-xl whitespace-nowrap ${showLabelClass} transition-all duration-300 z-20 pointer-events-none border border-white/20">
        <span class="text-blue-400 mr-1">#</span>${asset.code}
      </div>

      ${isOverloaded ? '<div class="absolute -top-1 -right-1 w-5 h-5 bg-red-600 border-2 border-white rounded-full animate-ping z-20"></div>' : ''}
    </div>
  `;

  return L.divIcon({
    html,
    className: 'custom-div-icon',
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
};

const createClusterIcon = (cluster: any) => {
  const count = cluster.getChildCount();
  let sizeClass = 'w-14 h-14';
  let colorClass = 'bg-blue-600';
  let ringColor = 'border-blue-200';
  
  if (count > 10) {
    sizeClass = 'w-16 h-16';
    colorClass = 'bg-indigo-600';
    ringColor = 'border-indigo-200';
  }
  if (count > 50) {
    sizeClass = 'w-20 h-20';
    colorClass = 'bg-slate-900';
    ringColor = 'border-slate-400';
  }

  return L.divIcon({
    html: `
      <div class="relative flex items-center justify-center">
        <!-- GIS Cluster Glow -->
        <div class="absolute inset-0 rounded-full ${colorClass}/30 blur-xl scale-150 animate-pulse"></div>
        <div class="${sizeClass} ${colorClass} rounded-full border-[4px] ${ringColor} shadow-[0_10px_30px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center text-white backdrop-blur-md z-10">
          <span class="text-base font-black leading-none">${count}</span>
          <span class="text-[9px] font-black uppercase tracking-tighter opacity-80 mt-0.5">Tài sản</span>
        </div>
      </div>
    `,
    className: 'custom-cluster-icon',
    iconSize: L.point(80, 80),
    iconAnchor: L.point(40, 40),
  });
};

const getIconHtml = (group: string) => {
  switch (group) {
    case 'Điện': return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>';
    case 'Nước': return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>';
    case 'Giao thông': return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><path d="m9 22 3-3 3 3"/><path d="M12 2v2"/><path d="M12 10v4"/><path d="M12 20v2"/><path d="m9 2 3 3 3-3"/></svg>';
    case 'Môi trường': return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M2 12h2"/><path d="m4.93 19.07 1.41-1.41"/><path d="M12 20v2"/><path d="m17.66 19.07-1.41-1.41"/><path d="M20 12h2"/><path d="m17.66 4.93-1.41 1.41"/><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>';
    case 'Viễn thông': return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>';
    case 'PCCC': return '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>';
    default: return '';
  }
};

// --- Main Component ---

interface InfrastructureMapProps {
  onViewAsset?: (assetId: string) => void;
}

export const InfrastructureMap: React.FC<InfrastructureMapProps> = ({ onViewAsset }) => {
  const { user } = useAuth();
  const [selectedAsset, setSelectedAsset] = useState<InfrastructureAsset | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([21.195, 105.985]);
  const [mapZoom, setMapZoom] = useState(15);
  const [locateMe, setLocateMe] = useState(false);
  const [activeLayers, setActiveLayers] = useState<string[]>(['Điện', 'Nước', 'Giao thông', 'Môi trường', 'Viễn thông', 'PCCC']);

  // Scoping check (ABAC)
  const currentZone = Array.isArray(user?.dataScope) ? user.dataScope[0] : 'KCN Yên Phong';
  
  const filteredAssets = useMemo(() => {
    return MOCK_ASSETS.filter(asset => {
      const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           asset.code.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLayer = activeLayers.includes(asset.group);
      return matchesSearch && matchesLayer;
    });
  }, [searchQuery, activeLayers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const asset = filteredAssets.find(a => 
      a.code.toLowerCase() === searchQuery.toLowerCase() || 
      a.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (asset) {
      setMapCenter([asset.location.lat, asset.location.lng]);
      setMapZoom(18);
      setSelectedAsset(asset);
    }
  };

  const handleLocateMe = () => {
    setLocateMe(true);
    // Reset after trigger
    setTimeout(() => setLocateMe(false), 1000);
  };

  const toggleLayer = (layer: string) => {
    setActiveLayers(prev => 
      prev.includes(layer) ? prev.filter(l => l !== layer) : [...prev, layer]
    );
  };

  const MapEvents = () => {
    useMapEvents({
      zoomend: (e) => {
        setMapZoom(e.target.getZoom());
      },
    });
    return null;
  };

  return (
    <div className="relative w-full h-full bg-slate-100 overflow-hidden flex">
      {/* Map Area */}
      <div className="flex-1 relative">
        <MapContainer 
          center={mapCenter} 
          zoom={mapZoom} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <MapEvents />
          <LayersControl position="topright">
            <LayersControl.BaseLayer checked name="Bản đồ GIS (Địa hình)">
              <TileLayer
                attribution='Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), and the GIS User Community'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Google Roadmap (Chuẩn)">
              <TileLayer
                attribution='&copy; Google'
                url="https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
                subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Ảnh Vệ tinh (Hybrid)">
              <TileLayer
                attribution='&copy; Google'
                url="https://{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
                subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Esri World Imagery">
              <TileLayer
                attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
            </LayersControl.BaseLayer>
            <LayersControl.BaseLayer name="Bản đồ Sáng (Light)">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
            </LayersControl.BaseLayer>
          </LayersControl>

          <ScaleControl position="bottomleft" />
          <MapController center={mapCenter} zoom={mapZoom} />
          {locateMe && <LocationMarker />}
          <MouseCoordinates />

          <MarkerClusterGroup
            chunkedLoading
            maxClusterRadius={70}
            iconCreateFunction={createClusterIcon}
            disableClusteringAtZoom={16}
            spiderfyOnMaxZoom={true}
          >
            {filteredAssets.map(asset => (
              <Marker 
                key={asset.id} 
                position={[asset.location.lat, asset.location.lng]}
                icon={createCustomIcon(asset, mapZoom)}
                eventHandlers={{
                  click: () => setSelectedAsset(asset),
                }}
              >
                <Popup>
                  <div className="p-1">
                    <p className="font-bold text-slate-900">{asset.name}</p>
                    <p className="text-xs text-slate-500">{asset.code}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MarkerClusterGroup>
        </MapContainer>

        {/* Overlay: Search Bar */}
        <div className="absolute top-6 left-6 z-[1000] w-96">
          <form onSubmit={handleSearch} className="relative group">
            <input
              type="text"
              placeholder="Tìm mã tài sản, tên thiết bị..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-12 pl-12 pr-4 bg-white border-none rounded-2xl shadow-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
          </form>
        </div>

        {/* Overlay: Layer Control */}
        <div className="absolute top-24 left-6 z-[1000] bg-white rounded-2xl shadow-2xl p-4 w-64">
          <div className="flex items-center gap-2 mb-4">
            <Layers size={18} className="text-blue-600" />
            <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Lớp hạ tầng</h4>
          </div>
          <div className="space-y-2">
            {[
              { id: 'Điện', icon: Zap, color: 'text-amber-500' },
              { id: 'Nước', icon: Droplets, color: 'text-blue-500' },
              { id: 'Giao thông', icon: Navigation, color: 'text-slate-500' },
              { id: 'Môi trường', icon: Wind, color: 'text-emerald-500' },
              { id: 'Viễn thông', icon: Wifi, color: 'text-indigo-500' },
              { id: 'PCCC', icon: Flame, color: 'text-red-500' },
            ].map(layer => (
              <label key={layer.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors group">
                <div className="flex items-center gap-3">
                  <layer.icon size={16} className={layer.color} />
                  <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900">{layer.id}</span>
                </div>
                <input
                  type="checkbox"
                  checked={activeLayers.includes(layer.id)}
                  onChange={() => toggleLayer(layer.id)}
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Overlay: Map Controls */}
        <div className="absolute bottom-10 left-6 z-[1000] flex flex-col gap-3">
          <button 
            onClick={handleLocateMe}
            className="w-12 h-12 bg-white rounded-2xl shadow-2xl flex items-center justify-center text-slate-600 hover:text-blue-600 hover:scale-110 transition-all"
            title="Định vị vị trí của tôi"
          >
            <Target size={24} />
          </button>
          <div className="bg-white rounded-2xl shadow-2xl p-2 flex flex-col gap-1">
            <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 font-bold">+</button>
            <div className="h-px bg-slate-100 mx-1" />
            <button className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 font-bold">-</button>
          </div>
        </div>

        {/* Overlay: Legend */}
        <div className="absolute bottom-10 right-6 z-[1000] bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-5 border border-white/20 w-72">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2">
            <Info size={16} className="text-blue-600" />
            <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Chú giải trạng thái</h4>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-red-600 animate-pulse border-2 border-white shadow-sm" />
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Quá tải hệ thống</span>
              </div>
              <span className="text-[9px] font-black text-red-600">&gt;90%</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-amber-500 border-2 border-white shadow-sm" />
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Cần bảo trì định kỳ</span>
              </div>
              <Wrench size={12} className="text-slate-400" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-slate-400 border-2 border-white shadow-sm" />
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Mất tín hiệu cảm biến</span>
              </div>
              <ShieldAlert size={12} className="text-slate-400" />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-sm" />
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">Hoạt động bình thường</span>
              </div>
              <Activity size={12} className="text-emerald-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Right Detail Panel */}
      <AnimatePresence>
        {selectedAsset && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-[450px] bg-white border-l border-slate-100 shadow-[-20px_0_50px_rgba(0,0,0,0.05)] z-[1001] flex flex-col"
          >
            {/* Panel Header */}
            <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                  <Settings2 size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none">{selectedAsset.name}</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">{selectedAsset.code}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedAsset(null)}
                className="p-2 text-slate-400 hover:text-slate-900 hover:bg-white rounded-xl transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              {/* Status Banner */}
              <div className={`p-4 rounded-2xl flex items-center gap-4 ${
                selectedAsset.currentLoadPct !== null && selectedAsset.currentLoadPct >= 90 ? 'bg-red-50 text-red-700' :
                selectedAsset.status === 'Cần bảo trì' ? 'bg-amber-50 text-amber-700' :
                selectedAsset.status === 'Mất kết nối' ? 'bg-slate-50 text-slate-700' : 'bg-emerald-50 text-emerald-700'
              }`}>
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                  {selectedAsset.currentLoadPct !== null && selectedAsset.currentLoadPct >= 90 ? <AlertTriangle size={20} /> : <Info size={20} />}
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest">Tình trạng hiện tại</p>
                  <p className="text-sm font-bold">{selectedAsset.status}</p>
                </div>
              </div>

              {/* Technical Specs */}
              <div className="space-y-6">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Thông số kỹ thuật</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Công suất thiết kế</p>
                    <p className="text-lg font-black text-slate-900">{selectedAsset.designCapacity.toLocaleString()} <span className="text-xs font-bold text-slate-400">{selectedAsset.unit}</span></p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Tải trọng hiện tại</p>
                    {selectedAsset.currentLoadPct !== null ? (
                      <p className={`text-lg font-black ${selectedAsset.currentLoadPct >= 90 ? 'text-red-600' : 'text-slate-900'}`}>
                        {selectedAsset.currentLoadPct}%
                      </p>
                    ) : (
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <span className="text-lg font-black">N/A</span>
                        <div className="group relative">
                          <AlertTriangle size={14} />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 text-white text-[8px] font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            Chưa có dữ liệu đo đạc thực tế
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar for Condition */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Điểm tình trạng</p>
                    <span className="text-xs font-black text-slate-900">{selectedAsset.conditionScore}/100</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedAsset.conditionScore}%` }}
                      className={`h-full rounded-full ${
                        selectedAsset.conditionScore > 80 ? 'bg-emerald-500' :
                        selectedAsset.conditionScore > 50 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Description & History */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Mô tả & Lịch sử</h4>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-600" />
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">{selectedAsset.description}</p>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div className="flex items-center gap-2">
                      <Wrench size={16} className="text-slate-400" />
                      <span className="text-xs font-bold text-slate-500">Bảo trì lần cuối</span>
                    </div>
                    <span className="text-xs font-black text-slate-900">{selectedAsset.lastMaintenance}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Panel Actions */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/30 grid grid-cols-1 gap-3">
              <button 
                onClick={() => toast.success(`Đã khởi tạo ticket bảo trì cho ${selectedAsset.code}`)}
                className="flex items-center justify-center gap-2 w-full py-3 bg-blue-600 text-white rounded-xl text-xs font-black hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20"
              >
                <Wrench size={16} /> TẠO TICKET BẢO TRÌ
              </button>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => toast.error(`Đã gửi báo cáo sự cố khẩn cấp cho ${selectedAsset.code}`)}
                  className="flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-black hover:bg-red-100 transition-all"
                >
                  <ShieldAlert size={16} /> BÁO CÁO SỰ CỐ
                </button>
                <button 
                  onClick={() => onViewAsset?.(selectedAsset.id)}
                  className="flex items-center justify-center gap-2 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-black hover:bg-slate-50 transition-all"
                >
                  <FileText size={16} /> XEM HỒ SƠ
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
