import React, { useState, useEffect, useMemo } from 'react';
import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  Polygon, 
  Polyline, 
  CircleMarker, 
  useMap, 
  useMapEvents 
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useDebounce } from '../hooks/useDebounce';
import L from 'leaflet';
import { IndustrialZone, UserRole, GISLayerPoint, LandPlot, Enterprise } from '../types';
import { LayoutGrid, AlertCircle, Users, X, Save, MapPin, Search, Filter, Layers, ChevronRight, Maximize, Activity, Info, Globe, Image as ImageIcon, Download, FileText, CheckCircle2, ExternalLink, Box, Ruler, Trash2, Factory, Building2, Wifi, WifiOff, AlertTriangle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MOCK_GIS_POINTS, MOCK_LAND_PLOTS, MOCK_ENTERPRISES } from '../data/mockData';

// initial map state
const INITIAL_CENTER: [number, number] = [21.0, 107.2];
const INITIAL_ZOOM = 9;

// Fix Leaflet marker icon issue
// @ts-ignore
import markerIcon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const MapController = ({ selectedZone, selectedPlot, selectedPoint, resetTrigger, hasSpatialData }: { selectedZone: IndustrialZone | null, selectedPlot: LandPlot | null, selectedPoint: GISLayerPoint | null, resetTrigger: number, hasSpatialData: boolean }) => {
  const map = useMap();
  
  useEffect(() => {
    if (!hasSpatialData || !map) return;
    
    if (selectedPlot && selectedPlot.boundary && selectedPlot.boundary.length > 0) {
      map.fitBounds(selectedPlot.boundary as any, { padding: [100, 100], animate: true });
    } else if (selectedPoint && selectedPoint.toa_do) {
      map.flyTo(selectedPoint.toa_do, 17, { animate: true });
    } else if (selectedZone) {
      if (selectedZone.boundary && selectedZone.boundary.length > 0) {
        map.fitBounds(selectedZone.boundary as any, { padding: [50, 50], animate: true });
      } else if (selectedZone.toa_do) {
        map.setView(selectedZone.toa_do, 14, { animate: true });
      }
    }
  }, [map, selectedZone, selectedPlot, selectedPoint, hasSpatialData]);

  useEffect(() => {
    if (map && resetTrigger > 0) {
      map.setView(INITIAL_CENTER, INITIAL_ZOOM, { animate: true });
    }
  }, [map, resetTrigger]);

  return null;
};

const MapEvents = ({ onMapClick, isAdding }: { onMapClick: (latlng: { lat: number, lng: number }) => void, isAdding: boolean }) => {
  useMapEvents({
    click(e) {
      if (isAdding) {
        onMapClick(e.latlng);
      }
    },
  });
  return null;
};

const CustomMarker: React.FC<{ zone: IndustrialZone, isSelected: boolean, onClick: () => void }> = ({ zone, isSelected, onClick }) => {
  if (!zone.toa_do) return null;

  const color = zone.trang_thai === 'trong_nhieu' ? '#10b981' : 
                zone.trang_thai === 'trung_binh' ? '#f59e0b' : '#ef4444';
  
  const icon = L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: ${isSelected ? '32px' : '24px'}; height: ${isSelected ? '32px' : '24px'}; border-radius: 50%; border: ${isSelected ? '4px solid #3b82f6' : '3px solid white'}; box-shadow: 0 4px 12px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; transition: all 0.3s ease;">
            <div style="width: ${isSelected ? '12px' : '8px'}; height: ${isSelected ? '12px' : '8px'}; background: white; border-radius: 50%;"></div>
          </div>`,
    iconSize: isSelected ? [32, 32] : [24, 24],
    iconAnchor: isSelected ? [16, 16] : [12, 12]
  });

  return (
    <Marker position={zone.toa_do} icon={icon} eventHandlers={{ click: onClick }}>
      <Popup>
        <div className="p-3 min-w-[240px]">
          <div className="flex justify-between items-start mb-3 border-b border-slate-100 pb-2">
            <div>
              <h3 className="font-black text-slate-900 text-sm italic font-serif leading-tight">
                {zone.ten_kcn}
              </h3>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Mã: {zone.ma_kcn}</p>
            </div>
          </div>
          <div className="space-y-2 text-[11px]">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Tổng diện tích:</span>
              <span className="font-bold text-slate-900">{zone.tong_dien_tich_ha} ha</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Quỹ đất trống:</span>
              <span className="font-bold text-emerald-600">{zone.dien_tich_trong_ha} ha</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Tỷ lệ lấp đầy:</span>
              <span className="font-bold text-blue-600">
                {(zone.tong_dien_tich_ha > 0 ? ((1 - (zone.dien_tich_trong_ha || 0) / zone.tong_dien_tich_ha) * 100) : 0).toFixed(1)}%
              </span>
            </div>
            <div className="pt-2 mt-2 border-t border-slate-50">
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Chủ đầu tư</p>
              <p className="text-[10px] font-medium text-slate-700 line-clamp-1">{zone.chu_dau_tu || 'Đang cập nhật'}</p>
            </div>
          </div>
          <button 
            onClick={onClick}
            className="w-full mt-3 py-2 bg-slate-900 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all"
          >
            Xem chi tiết
          </button>
        </div>
      </Popup>
    </Marker>
  );
};

interface MapViewProps {
  zones: IndustrialZone[];
  role: UserRole;
  onUpdateZones: (zones: IndustrialZone[]) => void;
  initialSelectedZone?: IndustrialZone | null;
  initialSelectedPlot?: LandPlot | null;
  onClearSelection?: () => void;
}

export const MapView: React.FC<MapViewProps> = ({ 
  zones, 
  role, 
  onUpdateZones, 
  initialSelectedZone, 
  initialSelectedPlot,
  onClearSelection 
}) => {
  const [selectedZone, setSelectedZone] = useState<IndustrialZone | null>(initialSelectedZone || null);
  const [selectedPlot, setSelectedPlot] = useState<LandPlot | null>(initialSelectedPlot || null);
  const [selectedPoint, setSelectedPoint] = useState<GISLayerPoint | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newZonePos, setNewZonePos] = useState<{ lat: number; lng: number } | null>(null);
  const [editingZone, setEditingZone] = useState<IndustrialZone | null>(null);
  const [mapSearch, setMapSearch] = useState('');
  const debouncedSearch = useDebounce(mapSearch, 400);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  
  useEffect(() => {
    if (initialSelectedZone) {
      setSelectedZone(initialSelectedZone);
      setSelectedPlot(null);
      setSelectedPoint(null);
      setActiveTab('overview');
    }
    if (initialSelectedPlot) {
      setSelectedPlot(initialSelectedPlot);
      setSelectedPoint(null);
      // Find and select the parent zone if not already selected
      const parentZone = zones.find(z => z.id === initialSelectedPlot.zoneId);
      if (parentZone) setSelectedZone(parentZone);
      setActiveTab('overview'); // Or a specific tab for plots if it exists
    }
  }, [initialSelectedZone, initialSelectedPlot, zones]);

  const [listSearch, setListSearch] = useState('');
  const [mapType, setMapType] = useState<'streets' | 'satellite'>('satellite');
  const [resetTrigger, setResetTrigger] = useState(0);

  // Measurement State
  const [measureMode, setMeasureMode] = useState<'none' | 'distance' | 'area'>('none');
  const [measurePoints, setMeasurePoints] = useState<[number, number][]>([]);
  const [tempPoint, setTempPoint] = useState<[number, number] | null>(null);

  const [visibleLayers, setVisibleLayers] = useState({
    kcn: true,
    nha_dau_tu: false,
    quan_trac: true,
    canh_bao: true,
    lo_dat: true
  });
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'environment' | 'compliance' | 'license' | 'report' | 'lease'>('overview');
  const [showGallery, setShowGallery] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  // Unhappy Case States
  const [isMapServerConnected, setIsMapServerConnected] = useState(true);
  const [spatialWarning, setSpatialWarning] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    ten_kcn: '',
    ma_kcn: '',
    tinh_thanh: '',
    tong_dien_tich_ha: 0,
    dien_tich_trong_ha: 0,
    huyen_thi_xa: '',
    ds_nha_dau_tu: '',
    chu_dau_tu: '',
    nam_thanh_lap: new Date().getFullYear(),
    ha_tang_ky_thuat: '',
    nganh_nghe_thu_hut: '',
    vi_tri_dia_ly: ''
  });

  const [filterStatus, setFilterStatus] = useState<'all' | 'trong_nhieu' | 'trung_binh' | 'gan_day'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const getPlotColor = (status: string) => {
    switch (status) {
      case 'planning': return '#94a3b8'; // slate-400
      case 'clearance': return '#fbbf24'; // amber-400
      case 'ready': return '#10b981'; // emerald-500
      case 'negotiating': return '#3b82f6'; // blue-500
      case 'leased': return '#ef4444'; // red-500
      default: return '#cbd5e1'; // slate-300
    }
  };

  const filteredZones = useMemo(() => {
    return zones.filter(z => {
      if (z.trang_thai === 'draft') return false;
      const matchesSearch = z.ten_kcn.toLowerCase().includes(listSearch.toLowerCase()) ||
                           z.ma_kcn.toLowerCase().includes(listSearch.toLowerCase());
      const matchesStatus = filterStatus === 'all' || z.trang_thai === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [zones, listSearch, filterStatus]);

  const handleAddZone = () => {
    setIsAdding(true);
    setFormData({ 
      ten_kcn: '', 
      ma_kcn: '', 
      tinh_thanh: '', 
      tong_dien_tich_ha: 0, 
      dien_tich_trong_ha: 0, 
      huyen_thi_xa: '', 
      ds_nha_dau_tu: '',
      chu_dau_tu: '',
      nam_thanh_lap: new Date().getFullYear(),
      ha_tang_ky_thuat: '',
      nganh_nghe_thu_hut: '',
      vi_tri_dia_ly: ''
    });
  };

  const saveNewZone = () => {
    if (!newZonePos) return;
    const newZone: IndustrialZone = {
      id: Math.random().toString(36).substr(2, 9),
      ten_kcn: formData.ten_kcn,
      ma_kcn: formData.ma_kcn || `KCN_${formData.ten_kcn.toUpperCase().replace(/\s+/g, '_')}`,
      tinh_thanh: formData.tinh_thanh || 'Chưa xác định',
      toa_do: newZonePos,
      tong_dien_tich_ha: formData.tong_dien_tich_ha,
      dien_tich_trong_ha: formData.dien_tich_trong_ha,
      huyen_thi_xa: formData.huyen_thi_xa,
      ds_nha_dau_tu: formData.ds_nha_dau_tu.split(',').map(s => s.trim()).filter(s => s),
      chu_dau_tu: formData.chu_dau_tu,
      nam_thanh_lap: formData.nam_thanh_lap,
      ha_tang_ky_thuat: formData.ha_tang_ky_thuat.split(',').map(s => s.trim()).filter(s => s),
      nganh_nghe_thu_hut: formData.nganh_nghe_thu_hut.split(',').map(s => s.trim()).filter(s => s),
      vi_tri_dia_ly: formData.vi_tri_dia_ly,
      last_updated: new Date().toISOString(),
      trang_thai: formData.dien_tich_trong_ha / formData.tong_dien_tich_ha > 0.5 ? 'active' : 'implementing'
    };
    onUpdateZones([...zones, newZone]);
    setIsAdding(false);
    setNewZonePos(null);
  };

  const startEdit = (zone: IndustrialZone) => {
    setEditingZone(zone);
    setFormData({
      ten_kcn: zone.ten_kcn,
      ma_kcn: zone.ma_kcn,
      tinh_thanh: zone.tinh_thanh,
      tong_dien_tich_ha: zone.tong_dien_tich_ha,
      dien_tich_trong_ha: zone.dien_tich_trong_ha,
      huyen_thi_xa: zone.huyen_thi_xa,
      ds_nha_dau_tu: zone.ds_nha_dau_tu.join(', '),
      chu_dau_tu: zone.chu_dau_tu || '',
      nam_thanh_lap: zone.nam_thanh_lap || new Date().getFullYear(),
      ha_tang_ky_thuat: (zone.ha_tang_ky_thuat || []).join(', '),
      nganh_nghe_thu_hut: (zone.nganh_nghe_thu_hut || []).join(', '),
      vi_tri_dia_ly: zone.vi_tri_dia_ly || ''
    });
  };

  const saveEdit = () => {
    if (!editingZone) return;
    const updatedZones = zones.map(z => {
      if (z.id === editingZone.id) {
        return {
          ...z,
          ...formData,
          ds_nha_dau_tu: formData.ds_nha_dau_tu.split(',').map(s => s.trim()).filter(s => s),
          ha_tang_ky_thuat: formData.ha_tang_ky_thuat.split(',').map(s => s.trim()).filter(s => s),
          nganh_nghe_thu_hut: formData.nganh_nghe_thu_hut.split(',').map(s => s.trim()).filter(s => s),
          last_updated: new Date().toISOString(),
          trang_thai: (formData.dien_tich_trong_ha / formData.tong_dien_tich_ha > 0.5 ? 'active' : 'implementing') as IndustrialZone['trang_thai']
        };
      }
      return z;
    });
    onUpdateZones(updatedZones);
    setEditingZone(null);
  };

  const searchSuggestions = useMemo(() => {
    if (!debouncedSearch || debouncedSearch.length < 2) return [];
    
    const results: any[] = [];
    const term = debouncedSearch.toLowerCase();

    // Search Zones
    zones.forEach(z => {
      if (z.ten_kcn.toLowerCase().includes(term) || z.ma_kcn.toLowerCase().includes(term)) {
        results.push({ type: 'zone', data: z, label: z.ten_kcn, sublabel: z.ma_kcn });
      }
    });

    // Search Points (Investors)
    MOCK_GIS_POINTS.forEach(p => {
      if (p.name.toLowerCase().includes(term)) {
        results.push({ type: 'point', data: p, label: p.name, sublabel: p.type === 'investor' ? 'Nhà đầu tư' : 'Điểm kỹ thuật' });
      }
    });

    // Search Enterprises
    MOCK_ENTERPRISES.forEach(e => {
      if (e.name.toLowerCase().includes(term)) {
        results.push({ type: 'enterprise', data: e, label: e.name, sublabel: 'Doanh nghiệp' });
      }
    });

    return results.slice(0, 10);
  }, [debouncedSearch, zones]);

  const handleSelectSearchResult = (result: any) => {
    setShowSearchSuggestions(false);
    setMapSearch(result.label);
    setSpatialWarning(null);
    
    if (result.type === 'zone') {
      const zone = result.data as IndustrialZone;
      if (!zone.toa_do && (!zone.boundary || zone.boundary.length === 0)) {
        setSpatialWarning("Thực thể này chưa được số hóa tọa độ trên bản đồ. Vui lòng cập nhật dữ liệu không gian.");
      }
      setSelectedZone(zone);
      setSelectedPlot(null);
      setSelectedPoint(null);
      setActiveTab('overview');
    } else if (result.type === 'point') {
      const point = result.data as GISLayerPoint;
      if (!point.toa_do) {
        setSpatialWarning("Thực thể này chưa được số hóa tọa độ trên bản đồ. Vui lòng cập nhật dữ liệu không gian.");
      }
      setSelectedPoint(point);
      setSelectedZone(null);
      setSelectedPlot(null);
      setActiveTab('overview');
    } else if (result.type === 'enterprise') {
      const enterprise = result.data as Enterprise;
      const zone = zones.find(z => z.id === enterprise.industrialZoneId);
      
      if (!zone || (!zone.toa_do && (!zone.boundary || zone.boundary.length === 0))) {
        setSpatialWarning("Thực thể này chưa được số hóa tọa độ trên bản đồ. Vui lòng cập nhật dữ liệu không gian.");
      }
      
      // Still open panel
      setSelectedZone(zone || null);
      setSelectedPlot(null);
      setSelectedPoint(null);
      setActiveTab('overview');
    }
  };

  // Spatial Calculation Helpers
  const calculateDistance = (pts: [number, number][]) => {
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      total += L.latLng(pts[i]).distanceTo(L.latLng(pts[i+1]));
    }
    return total;
  };

  const calculateArea = (pts: [number, number][]) => {
    if (pts.length < 3) return 0;
    // Simple Shoelace formula for small areas on WGS84 (approximate for demo)
    // For production, use a proper library like @turf/area
    let area = 0;
    const radius = 6378137; // Earth radius in meters
    const toRad = Math.PI / 180;

    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      area += (p2[1] * toRad - p1[1] * toRad) * (2 + Math.sin(p1[0] * toRad) + Math.sin(p2[0] * toRad));
    }
    area = Math.abs(area * radius * radius / 2.0);
    return area;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMeasureMode('none');
        setMeasurePoints([]);
        setTempPoint(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const MapInteraction = () => {
    useMapEvents({
      click(e) {
        if (measureMode !== 'none') {
          setMeasurePoints(prev => [...prev, [e.latlng.lat, e.latlng.lng]]);
        }
      },
      mousemove(e) {
        if (measureMode !== 'none' && measurePoints.length > 0) {
          setTempPoint([e.latlng.lat, e.latlng.lng]);
        }
      },
      dblclick(e) {
        if (measureMode === 'area' && measurePoints.length >= 3) {
          // Double click to finish polygon is handled by Leaflet's default, 
          // but we can use it to finalize our logic if needed.
        }
      }
    });
    return null;
  };

  return (
    <div className="h-full w-full flex overflow-hidden">
      {/* Map Section */}
      <div className="flex-1 relative h-full">
        <MapContainer 
          center={INITIAL_CENTER} 
          zoom={INITIAL_ZOOM} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          {mapType === 'streets' ? (
            isMapServerConnected && (
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
            )
          ) : (
            isMapServerConnected && (
              <TileLayer
                attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              />
            )
          )}
          
          <MapController 
            selectedZone={selectedZone} 
            selectedPlot={selectedPlot} 
            selectedPoint={selectedPoint} 
            resetTrigger={resetTrigger} 
            hasSpatialData={!spatialWarning}
          />
          <MapEvents onMapClick={setNewZonePos} isAdding={isAdding} />
          <MapInteraction />
          
          {/* Measurement Visuals */}
          {measurePoints.length > 0 && (
            <>
              {measureMode === 'distance' && (
                <Polyline 
                  positions={[...measurePoints, ...(tempPoint ? [tempPoint] : [])]} 
                  pathOptions={{ color: '#3b82f6', dashArray: '10, 10', weight: 3 }} 
                />
              )}
              {measureMode === 'area' && (
                <Polygon 
                  positions={[...measurePoints, ...(tempPoint ? [tempPoint] : [])]} 
                  pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.3, weight: 2 }} 
                />
              )}
              {measurePoints.map((p, i) => (
                <CircleMarker 
                  key={i} 
                  center={p} 
                  radius={4} 
                  pathOptions={{ color: 'white', fillColor: '#3b82f6', fillOpacity: 1, weight: 2 }} 
                />
              ))}
              
              {/* Measurement Labels */}
              {measureMode === 'distance' && (
                <div className="absolute z-[1000] pointer-events-none" style={{ left: '50%', bottom: '100px', transform: 'translateX(-50%)' }}>
                  <div className="bg-slate-900 text-white px-4 py-2 rounded-full text-xs font-bold shadow-2xl border border-white/20">
                    Tổng chiều dài: {((calculateDistance([...measurePoints, ...(tempPoint ? [tempPoint] : [])]) / 1000) || 0).toFixed(2)} km
                  </div>
                </div>
              )}
              {measureMode === 'area' && measurePoints.length >= 3 && (
                <div className="absolute z-[1000] pointer-events-none" style={{ left: '50%', bottom: '100px', transform: 'translateX(-50%)' }}>
                  <div className="bg-slate-900 text-white px-4 py-2 rounded-full text-xs font-bold shadow-2xl border border-white/20">
                    Tổng diện tích: {((calculateArea([...measurePoints, ...(tempPoint ? [tempPoint] : [])]) / 10000) || 0).toFixed(2)} ha
                  </div>
                </div>
              )}
            </>
          )}
          
          {visibleLayers.kcn && zones.map(zone => (
            <React.Fragment key={zone.id}>
              {zone.toa_do && (
                <CustomMarker 
                  zone={zone} 
                  isSelected={selectedZone?.id === zone.id}
                  onClick={() => {
                    setSelectedZone(zone);
                    setSelectedPlot(null);
                    setActiveTab('overview');
                  }} 
                />
              )}
              {zone.boundary && zone.boundary.length > 0 && (
                <Polygon 
                  positions={zone.boundary}
                  pathOptions={{
                    color: selectedZone?.id === zone.id ? '#3b82f6' : '#94a3b8',
                    fillColor: selectedZone?.id === zone.id ? '#3b82f6' : '#cbd5e1',
                    fillOpacity: selectedZone?.id === zone.id ? 0.2 : 0.1,
                    weight: selectedZone?.id === zone.id ? 3 : 1,
                    dashArray: selectedZone?.id === zone.id ? '' : '5, 5'
                  }}
                  eventHandlers={{
                    click: () => {
                      setSelectedZone(zone);
                      setSelectedPlot(null);
                      setActiveTab('overview');
                    }
                  }}
                />
              )}
            </React.Fragment>
          ))}

          {visibleLayers.lo_dat && MOCK_LAND_PLOTS.map(plot => (
            <Polygon 
              key={plot.id}
              positions={plot.boundary}
              pathOptions={{
                color: selectedPlot?.id === plot.id ? '#3b82f6' : getPlotColor(plot.status),
                fillColor: selectedPlot?.id === plot.id ? '#3b82f6' : getPlotColor(plot.status),
                fillOpacity: selectedPlot?.id === plot.id ? 0.4 : 0.2,
                weight: selectedPlot?.id === plot.id ? 3 : 1
              }}
              eventHandlers={{
                click: () => {
                  setSelectedPlot(plot);
                  setSelectedZone(null);
                  setActiveTab('overview');
                }
              }}
            />
          ))}

          {/* Render GIS Points based on layers */}
          {MOCK_GIS_POINTS.map(point => {
            if (!point.toa_do) return null;
            if (point.type === 'investor' && !visibleLayers.nha_dau_tu) return null;
            if (point.type === 'monitoring' && !visibleLayers.quan_trac) return null;
            if (point.type === 'alert' && !visibleLayers.canh_bao) return null;

            const icon = L.divIcon({
              className: 'custom-div-icon',
              html: `<div style="background-color: ${
                point.type === 'investor' ? '#3b82f6' : 
                point.type === 'monitoring' ? '#8b5cf6' : 
                point.severity === 'high' ? '#ef4444' : point.severity === 'medium' ? '#f59e0b' : '#f43f5e'
              }; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.2); display: flex; items-center justify-center;">
                ${point.type === 'alert' ? '<div style="width: 4px; height: 4px; background: white; border-radius: 50%;"></div>' : ''}
              </div>`,
              iconSize: [20, 20],
              iconAnchor: [10, 10]
            });

            return (
              <Marker key={point.id} position={point.toa_do} icon={icon}>
                <Popup>
                  <div className="p-2 min-w-[180px]">
                    <div className="flex items-center gap-2 mb-2">
                      {point.type === 'investor' && <Users size={14} className="text-blue-500" />}
                      {point.type === 'monitoring' && <Activity size={14} className="text-purple-500" />}
                      {point.type === 'alert' && <AlertCircle size={14} className="text-red-500" />}
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        {point.type === 'investor' ? 'Nhà đầu tư' : point.type === 'monitoring' ? 'Điểm quan trắc' : 'Cảnh báo'}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 mb-1">{point.name}</h4>
                    {point.status && <p className="text-[10px] text-slate-500 font-medium">Trạng thái: <span className="text-blue-600">{point.status}</span></p>}
                    {point.details && <p className="text-[10px] text-slate-500 mt-1 italic">{point.details}</p>}
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {newZonePos && (
            <Marker position={newZonePos} icon={L.divIcon({
              className: 'custom-div-icon',
              html: `<div style="background-color: #6366f1; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            })} />
          )}
        </MapContainer>

        {/* Connection Simulation Button */}
        <div className="absolute top-4 left-4 z-[1000]">
          <button 
            onClick={() => {
              if (isMapServerConnected) {
                setIsMapServerConnected(false);
                setMapError("Mất kết nối với Máy chủ Bản đồ. Vui lòng kiểm tra lại đường truyền hoặc liên hệ IT.");
              } else {
                setIsMapServerConnected(true);
                setMapError(null);
              }
            }}
            className={`p-3 rounded-xl shadow-xl transition-all ${isMapServerConnected ? 'bg-white/90 text-emerald-600' : 'bg-rose-600 text-white'}`}
            title={isMapServerConnected ? "Mô phỏng mất kết nối" : "Khôi phục kết nối"}
          >
            {isMapServerConnected ? <Wifi size={20} /> : <WifiOff size={20} />}
          </button>
        </div>

        {/* Map Error Overlay */}
        <AnimatePresence>
          {mapError && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[2000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center border border-slate-100">
                <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <WifiOff size={32} />
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2 italic font-serif">Lỗi kết nối</h3>
                <p className="text-sm text-slate-500 font-medium leading-relaxed mb-8">
                  {mapError}
                </p>
                <button 
                  onClick={() => {
                    setIsMapServerConnected(true);
                    setMapError(null);
                  }}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20"
                >
                  <RefreshCw size={18} />
                  Tải lại bản đồ
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Spatial Warning Toast */}
        <AnimatePresence>
          {spatialWarning && (
            <motion.div 
              initial={{ opacity: 0, y: -20, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: -20, x: '-50%' }}
              className="absolute top-20 left-1/2 z-[1500] w-full max-w-md px-4"
            >
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-2xl flex items-start gap-4">
                <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
                  <AlertTriangle size={20} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-amber-900 leading-tight">Cảnh báo dữ liệu không gian</p>
                  <p className="text-xs text-amber-700 mt-1 font-medium">{spatialWarning}</p>
                </div>
                <button 
                  onClick={() => setSpatialWarning(null)}
                  className="text-amber-400 hover:text-amber-600 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map Search Overlay */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-md px-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm KCN, doanh nghiệp..."
              value={mapSearch}
              onChange={(e) => {
                setMapSearch(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => setShowSearchSuggestions(true)}
              className="w-full pl-12 pr-4 py-3 bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl shadow-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-sm font-medium"
            />
            
            <AnimatePresence>
              {showSearchSuggestions && mapSearch.length >= 2 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-80 overflow-y-auto custom-scrollbar"
                >
                  {searchSuggestions.length > 0 ? (
                    searchSuggestions.map((res, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectSearchResult(res)}
                        className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors text-left border-b border-slate-50 last:border-0"
                      >
                        <div className={`p-2 rounded-xl ${res.type === 'zone' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                          {res.type === 'zone' ? <Factory size={18} /> : <Building2 size={18} />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{res.label}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{res.sublabel}</p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-sm text-slate-400 italic">Không tìm thấy kết quả phù hợp.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Measurement Toolbar */}
        <div className="absolute bottom-20 left-4 z-[1000] flex flex-col gap-2">
          <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl shadow-2xl p-1.5 flex flex-col gap-1">
            <button 
              onClick={() => {
                setMeasureMode(measureMode === 'distance' ? 'none' : 'distance');
                setMeasurePoints([]);
                setTempPoint(null);
              }}
              className={`p-3 rounded-xl transition-all ${measureMode === 'distance' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              title="Đo khoảng cách"
            >
              <Ruler size={20} />
            </button>
            <button 
              onClick={() => {
                setMeasureMode(measureMode === 'area' ? 'none' : 'area');
                setMeasurePoints([]);
                setTempPoint(null);
              }}
              className={`p-3 rounded-xl transition-all ${measureMode === 'area' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              title="Đo diện tích"
            >
              <Box size={20} />
            </button>
            {(measurePoints.length > 0 || measureMode !== 'none') && (
              <button 
                onClick={() => {
                  setMeasureMode('none');
                  setMeasurePoints([]);
                  setTempPoint(null);
                }}
                className="p-3 text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                title="Xóa kết quả đo"
              >
                <Trash2 size={20} />
              </button>
            )}
          </div>
        </div>

        {/* Map Controls */}
        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
          <button 
            onClick={() => setResetTrigger(prev => prev + 1)}
            className="p-3 bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl text-slate-600 hover:text-blue-600 transition-all"
            title="Đưa về trung tâm (Reset View)"
          >
            <Maximize size={20} />
          </button>
          <button 
            onClick={() => setMapType(mapType === 'streets' ? 'satellite' : 'streets')}
            className="p-3 bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl text-slate-600 hover:text-blue-600 transition-all"
            title="Đổi lớp bản đồ (Vệ tinh/Đường)"
          >
            <Globe size={20} />
          </button>
          <div className="relative">
            <button 
              onClick={() => setShowLayerMenu(!showLayerMenu)}
              className={`p-3 bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl transition-all ${showLayerMenu ? 'text-blue-600 ring-2 ring-blue-500/20' : 'text-slate-600 hover:text-blue-600'}`}
              title="Quản lý lớp dữ liệu"
            >
              <Layers size={20} />
            </button>
            <AnimatePresence>
              {showLayerMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-[1001]"
                >
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">LỚP DỮ LIỆU</h4>
                  <div className="space-y-3">
                    {[
                      { id: 'kcn', label: 'Khu công nghiệp', color: 'bg-emerald-500' },
                      { id: 'lo_dat', label: 'Lô đất', color: 'bg-amber-500' },
                      { id: 'nha_dau_tu', label: 'Nhà đầu tư', color: 'bg-blue-500' },
                      { id: 'quan_trac', label: 'Điểm quan trắc', color: 'bg-purple-500' },
                      { id: 'canh_bao', label: 'Cảnh báo/Sự cố', color: 'bg-red-500' }
                    ].map(layer => (
                      <label key={layer.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center">
                          <input 
                            type="checkbox" 
                            checked={visibleLayers[layer.id as keyof typeof visibleLayers]}
                            onChange={() => setVisibleLayers(prev => ({ ...prev, [layer.id]: !prev[layer.id as keyof typeof visibleLayers] }))}
                            className="w-5 h-5 rounded-md border-2 border-slate-200 text-blue-600 focus:ring-blue-500/20 transition-all cursor-pointer"
                          />
                        </div>
                        <div className={`w-3 h-3 rounded-full ${layer.color}`} />
                        <span className="text-xs font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{layer.label}</span>
                      </label>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="relative">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`p-3 bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl shadow-xl transition-all ${showFilters ? 'text-blue-600 ring-2 ring-blue-500/20' : 'text-slate-600 hover:text-blue-600'}`}
              title="Bộ lọc"
            >
              <Filter size={20} />
            </button>
            <AnimatePresence>
              {showFilters && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-[1001]"
                >
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Lọc theo trạng thái</h4>
                  <div className="space-y-2">
                    {[
                      { id: 'all', label: 'Tất cả', color: 'bg-slate-100 text-slate-600' },
                      { id: 'trong_nhieu', label: 'Quỹ đất lớn (>50%)', color: 'bg-emerald-100 text-emerald-700' },
                      { id: 'trung_binh', label: 'Quỹ đất vừa (20-50%)', color: 'bg-amber-100 text-amber-700' },
                      { id: 'gan_day', label: 'Sắp hết quỹ đất (<20%)', color: 'bg-rose-100 text-rose-700' }
                    ].map(f => (
                      <button
                        key={f.id}
                        onClick={() => setFilterStatus(f.id as any)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold transition-all ${
                          filterStatus === f.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {f.label}
                        {filterStatus === f.id && <ChevronRight size={14} />}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Role Badge */}
        <div className="absolute bottom-4 left-4 z-[1000]">
          <div className="px-4 py-2 bg-slate-900/80 backdrop-blur text-white rounded-xl text-[10px] font-black tracking-widest uppercase border border-white/10 shadow-2xl">
            {role === 'can_bo' ? 'Chế độ: Cập nhật dữ liệu' : 'Chế độ: Theo dõi & Giám sát'}
          </div>
        </div>

        {/* Add Button for Can Bo */}
        {role === 'can_bo' && !isAdding && !editingZone && (
          <button 
            onClick={handleAddZone}
            className="absolute bottom-4 right-4 z-[1000] bg-blue-600 text-white px-6 py-3 rounded-xl shadow-2xl hover:bg-blue-700 transition-all flex items-center gap-2 font-bold text-sm"
          >
            <MapPin size={18} />
            Thêm KCN mới
          </button>
        )}
      </div>

      {/* Right Sidebar Section */}
      <div className={`w-96 bg-white border-l border-slate-200 flex flex-col shrink-0 overflow-hidden relative ${measureMode !== 'none' ? 'cursor-crosshair' : ''}`}>
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Quản lý Quỹ đất & KCN</h2>
            {(selectedZone || selectedPlot || selectedPoint) && (
              <button 
                onClick={() => {
                  setSelectedZone(null);
                  setSelectedPlot(null);
                  setSelectedPoint(null);
                }}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
              >
                <ChevronRight size={14} className="rotate-180" />
                Quay lại danh sách
              </button>
            )}
          </div>
          {!selectedZone && !selectedPlot && !selectedPoint && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Tổng quỹ đất</p>
                  <p className="text-sm font-black text-slate-900">
                    {zones.reduce((acc, z) => acc + (z.tong_dien_tich_ha || 0), 0).toLocaleString()} ha
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Đất trống sẵn sàng</p>
                  <p className="text-sm font-black text-emerald-600">
                    {zones.reduce((acc, z) => acc + (z.dien_tich_trong_ha || 0), 0).toLocaleString()} ha
                  </p>
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm KCN..."
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {!selectedZone && !selectedPlot && !selectedPoint && (
            <div className="p-4 space-y-3">
              {filteredZones.map((zone) => {
                const isUnderConstruction = zone.trang_thai === 'draft' || zone.ten_kcn.includes('Nam Sơn') || zone.ten_kcn.includes('Gia Bình');
                
                return (
                  <motion.div
                    key={zone.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSelectedZone(zone);
                      setActiveTab('overview');
                    }}
                    className="p-4 rounded-2xl border bg-white border-slate-100 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-sm font-bold text-slate-900 leading-tight pr-2">
                        {zone.ten_kcn}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-widest ${
                        isUnderConstruction 
                          ? 'bg-amber-100 text-amber-700' 
                          : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {isUnderConstruction ? 'Đang XD' : 'Đang HĐ'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Tổng diện tích</p>
                        <p className="text-xs font-bold text-slate-700">{zone.tong_dien_tich_ha} ha</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Quỹ đất trống</p>
                        <p className="text-xs font-bold text-emerald-600">{zone.dien_tich_trong_ha} ha</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail Panel Overlay (US 04.03) */}
        <AnimatePresence>
          {(selectedZone || selectedPlot || selectedPoint) && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-white z-50 flex flex-col shadow-[-10px_0_30px_rgba(0,0,0,0.1)]"
            >
              {/* Header */}
              <div className="p-6 bg-slate-900 text-white">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-black italic font-serif tracking-tight leading-tight mb-1">
                      {selectedZone ? selectedZone.ten_kcn : selectedPlot ? `Lô đất ${selectedPlot.code}` : selectedPoint?.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">
                      {selectedZone 
                        ? `Chủ đầu tư: ${selectedZone.chu_dau_tu || 'Đang cập nhật'}`
                        : selectedPlot 
                        ? `KCN: ${zones.find(z => z.id === selectedPlot?.zoneId)?.ten_kcn || 'N/A'}`
                        : selectedPoint?.type === 'investor' ? 'Doanh nghiệp / Nhà đầu tư' : 'Điểm kỹ thuật / Cảnh báo'
                      }
                    </p>
                    <div className="flex items-center gap-2 mt-3 text-[10px] text-blue-400 font-bold">
                      <MapPin size={12} />
                      <span>
                        {selectedZone 
                          ? (selectedZone.toa_do 
                              ? `${(selectedZone.toa_do.lat ?? 0).toFixed(4)}, ${(selectedZone.toa_do.lng ?? 0).toFixed(4)}`
                              : 'Chưa có tọa độ')
                          : selectedPlot
                          ? (selectedPlot.boundary && selectedPlot.boundary.length > 0 && selectedPlot.boundary[0]
                              ? `${(selectedPlot.boundary[0][0] ?? 0).toFixed(4)}, ${(selectedPlot.boundary[0][1] ?? 0).toFixed(4)}`
                              : 'Chưa có tọa độ')
                          : selectedPoint
                          ? (selectedPoint.toa_do 
                              ? `${(selectedPoint.toa_do.lat ?? 0).toFixed(4)}, ${(selectedPoint.toa_do.lng ?? 0).toFixed(4)}`
                              : 'Chưa có tọa độ')
                          : 'N/A'
                        }
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setShowGallery(true)}
                      className="p-2.5 bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-lg shadow-blue-600/20"
                      title="Xem ảnh thực địa"
                    >
                      <ImageIcon size={18} />
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedZone(null);
                        setSelectedPlot(null);
                        setSelectedPoint(null);
                      }}
                      className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Tabs Navigation */}
              <div className="flex border-b border-slate-100 px-4 bg-slate-50">
                {[
                  { id: 'overview', label: 'Tổng quan' },
                  { id: 'environment', label: 'Môi trường' },
                  { id: 'compliance', label: 'Tuân thủ' },
                  { id: 'license', label: 'Giấy phép' },
                  { id: 'report', label: 'Báo cáo' },
                  ...(selectedPlot ? [{ id: 'lease', label: 'Hợp đồng' }] : [])
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-4 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${
                      activeTab === tab.id ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.div 
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-t-full" 
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {activeTab === 'overview' && (
                      <div className="space-y-6">
                        {selectedZone ? (
                          <>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Tỷ lệ lấp đầy</p>
                                <p className="text-xl font-black text-blue-600">
                                  {(selectedZone.tong_dien_tich_ha > 0 ? ((1 - selectedZone.dien_tich_trong_ha / selectedZone.tong_dien_tich_ha) * 100) : 0).toFixed(1)}%
                                </p>
                              </div>
                              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Diện tích trống</p>
                                <p className="text-xl font-black text-emerald-600">{selectedZone.dien_tich_trong_ha} ha</p>
                              </div>
                            </div>
                            
                            <section className="space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Users size={14} />
                                Danh sách doanh nghiệp ({selectedZone.ds_nha_dau_tu.length})
                              </h4>
                              <div className="space-y-2">
                                {selectedZone.ds_nha_dau_tu.map((n, idx) => (
                                  <div key={idx} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl hover:shadow-sm transition-all">
                                    <span className="text-xs font-bold text-slate-700">{n}</span>
                                    <ExternalLink size={12} className="text-slate-300" />
                                  </div>
                                ))}
                              </div>
                            </section>
                          </>
                        ) : selectedPlot ? (
                          <>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Diện tích lô</p>
                                <p className="text-xl font-black text-blue-600">{selectedPlot?.area_ha} ha</p>
                              </div>
                              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                                <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-widest mb-1">Trạng thái</p>
                                <p className={`text-sm font-black uppercase tracking-widest ${
                                  selectedPlot?.status === 'available' ? 'text-emerald-600' : 
                                  selectedPlot?.status === 'occupied' ? 'text-amber-600' : 'text-rose-600'
                                }`}>
                                  {selectedPlot?.status === 'available' ? 'Sẵn sàng' : 
                                   selectedPlot?.status === 'occupied' ? 'Đã cho thuê' : 'Đã giữ chỗ'}
                                </p>
                              </div>
                            </div>

                            <section className="space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Box size={14} />
                                Thông tin chi tiết
                              </h4>
                              <div className="space-y-3">
                                <div className="p-3 bg-white border border-slate-100 rounded-xl">
                                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Mục đích sử dụng</p>
                                  <p className="text-xs font-bold text-slate-700">{selectedPlot?.usage_type}</p>
                                </div>
                                {selectedPlot?.owner && (
                                  <div className="p-3 bg-white border border-slate-100 rounded-xl">
                                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">Đơn vị thuê</p>
                                    <p className="text-xs font-bold text-slate-700">{selectedPlot.owner}</p>
                                  </div>
                                )}
                              </div>
                            </section>
                          </>
                        ) : (
                          <div className="space-y-6">
                            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                              <p className="text-[9px] text-blue-400 font-bold uppercase tracking-widest mb-1">Trạng thái</p>
                              <p className="text-sm font-bold text-blue-700">{selectedPoint?.status || 'Đang hoạt động'}</p>
                            </div>
                            <section className="space-y-4">
                              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Info size={14} />
                                Chi tiết thực thể
                              </h4>
                              <div className="p-4 bg-white border border-slate-100 rounded-xl">
                                <p className="text-xs text-slate-600 leading-relaxed">{selectedPoint?.details || 'Không có mô tả chi tiết.'}</p>
                              </div>
                            </section>
                          </div>
                        )}
                      </div>
                    )}

                    {activeTab === 'environment' && (
                      <div className="space-y-6">
                        <section className="space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Activity size={14} />
                            Điểm quan trắc
                          </h4>
                          <div className="space-y-2">
                            {MOCK_GIS_POINTS.filter(p => p.type === 'monitoring' && (
                              selectedZone ? p.name.includes(selectedZone.ten_kcn.split(' ').pop() || '') : 
                              selectedPlot ? p.name.includes(selectedPlot.code) : 
                              selectedPoint ? p.id === selectedPoint.id : false
                            )).map(p => (
                              <div key={p.id} className="p-3 bg-purple-50 border border-purple-100 rounded-xl">
                                <p className="text-xs font-bold text-purple-900">{p.name}</p>
                                <p className="text-[10px] text-purple-600 mt-1">{p.details || 'Đang hoạt động bình thường'}</p>
                              </div>
                            ))}
                            {MOCK_GIS_POINTS.filter(p => p.type === 'monitoring' && (
                              selectedZone ? p.name.includes(selectedZone.ten_kcn.split(' ').pop() || '') : 
                              selectedPlot ? p.name.includes(selectedPlot.code) : 
                              selectedPoint ? p.id === selectedPoint.id : false
                            )).length === 0 && (
                              <p className="text-xs text-slate-400 italic text-center py-4">Chưa có điểm quan trắc.</p>
                            )}
                          </div>
                        </section>

                        <section className="space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <AlertCircle size={14} />
                            Cảnh báo đang mở
                          </h4>
                          <div className="space-y-2">
                            {MOCK_GIS_POINTS.filter(p => p.type === 'alert' && (
                              selectedZone ? p.name.includes(selectedZone.ten_kcn.split(' ').pop() || '') : 
                              selectedPlot ? p.name.includes(selectedPlot.code) : 
                              selectedPoint ? p.id === selectedPoint.id : false
                            )).map(p => (
                              <div key={p.id} className={`p-3 border rounded-xl ${
                                p.severity === 'high' ? 'bg-red-50 border-red-100 text-red-900' : 'bg-amber-50 border-amber-100 text-amber-900'
                              }`}>
                                <p className="text-xs font-bold">{p.name}</p>
                                <p className="text-[10px] opacity-80 mt-1">{p.details}</p>
                              </div>
                            ))}
                            {MOCK_GIS_POINTS.filter(p => p.type === 'alert' && (
                              selectedZone ? p.name.includes(selectedZone.ten_kcn.split(' ').pop() || '') : 
                              selectedPlot ? p.name.includes(selectedPlot.code) : 
                              selectedPoint ? p.id === selectedPoint.id : false
                            )).length === 0 && (
                              <p className="text-xs text-slate-400 italic text-center py-8">Không có cảnh báo nào.</p>
                            )}
                          </div>
                        </section>
                      </div>
                    )}

                    {activeTab === 'compliance' && (
                      <div className="space-y-6">
                        <div className="p-6 bg-slate-900 rounded-[32px] text-center text-white relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full -mr-16 -mt-16" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Điểm tuân thủ</p>
                          <p className="text-5xl font-black italic font-serif">
                            {selectedZone ? (selectedZone.compliance_score || 0) : selectedPlot ? (selectedPlot.compliance_score || 0) : 0}
                            <span className="text-xl text-slate-500 not-italic font-sans">/100</span>
                          </p>
                        </div>

                        <section className="space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vi phạm & Khắc phục</h4>
                          <div className="space-y-3">
                            {selectedZone?.violations?.map(v => (
                              <div key={v.id} className="p-4 bg-white border border-slate-100 rounded-2xl flex justify-between items-center">
                                <div>
                                  <p className="text-xs font-bold text-slate-900">{v.title}</p>
                                  <p className="text-[10px] text-slate-400 mt-1">{v.date}</p>
                                </div>
                                <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                  v.status === 'closed' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                                }`}>
                                  {v.status === 'closed' ? 'Đã đóng' : 'Mở'}
                                </span>
                              </div>
                            ))}
                            {(!selectedZone || !selectedZone.violations || selectedZone.violations.length === 0) && (
                              <p className="text-xs text-slate-400 italic text-center py-8">Không có vi phạm nào.</p>
                            )}
                          </div>
                        </section>
                      </div>
                    )}

                    {activeTab === 'license' && (
                      <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tình trạng giấy phép</h4>
                        <div className="space-y-3">
                          {selectedZone?.licenses?.map(l => (
                            <div key={l.id} className="p-4 bg-white border border-slate-100 rounded-2xl">
                              <div className="flex justify-between items-start mb-2">
                                <p className="text-xs font-bold text-slate-900">{l.enterprise}</p>
                                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                  l.status === 'valid' ? 'bg-emerald-100 text-emerald-700' : 
                                  l.status === 'expiring' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                                }`}>
                                  {l.status === 'valid' ? 'Hợp lệ' : l.status === 'expiring' ? 'Sắp hết hạn' : 'Hết hạn'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500">{l.type}</p>
                              <p className="text-[10px] text-slate-400 mt-1 italic">Hạn: {l.expiry}</p>
                            </div>
                          ))}
                          {(!selectedZone || !selectedZone.licenses || selectedZone.licenses.length === 0) && (
                            <p className="text-xs text-slate-400 italic text-center py-8">Chưa có dữ liệu giấy phép.</p>
                          )}
                        </div>
                      </div>
                    )}

                    {activeTab === 'report' && (
                      <div className="grid grid-cols-1 gap-3">
                        {[
                          { title: `Báo cáo Môi trường ${selectedZone ? 'KCN' : selectedPlot ? 'Lô đất' : 'Thực thể'}`, format: 'PDF', color: 'text-rose-600', bg: 'bg-rose-50' },
                          { title: `Báo cáo Tuân thủ ${selectedZone ? 'KCN' : selectedPlot ? 'Lô đất' : 'Thực thể'}`, format: 'Excel', color: 'text-emerald-600', bg: 'bg-emerald-50' },
                          { title: `Báo cáo Tổng hợp ${selectedZone ? 'KCN' : selectedPlot ? 'Lô đất' : 'Thực thể'}`, format: 'Word', color: 'text-blue-600', bg: 'bg-blue-50' }
                        ].map((rep, idx) => (
                          <div key={idx} className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between group hover:border-blue-200 transition-all cursor-pointer">
                            <div className="flex items-center gap-4">
                              <div className={`p-3 ${rep.bg} ${rep.color} rounded-xl`}>
                                <FileText size={20} />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-slate-900">{rep.title}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{rep.format}</p>
                              </div>
                            </div>
                            <Download size={18} className="text-slate-300 group-hover:text-blue-600 transition-colors" />
                          </div>
                        ))}
                      </div>
                    )}

                    {activeTab === 'lease' && selectedPlot && (
                      <div className="space-y-6">
                        <section className="space-y-4">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <FileText size={14} />
                            Lịch sử thuê đất
                          </h4>
                          <div className="space-y-3">
                            {selectedPlot.leaseHistory && selectedPlot.leaseHistory.length > 0 ? (
                              selectedPlot.leaseHistory.map((contract) => (
                                <div key={contract.id} className="p-4 bg-white border border-slate-100 rounded-2xl">
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <p className="text-xs font-bold text-slate-900">{contract.enterpriseName}</p>
                                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                                        Số HĐ: {contract.contractNumber}
                                      </p>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                                      contract.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                                      contract.status === 'expired' ? 'bg-slate-100 text-slate-700' : 'bg-rose-100 text-rose-700'
                                    }`}>
                                      {contract.status === 'active' ? 'Hiệu lực' : 
                                       contract.status === 'expired' ? 'Hết hạn' : 'Chấm dứt'}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-50">
                                    <div>
                                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Diện tích thuê</p>
                                      <p className="text-xs font-bold text-slate-700">{contract.actualArea} ha</p>
                                    </div>
                                    <div>
                                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Thời hạn</p>
                                      <p className="text-xs font-bold text-slate-700">
                                        {new Date(contract.startDate).toLocaleDateString('vi-VN')} - {new Date(contract.endDate).toLocaleDateString('vi-VN')}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                <Box className="mx-auto text-slate-300 mb-3" size={32} />
                                <p className="text-xs text-slate-400 italic">Chưa có lịch sử thuê đất cho lô này.</p>
                              </div>
                            )}
                          </div>
                        </section>

                        {selectedPlot.status === 'available' && (
                          <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl">
                            <p className="text-xs text-blue-700 leading-relaxed">
                              Lô đất này hiện đang <strong>Sẵn sàng</strong>. Bạn có thể bắt đầu quy trình đàm phán hoặc lập hợp đồng mới.
                            </p>
                            <button className="mt-3 w-full py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all">
                              Lập hợp đồng mới
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Footer Actions */}
              {role === 'can_bo' && (
                <div className="p-6 border-t border-slate-100 bg-slate-50">
                  <button 
                    onClick={() => startEdit(selectedZone)}
                    className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-2"
                  >
                    <Save size={16} />
                    Chỉnh sửa thông tin
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Photo Gallery Modal (US 04.03) */}
      <AnimatePresence>
        {showGallery && (selectedZone || selectedPlot) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[3000] flex items-center justify-center p-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-5xl bg-white rounded-[40px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                  <h3 className="text-2xl font-black italic font-serif text-slate-900">
                    Ảnh thực địa - {selectedZone ? selectedZone.ten_kcn : `Lô đất ${selectedPlot?.code}`}
                  </h3>
                  <p className="text-slate-500 text-sm mt-1">Thư viện hình ảnh cập nhật từ hiện trường</p>
                </div>
                <button 
                  onClick={() => setShowGallery(false)}
                  className="p-3 hover:bg-slate-200 rounded-full transition-colors bg-slate-100"
                >
                  <X size={24} className="text-slate-600" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {(selectedZone?.field_photos || selectedPlot?.field_photos)?.map((photo, idx) => (
                    <motion.div 
                      key={idx}
                      whileHover={{ y: -5 }}
                      className="group cursor-pointer"
                      onClick={() => setSelectedPhoto(photo.url)}
                    >
                      <div className="aspect-video rounded-3xl overflow-hidden mb-3 relative">
                        <img 
                          src={photo.url} 
                          alt={photo.caption} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Maximize className="text-white" size={32} />
                        </div>
                      </div>
                      <p className="text-sm font-bold text-slate-800 line-clamp-1">{photo.caption}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{photo.date}</p>
                    </motion.div>
                  ))}
                  {(!(selectedZone?.field_photos || selectedPlot?.field_photos) || (selectedZone?.field_photos || selectedPlot?.field_photos)?.length === 0) && (
                    <div className="col-span-full py-20 text-center">
                      <ImageIcon size={48} className="mx-auto text-slate-200 mb-4" />
                      <p className="text-slate-400 font-medium">Chưa có hình ảnh thực địa cho {selectedZone ? 'khu vực' : 'lô đất'} này.</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Photo Viewer */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 bg-black z-[4000] flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.img 
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              src={selectedPhoto} 
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              referrerPolicy="no-referrer"
            />
            <button className="absolute top-8 right-8 p-4 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md transition-all">
              <X size={32} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Entity Detail Overlay (Floating Quick View) */}
      <AnimatePresence>
        {(selectedZone || selectedPlot || selectedPoint) && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute top-24 left-4 w-80 bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-slate-200 p-6 z-[1000]"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-black text-slate-900 text-base italic font-serif leading-tight">
                  {selectedZone ? selectedZone.ten_kcn : selectedPlot ? `Lô đất ${selectedPlot.code}` : selectedPoint?.name}
                </h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                  {selectedZone ? `Mã: ${selectedZone.ma_kcn}` : selectedPlot ? `KCN: ${zones.find(z => z.id === selectedPlot?.zoneId)?.ten_kcn}` : selectedPoint?.type}
                </p>
              </div>
              <button 
                onClick={() => {
                  setSelectedZone(null);
                  setSelectedPlot(null);
                  setSelectedPoint(null);
                }} 
                className="p-1.5 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-2xl">
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">
                    {selectedZone ? 'Tổng quy mô' : selectedPlot ? 'Diện tích lô' : 'Loại'}
                  </p>
                  <p className="text-sm font-black text-slate-900">
                    {selectedZone ? `${selectedZone.tong_dien_tich_ha} ha` : selectedPlot ? `${selectedPlot.area_ha} ha` : selectedPoint?.type}
                  </p>
                </div>
                <div className={`${selectedZone ? 'bg-emerald-50' : 'bg-blue-50'} p-3 rounded-2xl`}>
                  <p className={`text-[9px] ${selectedZone ? 'text-emerald-400' : 'text-blue-400'} font-bold uppercase tracking-widest mb-1`}>
                    Trạng thái
                  </p>
                  <p className={`text-sm font-black ${selectedZone ? 'text-emerald-600' : 'text-blue-600'}`}>
                    {selectedZone ? 'Đang hoạt động' : 
                     selectedPlot ? (selectedPlot.status === 'available' ? 'Sẵn sàng' : selectedPlot.status === 'occupied' ? 'Đã thuê' : 'Giữ chỗ') :
                     selectedPoint?.status || 'Bình thường'}
                  </p>
                </div>
              </div>

              {selectedZone ? (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">Địa bàn</span>
                      <span className="font-bold text-slate-900">{selectedZone.huyen_thi_xa}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">Tỷ lệ lấp đầy</span>
                      <span className="font-bold text-blue-600">
                        {(selectedZone.tong_dien_tich_ha > 0 ? ((1 - selectedZone.dien_tich_trong_ha / selectedZone.tong_dien_tich_ha) * 100) : 0).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-2">Nhà đầu tư tiêu biểu</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedZone.ds_nha_dau_tu.slice(0, 4).map(n => (
                        <span key={n} className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg text-[10px] font-bold">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : selectedPlot ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 font-medium">Mục đích</span>
                    <span className="font-bold text-slate-900">{selectedPlot.usage_type}</span>
                  </div>
                  {selectedPlot.owner && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-medium">Đơn vị thuê</span>
                      <span className="font-bold text-slate-900">{selectedPlot.owner}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-500 italic">{selectedPoint?.details}</p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => setActiveTab('overview')}
                  className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/20"
                >
                  Xem chi tiết
                </button>
                {role === 'can_bo' && selectedZone && (
                  <button 
                    onClick={() => startEdit(selectedZone)}
                    className="p-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-all"
                  >
                    <Save size={16} className="text-slate-600" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit/Add Modal */}
      <AnimatePresence>
        {(isAdding || editingZone) && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[2000] flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-lg bg-white rounded-[32px] shadow-2xl border border-slate-200 p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className="text-2xl font-black text-slate-900 italic font-serif tracking-tight">
                    {isAdding ? 'Thêm mới KCN' : 'Cập nhật thông tin'}
                  </h3>
                  <p className="text-slate-500 text-sm mt-1">Vui lòng điền đầy đủ thông tin thực thể</p>
                </div>
                <button 
                  onClick={() => { setIsAdding(false); setEditingZone(null); setNewZonePos(null); }}
                  className="p-3 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-slate-400" />
                </button>
              </div>

              <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                {isAdding && !newZonePos && (
                  <div className="bg-blue-50 text-blue-700 p-4 rounded-2xl text-xs font-bold flex items-center gap-3 border border-blue-100">
                    <MapPin size={18} />
                    Hành động: Vui lòng click chọn vị trí trên bản đồ trước
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Tên khu công nghiệp (*)</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.ten_kcn}
                      onChange={e => setFormData({...formData, ten_kcn: e.target.value})}
                      placeholder="Ví dụ: KCN VSIP Bắc Ninh"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Chủ đầu tư</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.chu_dau_tu}
                      onChange={e => setFormData({...formData, chu_dau_tu: e.target.value})}
                      placeholder="Ví dụ: Tổng công ty Viglacera"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Mã KCN</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.ma_kcn}
                      onChange={e => setFormData({...formData, ma_kcn: e.target.value})}
                      placeholder="KCN_VSIP_BN"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Năm thành lập</label>
                    <input 
                      type="number" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.nam_thanh_lap}
                      onChange={e => setFormData({...formData, nam_thanh_lap: Number(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Địa bàn</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.huyen_thi_xa}
                      onChange={e => setFormData({...formData, huyen_thi_xa: e.target.value})}
                      placeholder="Huyện/Thị xã"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Tỉnh/Thành</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.tinh_thanh}
                      onChange={e => setFormData({...formData, tinh_thanh: e.target.value})}
                      placeholder="Tỉnh/Thành phố"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Tổng diện tích (ha)</label>
                    <input 
                      type="number" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.tong_dien_tich_ha}
                      onChange={e => setFormData({...formData, tong_dien_tich_ha: Number(e.target.value)})}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Diện tích trống (ha)</label>
                    <input 
                      type="number" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.dien_tich_trong_ha}
                      onChange={e => setFormData({...formData, dien_tich_trong_ha: Number(e.target.value)})}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Hạ tầng kỹ thuật (cách nhau bởi dấu phẩy)</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.ha_tang_ky_thuat}
                      onChange={e => setFormData({...formData, ha_tang_ky_thuat: e.target.value})}
                      placeholder="Trạm biến áp 110kV, Nhà máy nước 20.000m3/ngày..."
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Ngành nghề thu hút (cách nhau bởi dấu phẩy)</label>
                    <input 
                      type="text" 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                      value={formData.nganh_nghe_thu_hut}
                      onChange={e => setFormData({...formData, nganh_nghe_thu_hut: e.target.value})}
                      placeholder="Điện tử, Cơ khí chính xác, Dược phẩm..."
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Danh sách nhà đầu tư (cách nhau bởi dấu phẩy)</label>
                    <textarea 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 h-24 resize-none transition-all"
                      value={formData.ds_nha_dau_tu}
                      onChange={e => setFormData({...formData, ds_nha_dau_tu: e.target.value})}
                      placeholder="Samsung, Foxconn, Canon..."
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Vị trí địa lý (mô tả)</label>
                    <textarea 
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 h-24 resize-none transition-all"
                      value={formData.vi_tri_dia_ly}
                      onChange={e => setFormData({...formData, vi_tri_dia_ly: e.target.value})}
                      placeholder="Nằm cạnh quốc lộ 1A, cách cảng Hải Phòng 60km..."
                    />
                  </div>
                </div>

                <button 
                  onClick={isAdding ? saveNewZone : saveEdit}
                  disabled={isAdding && !newZonePos}
                  className="w-full py-4 bg-blue-600 text-white rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                  <Save size={20} />
                  {isAdding ? 'Xác nhận thêm KCN' : 'Lưu thay đổi thông tin'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
