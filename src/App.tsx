import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Map as MapIcon, 
  Activity, 
  ShieldAlert, 
  History, 
  LogOut, 
  Bell, 
  Search,
  Menu,
  TrendingUp,
  AlertTriangle,
  UserCircle,
  Stethoscope,
  Database,
  RefreshCw,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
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
  BarChart,
  Bar
} from 'recharts';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, Marker as LeafletMarker } from 'react-leaflet';
import L from 'leaflet';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';

// Types & Mock Data
import { UserRole, User, NavItem, BehavioralData, Notification } from './types';
import { MOCK_USERS, MOCK_HEALTH_DATA, MOCK_AUDIT_LOGS, MOCK_BEHAVIORAL_DATA, MOCK_NOTIFICATIONS } from './constants/mockData';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const MapResizeHandler = () => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 100);
    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [map]);
  return null;
};

const MapController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1.5 });
  }, [center, zoom, map]);
  return null;
};

const HealthMap: React.FC<{
  center: [number, number];
  zoom: number;
  data: any[];
  view: 'STROKE' | 'COPD';
  isLocal?: boolean;
}> = React.memo(({ center, zoom, data, view, isLocal }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [mapState, setMapState] = useState({ center, zoom });
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  const filteredData = data.filter(item => 
    item.region.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLocationSelect = (item: any) => {
    setMapState({ center: [item.lat, item.lng], zoom: 14 });
    setSearchQuery("");
  };

  const resetView = () => {
    setMapState({ center, zoom });
  };

  if (!isMounted) return <div className="w-full h-full bg-slate-100 animate-pulse rounded-xl" />;

  return (
    <div className="w-full h-full relative overflow-hidden rounded-xl group">
      {/* Search Overlay */}
      <div className="absolute top-4 left-4 z-[1000] w-72 transition-all duration-300 focus-within:w-80">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari kota atau wilayah..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl shadow-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all placeholder:text-slate-400"
          />
          {searchQuery && (
            <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-2xl max-h-64 overflow-y-auto z-[1001] divide-y divide-slate-50">
              {filteredData.length > 0 ? (
                filteredData.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleLocationSelect(item)}
                    className="w-full px-4 py-3 text-left text-sm hover:bg-slate-50 transition-colors flex flex-col gap-0.5"
                  >
                    <span className="font-semibold text-slate-700">{item.region}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">LAT: {item.lat.toFixed(3)}</span>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">LNG: {item.lng.toFixed(3)}</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-6 text-sm text-slate-400 italic text-center bg-slate-50/50">
                  <p>Wilayah tidak ditemukan</p>
                  <p className="text-[10px] mt-1">Coba kata kunci lain</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <button 
          onClick={resetView}
          className="p-2.5 bg-white border border-slate-200 rounded-xl shadow-lg text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-all"
          title="Reset Tampilan"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      <MapContainer 
        center={mapState.center} 
        zoom={mapState.zoom} 
        scrollWheelZoom={true}
        preferCanvas={true}
        className="h-full w-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapResizeHandler />
        <MapController center={mapState.center} zoom={mapState.zoom} />
        
        {data.map((item) => {
          const riskValue = view === 'STROKE' ? item.strokeRisk : item.copdRisk;
          const isHighRisk = riskValue > 60;
          const markerColor = view === 'STROKE' 
            ? (isHighRisk ? '#6366f1' : '#c7d2fe') 
            : (isHighRisk ? '#f59e0b' : '#fde68a');
          
          return (
            <CircleMarker
              key={item.id}
              center={[item.lat, item.lng]}
              radius={isLocal ? 25 : Math.max(10, item.cases / 6)}
              pathOptions={{ 
                fillColor: markerColor,
                color: 'white',
                weight: 2,
                fillOpacity: 0.85
              }}
            >
              <Popup className="custom-popup" minWidth={220}>
                <div className="p-3">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <div className={cn("w-2.5 h-2.5 rounded-full", isHighRisk && "animate-ping")} style={{ backgroundColor: markerColor }}></div>
                      <h4 className="font-bold text-slate-800 text-sm m-0">{item.region}</h4>
                    </div>
                    <span className={cn(
                      "text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-tighter",
                      isHighRisk ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
                    )}>
                      {isHighRisk ? 'High Risk' : 'Normal'}
                    </span>
                  </div>
                  
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Total Kasus</span>
                      <span className="font-bold text-slate-900 text-sm">{item.cases.toLocaleString()}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div className={cn(
                        "flex flex-col p-2 rounded-lg border transition-all", 
                        view === 'STROKE' ? "bg-indigo-50 border-indigo-100" : "bg-white border-slate-100"
                      )}>
                        <span className="text-[9px] font-bold text-slate-400 uppercase mb-1">Stroke</span>
                        <span className={cn("text-sm font-black", view === 'STROKE' ? "text-indigo-700" : "text-slate-600")}>
                          {item.strokeRisk}%
                        </span>
                      </div>
                      <div className={cn(
                        "flex flex-col p-2 rounded-lg border transition-all", 
                        view === 'COPD' ? "bg-amber-50 border-amber-100" : "bg-white border-slate-100"
                      )}>
                        <span className="text-[9px] font-bold text-slate-400 uppercase mb-1">COPD</span>
                        <span className={cn("text-sm font-black", view === 'COPD' ? "text-amber-700" : "text-slate-600")}>
                          {item.copdRisk}%
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button className="w-full mt-4 py-2 bg-emerald-primary text-white text-[10px] font-black rounded-xl hover:bg-emerald-600 transition-all uppercase tracking-widest shadow-md shadow-emerald-primary/20">
                    Buka Analisis Spasial
                  </button>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 right-4 z-[1000] bg-white/95 backdrop-blur-md p-4 rounded-2xl border border-slate-200 shadow-2xl min-w-[160px]">
        <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 border-b border-slate-100 pb-2">Legenda Risiko</h5>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: view === 'STROKE' ? '#6366f1' : '#f59e0b' }}></div>
              <div className="absolute inset-0 w-3.5 h-3.5 rounded-full animate-ping opacity-40" style={{ backgroundColor: view === 'STROKE' ? '#6366f1' : '#f59e0b' }}></div>
            </div>
            <span className="text-[10px] font-bold text-slate-700">Risiko Tinggi (&gt;60%)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3.5 h-3.5 rounded-full opacity-40" style={{ backgroundColor: view === 'STROKE' ? '#c7d2fe' : '#fde68a' }}></div>
            <span className="text-[10px] font-bold text-slate-500">Risiko Rendah</span>
          </div>
          <div className="pt-2 mt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-[9px] font-bold text-slate-400">
              <span>VIEW:</span>
              <span className={cn("px-1.5 py-0.5 rounded", view === 'STROKE' ? "bg-indigo-100 text-indigo-700" : "bg-amber-100 text-amber-700")}>
                {view}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const SidebarItem: React.FC<{ 
  item: NavItem; 
  active: boolean; 
  onClick: () => void;
}> = ({ item, active, onClick }) => {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center w-full gap-3 px-4 py-3 text-sm font-medium transition-all duration-200 rounded-lg group",
        active 
          ? "bg-emerald-primary/10 text-emerald-primary shadow-sm" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      <Icon className={cn(
        "w-5 h-5 transition-colors",
        active ? "text-emerald-primary" : "text-slate-400 group-hover:text-slate-600"
      )} />
      {item.title}
    </button>
  );
};

const StatCard = ({ title, value, change, icon: Icon, trend }: any) => (
  <div className="p-6 bg-mint-bg border border-emerald-primary/10 rounded-2xl shadow-sm">
    <div className="flex items-center justify-between mb-4">
      <div className="p-2 bg-white rounded-lg shadow-sm">
        <Icon className="w-6 h-6 text-forest-accent" />
      </div>
      {trend && (
        <span className={cn(
          "text-xs font-semibold px-2 py-1 rounded-full",
          trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
        )}>
          {change}
        </span>
      )}
    </div>
    <h3 className="text-sm font-medium text-forest-accent/70">{title}</h3>
    <p className="mt-1 text-2xl font-bold text-forest-accent">{value}</p>
  </div>
);

// --- Main App ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[2]); // Default to Petugas Kesehatan for demo
  const [activeTab, setActiveTab] = useState('officer-dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [roleFilter, setRoleFilter] = useState<UserRole | 'ALL'>('ALL');
  const [behavioralData, setBehavioralData] = useState<BehavioralData[]>(MOCK_BEHAVIORAL_DATA);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [toast, setToast] = useState<Notification | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionNote, setRejectionNote] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);
  const [thresholds, setThresholds] = useState({ stroke: 75, copd: 70 });
  const [heatmapView, setHeatmapView] = useState<'STROKE' | 'COPD'>('STROKE');
  const [dataSources, setDataSources] = useState([
    { id: '1', name: 'BMKG Climate Data', type: 'EXTERNAL_API', status: 'CONNECTED', lastSync: '2024-03-11 05:00' },
    { id: '2', name: 'Air Quality Index (AQI)', type: 'IOT_SENSOR', status: 'CONNECTED', lastSync: '2024-03-11 06:00' },
    { id: '3', name: 'Population Census Data', type: 'DATABASE', status: 'CONNECTED', lastSync: '2024-01-01 00:00' },
  ]);

  const handleApprove = (id: string) => {
    setBehavioralData(prev => prev.map(item => 
      item.id === id 
        ? { ...item, status: 'APPROVED', validatedBy: currentUser.name, validatedAt: new Date().toISOString() } 
        : item
    ));
    setToast({
      id: `approve-${Date.now()}`,
      title: "Data Disetujui",
      message: "Data perilaku telah berhasil divalidasi dan disetujui.",
      type: 'INFO',
      timestamp: new Date().toISOString(),
      isRead: false
    });
  };

  const handleReject = (id: string) => {
    setRejectingId(id);
    setRejectionNote('');
  };

  const confirmReject = () => {
    if (!rejectingId || !rejectionNote.trim()) return;

    setBehavioralData(prev => prev.map(item => 
      item.id === rejectingId 
        ? { ...item, status: 'REJECTED', rejectionNote, validatedBy: currentUser.name, validatedAt: new Date().toISOString() } 
        : item
    ));
    
    setToast({
      id: `reject-${Date.now()}`,
      title: "Data Ditolak",
      message: "Data telah ditolak dengan catatan alasan.",
      type: 'WARNING',
      timestamp: new Date().toISOString(),
      isRead: false
    });

    setRejectingId(null);
    setRejectionNote('');
  };

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      setToast({
        id: `export-${Date.now()}`,
        title: "Ekspor Berhasil",
        message: "Laporan risiko wilayah telah diunduh dalam format PDF.",
        type: 'INFO',
        timestamp: new Date().toISOString(),
        isRead: false
      });
    }, 2000);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    // Simulation: Check for risk increases every 20 seconds
    const checkRisk = () => {
      // In a real app, this would be a WebSocket or a periodic API call
      // Here we simulate a random risk spike above 75% threshold
      const randomRisk = Math.floor(Math.random() * 100);
      const threshold = 75;

      if (randomRisk > threshold) {
        const newNotif: Notification = {
          id: `notif-${Date.now()}`,
          title: "Deteksi Risiko Tinggi",
          message: `Sistem mendeteksi kenaikan risiko Stroke di wilayah Jakarta Selatan sebesar ${randomRisk}%, melampaui ambang batas aman.`,
          type: 'CRITICAL',
          timestamp: new Date().toISOString(),
          isRead: false
        };

        setNotifications(prev => [newNotif, ...prev]);
        setToast(newNotif);

        // Auto-hide toast after 6 seconds
        setTimeout(() => {
          setToast(current => current?.id === newNotif.id ? null : current);
        }, 6000);
      }
    };

    const interval = setInterval(checkRisk, 20000);
    return () => clearInterval(interval);
  }, []);

  const navItems: NavItem[] = [
    { id: 'regional-stats', title: 'Ringkasan Statistik Daerah', icon: LayoutDashboard, roles: ['SUPER_ADMIN', 'ADMIN_INSTITUSI', 'PENELITI'] },
    { id: 'officer-dashboard', title: 'Dashboard Wilayah', icon: LayoutDashboard, roles: ['PETUGAS_KESEHATAN'] },
    { id: 'risk-analysis', title: 'Analisis Risiko (Stroke & COPD)', icon: Activity, roles: ['SUPER_ADMIN', 'ADMIN_INSTITUSI', 'PENELITI', 'PETUGAS_KESEHATAN'] },
    { id: 'behavioral-data', title: 'Manajemen Data Perilaku', icon: Database, roles: ['PETUGAS_KESEHATAN', 'ADMIN_INSTITUSI'] },
    { id: 'notifications', title: 'Sistem Peringatan', icon: Bell, roles: ['PETUGAS_KESEHATAN', 'ADMIN_INSTITUSI'] },
    { id: 'heatmap', title: 'Peta Sebaran (Heatmap)', icon: MapIcon, roles: ['SUPER_ADMIN', 'PENELITI', 'ADMIN_INSTITUSI'] },
    { id: 'raw-data', title: 'Akses Data Mentah', icon: Database, roles: ['PENELITI'] },
    { id: 'pipeline-monitor', title: 'Monitoring Pipeline', icon: Activity, roles: ['SUPER_ADMIN'] },
    { id: 'system-config', title: 'Konfigurasi Sistem', icon: ShieldAlert, roles: ['SUPER_ADMIN'] },
    { id: 'utilization-reports', title: 'Laporan Utilisasi', icon: TrendingUp, roles: ['SUPER_ADMIN'] },
    { id: 'users', title: 'Manajemen Pengguna', icon: Users, roles: ['SUPER_ADMIN', 'ADMIN_INSTITUSI'] },
    { id: 'audit', title: 'Audit Trail', icon: History, roles: ['SUPER_ADMIN', 'ADMIN_INSTITUSI'] },
    { id: 'profile', title: 'Profil Pengguna', icon: UserCircle, roles: ['PETUGAS_KESEHATAN', 'ADMIN_INSTITUSI', 'SUPER_ADMIN', 'PENELITI'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  const renderContent = () => {
    switch (activeTab) {
      case 'officer-dashboard':
        const officerRegion = MOCK_HEALTH_DATA.find(d => d.region === 'Jakarta Selatan') || MOCK_HEALTH_DATA[0];
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard title="Skor Risiko Wilayah" value={officerRegion.strokeRisk} change="Sedang" trend="up" icon={Activity} />
              <StatCard title="Total Kasus Lokal" value={officerRegion.cases} change="+8%" trend="up" icon={Users} />
              <StatCard title="Level Risiko" value="Siaga" change="Kuning" trend="up" icon={AlertTriangle} />
              <StatCard title="Data Terinput" value={behavioralData.length} change="Terkini" trend="up" icon={Database} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-3 space-y-6">
                <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex flex-col">
                      <h3 className="text-lg font-bold text-forest-accent">Heatmap Risiko Lokal</h3>
                      <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{officerRegion.region}</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setHeatmapView('STROKE')}
                        className={cn(
                          "px-4 py-1.5 text-xs font-black rounded-xl transition-all uppercase tracking-widest",
                          heatmapView === 'STROKE' ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                        )}
                      >
                        Stroke
                      </button>
                      <button 
                        onClick={() => setHeatmapView('COPD')}
                        className={cn(
                          "px-4 py-1.5 text-xs font-black rounded-xl transition-all uppercase tracking-widest",
                          heatmapView === 'COPD' ? "bg-amber-600 text-white shadow-lg shadow-amber-600/20" : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                        )}
                      >
                        COPD
                      </button>
                    </div>
                  </div>
                  <div className="h-[550px] rounded-2xl overflow-hidden border border-slate-100 shadow-inner">
                    <HealthMap 
                      center={[officerRegion.lat, officerRegion.lng]} 
                      zoom={14} 
                      data={[officerRegion]} 
                      view={heatmapView}
                      isLocal={true}
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 space-y-6">
                <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-forest-accent">Tren Risiko Wilayah</h3>
                    <select className="text-sm border-none bg-slate-50 rounded-lg px-3 py-1 outline-none">
                      <option>Per Bulan</option>
                      <option>Per 3 Bulan</option>
                      <option>Per Tahun</option>
                    </select>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={[
                        { name: 'Jan', risk: 45 },
                        { name: 'Feb', risk: 52 },
                        { name: 'Mar', risk: 48 },
                        { name: 'Apr', risk: 61 },
                        { name: 'May', risk: 55 },
                        { name: 'Jun', risk: 65 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                        <Line type="monotone" dataKey="risk" stroke="#22C55E" strokeWidth={3} dot={{ r: 4, fill: '#22C55E' }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <h3 className="text-lg font-semibold text-forest-accent mb-4">Summary Indikator</h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-rose-50 rounded-xl border border-rose-100">
                      <p className="text-xs text-rose-600 font-bold uppercase tracking-wider mb-1">Status Kritis</p>
                      <p className="text-lg font-bold text-rose-900">Risiko Stroke Meningkat</p>
                      <p className="text-xs text-rose-700 mt-1">Wilayah RW 05 terdeteksi lonjakan kasus baru.</p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">Skor Risiko Rata-rata</span>
                        <span className="text-sm font-bold text-forest-accent">62/100</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">Kategori Level</span>
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full">SEDANG</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">Target Screening</span>
                        <span className="text-sm font-bold text-forest-accent">85%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-forest-accent text-white rounded-2xl shadow-lg">
                  <h4 className="font-bold text-lg mb-2">Peringatan Dini</h4>
                  <p className="text-sm text-emerald-100/80 mb-4">Ada 2 notifikasi penting yang memerlukan perhatian Anda hari ini.</p>
                  <button 
                    onClick={() => setActiveTab('notifications')}
                    className="w-full py-2 bg-emerald-primary text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors"
                  >
                    Lihat Notifikasi
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'behavioral-data':
        const isAdmin = currentUser.role === 'ADMIN_INSTITUSI';
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {isAdmin && (
                <div className="lg:col-span-3 flex gap-4 mb-2">
                  <button className="px-4 py-2 bg-emerald-primary text-white rounded-xl text-sm font-bold">Menunggu Validasi</button>
                  <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors">Log Validasi</button>
                </div>
              )}
              {!isAdmin && (
                <div className="lg:col-span-1 p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <h3 className="text-lg font-semibold text-forest-accent mb-4">Input Data Perilaku</h3>
                  <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Pola Makan (Skor 1-100)</label>
                      <input type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-primary/50" placeholder="Contoh: 75" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Aktivitas Fisik (Jam/Minggu)</label>
                      <input type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-primary/50" placeholder="Contoh: 3" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Kebiasaan Merokok</label>
                      <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-primary/50">
                        <option value="NONE">Tidak Merokok</option>
                        <option value="LIGHT">Perokok Ringan</option>
                        <option value="HEAVY">Perokok Berat</option>
                      </select>
                    </div>
                    <button className="w-full py-3 bg-emerald-primary text-white font-bold rounded-xl hover:bg-emerald-600 shadow-lg shadow-emerald-primary/20 transition-all">
                      Kirim Data
                    </button>
                  </form>
                </div>
              )}

              <div className={cn(isAdmin ? "lg:col-span-3" : "lg:col-span-2", "p-6 bg-white border border-slate-100 rounded-2xl shadow-sm")}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-forest-accent">
                    {isAdmin ? "Validasi Data Lapangan (Petugas)" : "Status Tracker & Riwayat"}
                  </h3>
                  {isAdmin && (
                    <div className="flex gap-2">
                      <select className="text-xs border-none bg-slate-50 rounded-lg px-3 py-1 outline-none">
                        <option>Semua Petugas</option>
                        <option>Budi Santoso</option>
                        <option>Siti Aminah</option>
                      </select>
                    </div>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                        <th className="pb-4">Tanggal</th>
                        {isAdmin && <th className="pb-4">Petugas</th>}
                        <th className="pb-4">Data Perilaku</th>
                        <th className="pb-4">Status</th>
                        <th className="pb-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {behavioralData.map((data) => (
                        <tr key={data.id} className="group">
                          <td className="py-4 text-sm text-slate-600">
                            {format(new Date(data.timestamp), 'dd MMM yyyy')}
                          </td>
                          {isAdmin && (
                            <td className="py-4">
                              <div className="text-sm font-medium text-slate-900">Petugas ID: {data.userId.slice(0, 5)}</div>
                              <div className="text-[10px] text-slate-400">{data.region}</div>
                            </td>
                          )}
                          <td className="py-4">
                            <div className="text-sm font-medium text-forest-accent">Pola Makan: {data.dietScore}</div>
                            <div className="text-xs text-slate-400">Merokok: {data.smokingHabit}</div>
                          </td>
                          <td className="py-4">
                            <div className="flex flex-col gap-1">
                              <span className={cn(
                                "w-fit px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                                data.status === 'APPROVED' ? "bg-emerald-100 text-emerald-700" :
                                data.status === 'REJECTED' ? "bg-rose-100 text-rose-700" :
                                "bg-amber-100 text-amber-700"
                              )}>
                                {data.status}
                              </span>
                              {data.validatedBy && (
                                <span className="text-[9px] text-slate-400 italic">
                                  Oleh: {data.validatedBy}
                                </span>
                              )}
                            </div>
                            {data.status === 'REJECTED' && (
                              <p className="text-[10px] text-rose-500 mt-1 italic max-w-[200px]">{data.rejectionNote}</p>
                            )}
                          </td>
                          <td className="py-4 text-right">
                            {isAdmin && data.status === 'PENDING' ? (
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => handleApprove(data.id)}
                                  className="px-3 py-1 bg-emerald-500 text-white text-[10px] font-bold rounded-lg hover:bg-emerald-600 transition-colors"
                                >
                                  Approve
                                </button>
                                <button 
                                  onClick={() => handleReject(data.id)}
                                  className="px-3 py-1 bg-rose-500 text-white text-[10px] font-bold rounded-lg hover:bg-rose-600 transition-colors"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : data.status === 'REJECTED' && !isAdmin ? (
                              <button className="text-xs font-bold text-emerald-600 hover:underline">Resubmit</button>
                            ) : (
                              <button className="text-xs font-bold text-slate-400 cursor-not-allowed">Detail</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-forest-accent">Riwayat Peringatan Dini</h3>
              <button 
                onClick={() => setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))}
                className="text-sm font-medium text-emerald-600 hover:underline"
              >
                Tandai semua dibaca
              </button>
            </div>
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                onClick={() => {
                  setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, isRead: true } : n));
                }}
                className={cn(
                  "p-5 rounded-2xl border transition-all cursor-pointer hover:shadow-md",
                  notif.isRead ? "bg-white border-slate-100" : "bg-emerald-50/30 border-emerald-100 shadow-sm"
                )}
              >
                <div className="flex gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                    notif.type === 'CRITICAL' ? "bg-rose-100 text-rose-600" :
                    notif.type === 'WARNING' ? "bg-amber-100 text-amber-600" :
                    "bg-blue-100 text-blue-600"
                  )}>
                    {notif.type === 'CRITICAL' ? <AlertTriangle className="w-6 h-6" /> : <Bell className="w-6 h-6" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-bold text-forest-accent">{notif.title}</h4>
                      <span className="text-[10px] font-medium text-slate-400">{format(new Date(notif.timestamp), 'HH:mm, dd MMM')}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{notif.message}</p>
                    {!notif.isRead && (
                      <div className="mt-3 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                        <span className="text-[10px] font-bold text-emerald-600 uppercase">Baru</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'profile':
        return (
          <div className="max-w-2xl mx-auto bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
            <div className="h-32 bg-forest-accent relative">
              <div className="absolute -bottom-12 left-8 p-1 bg-white rounded-2xl shadow-lg">
                <div className="w-24 h-24 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-700 text-3xl font-bold">
                  {currentUser.name.charAt(0)}
                </div>
              </div>
            </div>
            <div className="pt-16 pb-8 px-8">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-forest-accent">{currentUser.name}</h3>
                  <p className="text-slate-500">{currentUser.role.replace('_', ' ')}</p>
                </div>
                <button className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
                  Edit Profil
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</p>
                  <p className="text-sm font-medium text-forest-accent">prakashfilemon@gmail.com</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Institusi</p>
                  <p className="text-sm font-medium text-forest-accent">{currentUser.institution || 'Kementerian Kesehatan RI'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Wilayah Kerja</p>
                  <p className="text-sm font-medium text-forest-accent">Jakarta Selatan</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">ID Petugas</p>
                  <p className="text-sm font-medium text-forest-accent">HW-2024-003</p>
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-slate-100">
                <h4 className="font-bold text-forest-accent mb-4">Pengaturan Keamanan</h4>
                <button className="text-sm font-semibold text-emerald-600 hover:underline">Ubah Kata Sandi</button>
              </div>
            </div>
          </div>
        );

      case 'regional-stats':
        const isResearcher = currentUser.role === 'PENELITI';
        const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
        return (
          <div className="space-y-6">
            {isResearcher && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex gap-4 items-start mb-6">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-900">Pernyataan Batasan & Tanggung Jawab Peneliti</h4>
                  <p className="text-sm text-amber-800 mt-1 leading-relaxed">
                    Output sistem ini bersifat pendukung keputusan populasi dan <strong>bukan merupakan diagnosis medis individual</strong>. 
                    Peneliti bertanggung jawab atas validasi ilmiah dan epidemiologis dari model.
                  </p>
                </div>
              </div>
            )}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-2">
              <div>
                <h2 className="text-2xl font-bold text-forest-accent">
                  {isSuperAdmin ? "Dashboard Global Nasional" : isResearcher ? "Dashboard Analitik Mendalam" : "Statistik Wilayah Institusi"}
                </h2>
                <p className="text-sm text-slate-500">
                  {isSuperAdmin 
                    ? "Ringkasan risiko PTM nasional dari seluruh wilayah terintegrasi"
                    : isResearcher 
                    ? "Visualisasi komprehensif dengan filter lanjutan untuk riset epidemiologi" 
                    : `Monitoring risiko PTM di lingkup ${currentUser.institution || 'Jakarta Selatan'}`}
                </p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                {isSuperAdmin && (
                  <select className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-primary/50">
                    <option>Seluruh Indonesia</option>
                    <option>DKI Jakarta</option>
                    <option>Jawa Barat</option>
                    <option>Jawa Tengah</option>
                  </select>
                )}
                {(isResearcher || isSuperAdmin) && (
                  <select className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-primary/50">
                    <option>Semua Jenis PTM</option>
                    <option>Stroke (Cerebrovascular)</option>
                    <option>PPOK (COPD)</option>
                  </select>
                )}
                {!isSuperAdmin && (
                  <select className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-primary/50">
                    <option>Semua Sub-Wilayah</option>
                    <option>Kecamatan Tebet</option>
                    <option>Kecamatan Setiabudi</option>
                    <option>Kecamatan Mampang</option>
                  </select>
                )}
                <select className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-primary/50">
                  <option>6 Bulan Terakhir</option>
                  <option>1 Tahun Terakhir</option>
                  <option>Bulan Ini</option>
                </select>
                <button 
                  onClick={handleExport}
                  disabled={isExporting}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-primary text-white rounded-xl text-sm font-bold hover:bg-emerald-600 transition-all disabled:opacity-50"
                >
                  <Database className="w-4 h-4" />
                  {isExporting ? 'Mengekspor...' : (isResearcher || isSuperAdmin) ? 'Ekspor Dataset Global' : 'Ekspor Laporan'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard title={isSuperAdmin ? "Total Kasus Nasional" : "Total Kasus PTM"} value={isSuperAdmin ? "42,891" : "1,284"} change="+12%" trend="up" icon={Activity} />
              <StatCard title="Risiko Tinggi Stroke" value={isSuperAdmin ? "8,421" : "342"} change="+5%" trend="up" icon={AlertTriangle} />
              <StatCard title="Risiko Tinggi PPOK" value={isSuperAdmin ? "4,189" : "189"} change="-2%" trend="down" icon={Stethoscope} />
              <StatCard title="Institusi Terhubung" value={isSuperAdmin ? "124" : "Siaga"} change={isSuperAdmin ? "Aktif" : "Kuning"} trend="up" icon={ShieldAlert} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-forest-accent">Tren Risiko Bulanan</h3>
                  <select className="text-sm border-none bg-slate-50 rounded-lg px-3 py-1 outline-none">
                    <option>6 Bulan Terakhir</option>
                    <option>1 Tahun Terakhir</option>
                  </select>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { name: 'Jan', stroke: 400, strokeRisk: 400, copdRisk: 240 },
                      { name: 'Feb', stroke: 300, strokeRisk: 300, copdRisk: 139 },
                      { name: 'Mar', stroke: 200, strokeRisk: 200, copdRisk: 980 },
                      { name: 'Apr', stroke: 278, strokeRisk: 278, copdRisk: 390 },
                      { name: 'May', stroke: 189, strokeRisk: 189, copdRisk: 480 },
                      { name: 'Jun', stroke: 239, strokeRisk: 239, copdRisk: 380 },
                    ]}>
                      <defs>
                        <linearGradient id="colorStroke" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22C55E" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorCopd" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#064E3B" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#064E3B" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area type="monotone" dataKey="strokeRisk" stroke="#22C55E" fillOpacity={1} fill="url(#colorStroke)" strokeWidth={2} />
                      <Area type="monotone" dataKey="copdRisk" stroke="#064E3B" fillOpacity={1} fill="url(#colorCopd)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                <h3 className="text-lg font-semibold text-forest-accent mb-6">Distribusi Risiko per Wilayah</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={MOCK_HEALTH_DATA}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="region" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      />
                      <Bar dataKey="strokeRisk" name="Risiko Stroke" fill="#22C55E" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="copdRisk" name="Risiko PPOK" fill="#064E3B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        );

      case 'raw-data':
        return (
          <div className="space-y-6">
            <div className="p-6 bg-amber-50 border border-amber-200 rounded-2xl flex gap-4 items-start">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-amber-900">Pernyataan Batasan & Tanggung Jawab Peneliti</h4>
                <p className="text-sm text-amber-800 mt-1 leading-relaxed">
                  Output sistem ini bersifat pendukung keputusan populasi dan <strong>bukan merupakan diagnosis medis individual</strong>. 
                  Peneliti bertanggung jawab penuh atas validasi ilmiah dan epidemiologis dari model yang dijalankan. 
                  Setiap akses ke data mentah dicatat dalam sistem audit keamanan.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-bold text-forest-accent">Dataset Mentah & Output AI</h2>
                <p className="text-sm text-slate-500">Akses langsung ke skor prediksi mentah dan rekam data historis lengkap</p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
                >
                  <Database className="w-4 h-4" />
                  Ekspor Excel (.xlsx)
                </button>
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-forest-accent text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-all"
                >
                  <Database className="w-4 h-4" />
                  Ekspor CSV
                </button>
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <div className="flex gap-4">
                  <select className="px-3 py-1.5 bg-slate-50 border-none rounded-lg text-xs font-bold outline-none">
                    <option>Semua Wilayah</option>
                    <option>Jakarta Selatan</option>
                    <option>Jakarta Timur</option>
                  </select>
                  <select className="px-3 py-1.5 bg-slate-50 border-none rounded-lg text-xs font-bold outline-none">
                    <option>Periode: Q1 2024</option>
                    <option>Periode: Q2 2024</option>
                  </select>
                </div>
                <div className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                  LOGGED: Akses Data Mentah Terverifikasi
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 text-slate-500 text-[10px] uppercase tracking-widest font-bold">
                      <th className="px-6 py-4">ID Wilayah</th>
                      <th className="px-6 py-4">Region</th>
                      <th className="px-6 py-4">Raw Stroke Score</th>
                      <th className="px-6 py-4">Raw COPD Score</th>
                      <th className="px-6 py-4">Confidence Level</th>
                      <th className="px-6 py-4">Historical Avg</th>
                      <th className="px-6 py-4 text-right">Status AI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MOCK_HEALTH_DATA.map((data) => (
                      <tr key={data.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-xs font-mono text-slate-400">{data.id.slice(0, 8)}</td>
                        <td className="px-6 py-4 text-sm font-bold text-forest-accent">{data.region}</td>
                        <td className="px-6 py-4 text-sm font-mono text-emerald-600">{(data.strokeRisk * 0.85).toFixed(4)}</td>
                        <td className="px-6 py-4 text-sm font-mono text-forest-accent">{(data.copdRisk * 0.92).toFixed(4)}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500" style={{ width: '92%' }}></div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">92%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">{(data.strokeRisk - 5).toFixed(1)}%</td>
                        <td className="px-6 py-4 text-right">
                          <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">OPTIMIZED</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'risk-analysis':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                <h3 className="text-lg font-semibold text-forest-accent mb-4">Analisis Risiko Stroke & COPD</h3>
                <p className="text-sm text-slate-500 mb-6">Data analisis mendalam berdasarkan parameter klinis dan lingkungan.</p>
                <div className="space-y-4">
                  {MOCK_HEALTH_DATA.map(data => (
                    <div key={data.id} className="p-4 bg-mint-bg rounded-xl border border-emerald-primary/10">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-bold text-forest-accent">{data.region}</span>
                        <span className="text-xs font-semibold text-emerald-600 bg-white px-2 py-1 rounded-lg">Update Terkini</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Risiko Stroke</p>
                          <div className="w-full bg-white rounded-full h-2">
                            <div className="bg-emerald-primary h-2 rounded-full" style={{ width: `${data.strokeRisk}%` }}></div>
                          </div>
                          <p className="text-sm font-bold text-forest-accent mt-1">{data.strokeRisk}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Risiko COPD</p>
                          <div className="w-full bg-white rounded-full h-2">
                            <div className="bg-forest-accent h-2 rounded-full" style={{ width: `${data.copdRisk}%` }}></div>
                          </div>
                          <p className="text-sm font-bold text-forest-accent mt-1">{data.copdRisk}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-6">
                <div className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm">
                  <h4 className="font-bold text-forest-accent mb-4">Faktor Risiko Lingkungan</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">Polusi Udara</span>
                      <span className="font-bold text-rose-500">Tinggi</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">Kualitas Air</span>
                      <span className="font-bold text-emerald-500">Baik</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">Suhu Rata-rata</span>
                      <span className="font-bold text-slate-900">28°C</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'heatmap':
        const isAdminHeatmap = currentUser.role === 'ADMIN_INSTITUSI';
        const isResearcherHeatmap = currentUser.role === 'PENELITI';
        const institutionRegion = currentUser.institution || 'Jakarta Selatan';
        
        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-forest-accent">
                  {isAdminHeatmap ? `Heatmap Risiko - ${institutionRegion}` : isResearcherHeatmap ? "Analisis Spatio-Temporal Risiko PTM" : "Peta Sebaran Risiko PTM Nasional"}
                </h3>
                <p className="text-sm text-slate-500">
                  {isResearcherHeatmap 
                    ? "Pantau pergerakan tren risiko antar wilayah dan waktu secara komprehensif" 
                    : `Visualisasi geospatial berdasarkan data real-time ${isAdminHeatmap ? 'wilayah Anda' : 'nasional'}`}
                </p>
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button 
                    onClick={() => setHeatmapView('STROKE')}
                    className={cn(
                      "px-4 py-1.5 text-xs font-bold rounded-lg transition-all",
                      heatmapView === 'STROKE' ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    Stroke View
                  </button>
                  <button 
                    onClick={() => setHeatmapView('COPD')}
                    className={cn(
                      "px-4 py-1.5 text-xs font-bold rounded-lg transition-all",
                      heatmapView === 'COPD' ? "bg-white text-amber-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                    )}
                  >
                    COPD View
                  </button>
                </div>
                <select className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-primary/50">
                  <option>Semua Waktu</option>
                  <option>Minggu Ini</option>
                  <option>Bulan Ini</option>
                  <option>Tahun Ini</option>
                </select>
                <button 
                  onClick={handleExport}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-primary text-white rounded-xl text-sm font-bold hover:bg-emerald-600 transition-all"
                >
                  <Database className="w-4 h-4" />
                  {isResearcherHeatmap ? 'Ekspor Dataset Spasial' : 'Ekspor Peta'}
                </button>
              </div>
            </div>

            {isResearcherHeatmap && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <span className="text-xs font-bold text-emerald-700 uppercase">Temporal Slider:</span>
                  <input type="range" className="flex-1 h-2 bg-emerald-200 rounded-lg appearance-none cursor-pointer accent-emerald-600" />
                  <span className="text-xs font-medium text-emerald-600">Jan 2024 - Jun 2024</span>
                </div>
                <div className="ml-6 flex gap-2">
                  <button className="p-2 bg-white rounded-lg text-emerald-600 hover:bg-emerald-100 transition-colors">
                    <Activity className="w-4 h-4" />
                  </button>
                  <button className="px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg">Play Trend</button>
                </div>
              </div>
            )}

            <div className="h-[calc(100vh-14rem)] w-full bg-white border border-slate-100 rounded-3xl shadow-xl overflow-hidden flex flex-col">
              <div className="p-5 border-b bg-slate-50/30 flex justify-between items-center shrink-0">
                <div className="flex gap-6">
                  <div className="flex items-center gap-2.5 text-xs">
                    <div className={cn("w-3.5 h-3.5 rounded-full shadow-sm", heatmapView === 'STROKE' ? "bg-indigo-500" : "bg-amber-500")}></div>
                    <span className="font-bold text-slate-600 uppercase tracking-wider">Risiko Tinggi (&gt;60%)</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs">
                    <div className="w-3.5 h-3.5 rounded-full bg-slate-300 shadow-sm"></div>
                    <span className="font-bold text-slate-400 uppercase tracking-wider">Risiko Rendah (&lt;60%)</span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 text-[10px] font-black">
                    <span className="text-slate-300 tracking-[0.2em]">LEGEND:</span>
                    <span className="flex items-center gap-1.5 text-indigo-600 uppercase">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div> Stroke
                    </span>
                    <span className="flex items-center gap-1.5 text-amber-600 uppercase">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div> COPD
                    </span>
                  </div>
                  <div className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-500 uppercase tracking-widest">
                    Total Wilayah: {MOCK_HEALTH_DATA.length}
                  </div>
                </div>
              </div>
              <div className="flex-1 relative">
                <HealthMap 
                  center={[-6.2088, 106.8456]} 
                  zoom={11} 
                  data={MOCK_HEALTH_DATA} 
                  view={heatmapView} 
                />
              </div>
            </div>
          </div>
        );

      case 'pipeline-monitor':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-forest-accent">Monitoring Pipeline & Model AI</h2>
                <p className="text-sm text-slate-500">Pantau status alur kerja data dan performa prediksi real-time</p>
              </div>
              <div className="flex gap-2">
                <span className="flex items-center gap-2 px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  Sistem Normal
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100">
                    <h3 className="text-lg font-semibold text-forest-accent">Status Workflow Data</h3>
                  </div>
                  <div className="p-6 space-y-6">
                    {[
                      { name: 'Data Ingestion (BMKG)', status: 'COMPLETED', time: '5 menit yang lalu', load: '1.2MB' },
                      { name: 'Preprocessing & Cleaning', status: 'COMPLETED', time: '4 menit yang lalu', load: '0.8MB' },
                      { name: 'AI Model Inference (Stroke)', status: 'PROCESSING', time: 'Sedang berjalan...', load: 'High' },
                      { name: 'AI Model Inference (COPD)', status: 'WAITING', time: 'Menunggu antrian', load: '-' },
                      { name: 'Data Distribution to Regions', status: 'WAITING', time: 'Menunggu model', load: '-' },
                    ].map((step, idx) => (
                      <div key={idx} className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                          step.status === 'COMPLETED' ? "bg-emerald-100 text-emerald-600" :
                          step.status === 'PROCESSING' ? "bg-blue-100 text-blue-600 animate-pulse" :
                          "bg-slate-100 text-slate-400"
                        )}>
                          {step.status === 'COMPLETED' ? <ShieldAlert className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <p className="text-sm font-bold text-slate-900">{step.name}</p>
                            <span className={cn(
                              "text-[10px] font-bold px-2 py-0.5 rounded-full",
                              step.status === 'COMPLETED' ? "bg-emerald-50 text-emerald-700" :
                              step.status === 'PROCESSING' ? "bg-blue-50 text-blue-700" :
                              "bg-slate-50 text-slate-500"
                            )}>{step.status}</span>
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <p className="text-xs text-slate-500">{step.time}</p>
                            <p className="text-xs font-mono text-slate-400">Load: {step.load}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-forest-accent mb-6">Akurasi Model AI (7 Hari Terakhir)</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={[
                        { day: 'Sen', stroke: 92, copd: 88 },
                        { day: 'Sel', stroke: 94, copd: 89 },
                        { day: 'Rab', stroke: 91, copd: 90 },
                        { day: 'Kam', stroke: 93, copd: 92 },
                        { day: 'Jum', stroke: 95, copd: 91 },
                        { day: 'Sab', stroke: 94, copd: 93 },
                        { day: 'Min', stroke: 96, copd: 94 },
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <YAxis domain={[80, 100]} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                        <Tooltip />
                        <Line type="monotone" dataKey="stroke" stroke="#22C55E" strokeWidth={3} dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="copd" stroke="#064E3B" strokeWidth={3} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-forest-accent text-white p-6 rounded-2xl shadow-lg">
                  <h4 className="font-bold text-lg mb-4">Resource Usage</h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>CPU Usage</span>
                        <span>42%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-1.5">
                        <div className="bg-white h-1.5 rounded-full" style={{ width: '42%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>Memory Usage</span>
                        <span>68%</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-1.5">
                        <div className="bg-emerald-400 h-1.5 rounded-full" style={{ width: '68%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span>API Latency</span>
                        <span>124ms</span>
                      </div>
                      <div className="w-full bg-white/20 rounded-full h-1.5">
                        <div className="bg-white h-1.5 rounded-full" style={{ width: '25%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
                  <h4 className="font-bold text-forest-accent mb-4">Log Pipeline Terakhir</h4>
                  <div className="space-y-3">
                    {[
                      'Model Stroke updated to v2.4',
                      'Sync with BMKG successful',
                      'Data cleaning completed (12k rows)',
                      'Warning: High latency in Zone B',
                    ].map((log, i) => (
                      <div key={i} className="flex gap-3 text-xs">
                        <div className="w-1 h-full bg-slate-200 rounded-full"></div>
                        <p className="text-slate-600">{log}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'system-config':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-forest-accent">Konfigurasi Parameter Sistem</h2>
                <p className="text-sm text-slate-500">Kelola ambang batas peringatan dan sumber data eksternal</p>
              </div>
              <button className="px-6 py-2 bg-emerald-primary text-white font-bold rounded-xl shadow-lg shadow-emerald-primary/20 hover:bg-emerald-600 transition-all">
                Simpan Perubahan
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                    <Bell className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-forest-accent">Pengaturan Threshold Peringatan</h3>
                </div>
                <div className="space-y-8">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <label className="text-sm font-bold text-slate-700">Threshold Risiko Stroke (Early Warning)</label>
                      <span className="px-3 py-1 bg-rose-100 text-rose-700 rounded-lg font-mono font-bold">{thresholds.stroke}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={thresholds.stroke}
                      onChange={(e) => setThresholds(prev => ({ ...prev, stroke: parseInt(e.target.value) }))}
                      className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-rose-500" 
                    />
                    <p className="text-[10px] text-slate-400 mt-2 italic">Notifikasi otomatis akan dikirim ke petugas jika skor risiko wilayah melebihi nilai ini.</p>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <label className="text-sm font-bold text-slate-700">Threshold Risiko PPOK (Early Warning)</label>
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg font-mono font-bold">{thresholds.copd}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      value={thresholds.copd}
                      onChange={(e) => setThresholds(prev => ({ ...prev, copd: parseInt(e.target.value) }))}
                      className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-emerald-600" 
                    />
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <Database className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-forest-accent">Manajemen Sumber Data Eksternal</h3>
                </div>
                <div className="p-6 space-y-4">
                  {dataSources.map((source) => (
                    <div key={source.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-200">
                          <Database className="w-5 h-5 text-slate-400" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{source.name}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider">{source.type} • Sync: {source.lastSync}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">CONNECTED</span>
                        <button className="p-2 text-slate-400 hover:text-forest-accent transition-colors">
                          <Menu className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button className="w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-sm font-bold text-slate-400 hover:border-emerald-primary hover:text-emerald-primary transition-all">
                    + Tambah Sumber Data Baru
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'utilization-reports':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-forest-accent">Laporan Utilisasi & Performa</h2>
                <p className="text-sm text-slate-500">Statistik penggunaan aplikasi dan performa sistem nasional</p>
              </div>
              <button onClick={handleExport} className="px-4 py-2 bg-forest-accent text-white font-bold rounded-xl flex items-center gap-2">
                <Database className="w-4 h-4" />
                Ekspor Laporan Utilisasi
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard title="Total User Aktif" value="1,420" change="+5%" trend="up" icon={Users} />
              <StatCard title="Total API Calls" value="842k" change="+12%" trend="up" icon={Activity} />
              <StatCard title="Uptime Sistem" value="99.98%" change="Stabil" trend="up" icon={ShieldAlert} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-forest-accent mb-6">Aktivitas User per Role</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { role: 'Petugas', count: 850 },
                      { role: 'Admin Inst', count: 120 },
                      { role: 'Peneliti', count: 45 },
                      { role: 'Super Admin', count: 5 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="role" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#22C55E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
                <h3 className="text-lg font-semibold text-forest-accent mb-6">Volume Data Masuk (GB)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={[
                      { month: 'Jan', volume: 12 },
                      { month: 'Feb', volume: 15 },
                      { month: 'Mar', volume: 18 },
                      { month: 'Apr', volume: 22 },
                      { month: 'May', volume: 25 },
                      { month: 'Jun', volume: 30 },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Area type="monotone" dataKey="volume" stroke="#064E3B" fill="#064E3B" fillOpacity={0.1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        );

      case 'users':
        const isAdminUser = currentUser.role === 'ADMIN_INSTITUSI';
        const isSuperAdminUser = currentUser.role === 'SUPER_ADMIN';
        const filteredUsers = MOCK_USERS.filter(u => {
          const roleMatch = roleFilter === 'ALL' || u.role === roleFilter;
          const institutionMatch = !isAdminUser || u.institution === currentUser.institution;
          return roleMatch && institutionMatch;
        });

        return (
          <div className="space-y-6">
            {isAdminUser && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-forest-accent">Monitoring Aktivitas Petugas</h3>
                    <button className="text-xs font-bold text-emerald-primary hover:underline">Lihat Semua</button>
                  </div>
                  <div className="p-6 space-y-4">
                    {[
                      { name: 'Budi Santoso', action: 'Input Data Perilaku', time: '10 menit yang lalu', region: 'Tebet Barat' },
                      { name: 'Siti Aminah', action: 'Update Profil Pasien', time: '25 menit yang lalu', region: 'Manggarai Selatan' },
                      { name: 'Dewi Lestari', action: 'Input Data Perilaku', time: '1 jam yang lalu', region: 'Bukit Duri' },
                    ].map((activity, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                            {activity.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{activity.name}</p>
                            <p className="text-[10px] text-slate-500">{activity.action} di {activity.region}</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-medium text-slate-400">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  <StatCard title="Total Petugas" value={filteredUsers.filter(u => u.role === 'PETUGAS_KESEHATAN').length} change="Aktif" trend="up" icon={Users} />
                  <StatCard title="Partisipasi Input" value="94%" change="+2%" trend="up" icon={Activity} />
                  <StatCard title="Akun Baru (Bulan Ini)" value="3" change="Normal" trend="up" icon={UserCircle} />
                </div>
              </div>
            )}
            
            <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-forest-accent">
                    {isAdminUser ? `Manajemen Petugas - ${currentUser.institution}` : isSuperAdminUser ? "Manajemen Pengguna Nasional" : "Manajemen Pengguna"}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {isAdminUser ? "Kelola akun dan hak akses petugas kesehatan di institusi Anda" : "Kelola akses dan peran seluruh pengguna dalam ekosistem nasional"}
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {!isAdminUser && (
                    <div className="relative w-full sm:w-48">
                      <select 
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value as any)}
                        className="w-full pl-3 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-emerald-primary/50 appearance-none transition-all"
                      >
                        <option value="ALL">Semua Peran</option>
                        <option value="SUPER_ADMIN">Super Admin</option>
                        <option value="ADMIN_INSTITUSI">Admin Institusi</option>
                        <option value="PETUGAS_KESEHATAN">Petugas Kesehatan</option>
                        <option value="PENELITI">Peneliti</option>
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <Menu className="w-4 h-4" />
                      </div>
                    </div>
                  )}
                  <button className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-primary text-white rounded-xl text-sm font-semibold hover:bg-emerald-600 transition-colors whitespace-nowrap">
                    <Users className="w-4 h-4" />
                    Tambah {isAdminUser ? "Petugas" : "Pengguna"}
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider">
                      <th className="px-6 py-4 font-semibold">Nama Pengguna</th>
                      <th className="px-6 py-4 font-semibold">Peran</th>
                      {isSuperAdminUser && <th className="px-6 py-4 font-semibold">Institusi</th>}
                      <th className="px-6 py-4 font-semibold">Status Aktivitas</th>
                      <th className="px-6 py-4 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">
                              {user.name.charAt(0)}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-slate-900">{user.name}</div>
                              <div className="text-[10px] text-slate-400">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={cn(
                            "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full",
                            user.role === 'SUPER_ADMIN' ? "bg-forest-accent text-white" :
                            user.role === 'ADMIN_INSTITUSI' ? "bg-emerald-100 text-emerald-700" :
                            user.role === 'PETUGAS_KESEHATAN' ? "bg-blue-100 text-blue-700" :
                            "bg-slate-100 text-slate-700"
                          )}>
                            {user.role.replace('_', ' ')}
                          </span>
                        </td>
                        {isSuperAdminUser && (
                          <td className="px-6 py-4 text-sm text-slate-600">
                            {user.institution || 'Kementerian Kesehatan'}
                          </td>
                        )}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span className="text-sm text-slate-600">Online</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            {isSuperAdminUser && user.role === 'PETUGAS_KESEHATAN' && (
                              <button className="text-blue-600 hover:text-blue-700 font-semibold text-xs px-2 py-1 bg-blue-50 rounded-lg transition-colors">
                                Promote to Admin
                              </button>
                            )}
                            {isSuperAdminUser && user.role === 'ADMIN_INSTITUSI' && (
                              <button className="text-rose-600 hover:text-rose-700 font-semibold text-xs px-2 py-1 bg-rose-50 rounded-lg transition-colors">
                                Demote to Staff
                              </button>
                            )}
                            <button className="text-emerald-600 hover:text-emerald-700 font-semibold text-sm">
                              Kelola
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'audit':
        const isAdminAudit = currentUser.role === 'ADMIN_INSTITUSI';
        return (
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-forest-accent">
                  {isAdminAudit ? `Audit Trail - ${currentUser.institution}` : "Audit Trail & Log Aktivitas"}
                </h3>
                <p className="text-sm text-slate-500">
                  {isAdminAudit ? "Rekaman aktivitas petugas dan perubahan data di institusi Anda" : "Rekaman transparan setiap akses dan perubahan data sensitif"}
                </p>
              </div>
              <button 
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-forest-accent text-white rounded-xl text-sm font-medium hover:bg-slate-800 transition-colors"
              >
                <Database className="w-4 h-4" />
                Ekspor Log
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">Waktu</th>
                    <th className="px-6 py-4 font-semibold">Pengguna</th>
                    <th className="px-6 py-4 font-semibold">Aksi</th>
                    <th className="px-6 py-4 font-semibold">Resource</th>
                    <th className="px-6 py-4 font-semibold">IP Address</th>
                    <th className="px-6 py-4 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MOCK_AUDIT_LOGS.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {format(new Date(log.timestamp), 'dd MMM yyyy, HH:mm')}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
                            {log.userName.charAt(0)}
                          </div>
                          <span className="text-sm font-medium text-slate-900">{log.userName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono bg-emerald-50 text-emerald-700 px-2 py-1 rounded">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{log.resource}</td>
                      <td className="px-6 py-4 text-sm font-mono text-slate-400">{log.ipAddress}</td>
                      <td className="px-6 py-4 text-right">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center h-96 text-slate-400">
            <Activity className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg">Modul "{activeTab}" sedang dalam pengembangan</p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transition-transform duration-300 lg:static lg:translate-x-0",
        !isSidebarOpen && "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-8">
              <div className="flex items-center justify-center w-10 h-10 bg-emerald-primary rounded-xl shadow-lg shadow-emerald-primary/20">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-forest-accent tracking-tight">EWS-PTM</h1>
                <p className="text-[10px] font-bold text-emerald-primary uppercase tracking-widest">Jaga Lingkungan</p>
              </div>
            </div>

            <nav className="space-y-1">
              {filteredNavItems.map((item) => (
                <SidebarItem
                  key={item.id}
                  item={item}
                  active={activeTab === item.id}
                  onClick={() => setActiveTab(item.id)}
                />
              ))}
            </nav>
          </div>

          <div className="mt-auto p-6 border-t border-slate-100">
            <div className="p-4 bg-mint-bg rounded-2xl mb-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-white border border-emerald-primary/20 flex items-center justify-center">
                  <UserCircle className="w-6 h-6 text-emerald-primary" />
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold text-forest-accent truncate">{currentUser.name}</p>
                  <p className="text-xs text-emerald-primary font-medium truncate">Jaga Kesehatan</p>
                </div>
              </div>
            
            </div>
            <button className="flex items-center w-full gap-3 px-4 py-3 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
              <LogOut className="w-5 h-5" />
              Keluar Sistem
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg lg:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="relative hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari data pasien atau wilayah..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-xl text-sm w-80 focus:ring-2 focus:ring-emerald-primary/50 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Demo Role Switcher */}
            <div className="relative">
              <button 
                onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-primary/20 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-all"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Demo: {currentUser.role.replace('_', ' ')}
              </button>
              
              <AnimatePresence>
                {showRoleSwitcher && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden"
                  >
                    <div className="p-3 border-b bg-slate-50">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Pilih Peran Simulasi</p>
                    </div>
                    <div className="p-1">
                      {MOCK_USERS.map((user) => (
                        <button
                          key={user.id}
                          onClick={() => {
                            setCurrentUser(user);
                            setActiveTab(user.role === 'PETUGAS_KESEHATAN' ? 'officer-dashboard' : 'regional-stats');
                            setShowRoleSwitcher(false);
                            setToast({
                              id: `role-switch-${Date.now()}`,
                              title: "Peran Diganti",
                              message: `Sekarang masuk sebagai ${user.name} (${user.role.replace('_', ' ')})`,
                              type: 'INFO',
                              timestamp: new Date().toISOString(),
                              isRead: false
                            });
                          }}
                          className={cn(
                            "flex flex-col w-full px-3 py-2 rounded-xl text-left transition-colors",
                            currentUser.id === user.id ? "bg-emerald-50" : "hover:bg-slate-50"
                          )}
                        >
                          <span className={cn("text-sm font-bold", currentUser.id === user.id ? "text-emerald-700" : "text-slate-700")}>
                            {user.name}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {user.role.replace('_', ' ')} {user.institution ? `• ${user.institution}` : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-px h-8 bg-slate-200 mx-1 hidden sm:block"></div>

            <button 
              onClick={() => setActiveTab('notifications')}
              className="p-2 text-slate-500 hover:bg-slate-50 rounded-xl relative transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full border-2 border-white flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <div className="w-px h-8 bg-slate-200 mx-2"></div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
              <UserCircle className="w-6 h-6 text-slate-400" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-bold text-forest-accent">
                  {navItems.find(i => i.id === activeTab)?.title}
                </h2>
                <p className="text-slate-500 mt-1">Selamat datang kembali, {currentUser.name}. <span className="text-emerald-primary font-medium">Jaga Kesehatan</span> hari ini.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="px-4 py-2 bg-mint-bg border border-emerald-primary/20 rounded-xl text-sm font-medium text-emerald-700 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  Sistem Aktif
                </div>
                <button 
                  onClick={() => setActiveTab('behavioral-data')}
                  className="px-4 py-2 bg-emerald-primary text-white rounded-xl text-sm font-semibold hover:bg-emerald-600 shadow-lg shadow-emerald-primary/20 transition-all active:scale-95"
                >
                  Input Data Baru
                </button>
              </div>
            </div>

            {renderContent()}
          </div>
        </div>
      </main>

      {/* Rejection Modal */}
      <AnimatePresence>
        {rejectingId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-bold text-forest-accent">Berikan Catatan Penolakan</h3>
                <button onClick={() => setRejectingId(null)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-slate-500">
                  Mohon berikan alasan penolakan agar Petugas Kesehatan dapat melakukan perbaikan data yang diperlukan.
                </p>
                <textarea 
                  value={rejectionNote}
                  onChange={(e) => setRejectionNote(e.target.value)}
                  className="w-full h-32 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all resize-none"
                  placeholder="Contoh: Data pola makan tidak sinkron dengan riwayat klinis..."
                />
              </div>
              <div className="p-6 bg-slate-50 flex gap-3">
                <button 
                  onClick={() => setRejectingId(null)}
                  className="flex-1 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button 
                  onClick={confirmReject}
                  disabled={!rejectionNote.trim()}
                  className="flex-1 py-2 text-sm font-bold text-white bg-rose-500 hover:bg-rose-600 rounded-xl shadow-lg shadow-rose-500/20 transition-all disabled:opacity-50"
                >
                  Konfirmasi Tolak
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, scale: 0.95, x: '-50%' }}
            className="fixed bottom-8 left-1/2 z-[100] w-full max-w-md px-4"
          >
            <div className={cn(
              "p-4 rounded-2xl shadow-2xl border flex gap-4 items-start",
              toast.type === 'CRITICAL' ? "bg-rose-600 border-rose-500 text-white" :
              toast.type === 'WARNING' ? "bg-amber-500 border-amber-400 text-white" :
              "bg-forest-accent border-emerald-primary/20 text-white"
            )}>
              <div className="p-2 bg-white/20 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm">{toast.title}</h4>
                <p className="text-xs opacity-90 mt-1 leading-relaxed">{toast.message}</p>
                <button 
                  onClick={() => {
                    setActiveTab('notifications');
                    setToast(null);
                  }}
                  className="mt-3 text-[10px] font-bold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-lg hover:bg-white/30 transition-colors"
                >
                  Lihat Detail
                </button>
              </div>
              <button 
                onClick={() => setToast(null)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
