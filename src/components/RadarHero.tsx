import { useState } from 'react';
import { Resource } from '../types';
import { Radio, Flame, Award, Layers, Sparkles, Clock, MapPin, CheckCircle2, AlertTriangle } from 'lucide-react';

interface RadarHeroProps {
  resources: Resource[];
  currentTime: number;
}

export default function RadarHero({ resources, currentTime }: RadarHeroProps) {
  const [hoveredResource, setHoveredResource] = useState<Resource | null>(null);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  // Filter active and urgent resources
  const activeResources = resources.filter(r => r.status !== 'PICKED_UP');
  const rescuedResources = resources.filter(r => r.status === 'PICKED_UP');

  // Urgent items (< 2 hours remaining and active)
  const urgentResources = activeResources
    .filter(r => r.expiresAt - currentTime > 0 && r.expiresAt - currentTime <= 2 * 60 * 60 * 1000)
    .sort((a, b) => (a.expiresAt - currentTime) - (b.expiresAt - currentTime));

  // Dynamic estimated waste calculation in KG
  const estimatedWasteKg = resources.reduce((acc, item) => {
    let weightPerUnit = 0.5;
    if (item.category === 'FOOD') weightPerUnit = 0.8;
    if (item.category === 'BOOKS') weightPerUnit = 1.2;
    if (item.category === 'STATIONERY') weightPerUnit = 0.2;
    if (item.category === 'EVENT') weightPerUnit = 1.0;
    
    // Only calculate for rescued or actively managed items
    if (item.status === 'PICKED_UP') {
      return acc + (item.quantity * weightPerUnit);
    }
    return acc + (item.quantity * weightPerUnit * 0.4); // Potential rescue contribution
  }, 14.5); // Baseline simulated historical rescue kg

  const formatCountdown = (expiresAt: number) => {
    const diff = expiresAt - currentTime;
    if (diff <= 0) return 'Expired';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    }
    return `${minutes}m ${seconds}s`;
  };

  const getStatusColor = (status: Resource['status']) => {
    switch (status) {
      case 'AVAILABLE':
        return {
          bg: 'bg-emerald-500',
          pulse: 'bg-emerald-400',
          ring: 'ring-emerald-400/40',
          border: 'border-emerald-500',
          text: 'text-emerald-400'
        };
      case 'CLAIMED':
        return {
          bg: 'bg-amber-500',
          pulse: 'bg-amber-400',
          ring: 'ring-amber-400/40',
          border: 'border-amber-500',
          text: 'text-amber-400'
        };
      case 'PICKED_UP':
        return {
          bg: 'bg-blue-500',
          pulse: 'bg-blue-400',
          ring: 'ring-blue-400/40',
          border: 'border-blue-500',
          text: 'text-blue-400'
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Impact Scoreboard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Rescued Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-emerald-500/20 p-5 shadow-lg backdrop-blur-sm">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-400" />
                Rescued From Waste
              </p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-['Outfit',sans-serif]">
                  {rescuedResources.length + 18}
                </span>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-md border border-emerald-800/60">
                  +1 today
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Campus resources successfully claimed & collected
          </p>
        </div>

        {/* Active Resources Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-blue-500/20 p-5 shadow-lg backdrop-blur-sm">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-blue-400" />
                Live On Radar
              </p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-['Outfit',sans-serif]">
                  {activeResources.length}
                </span>
                <span className="text-xs font-semibold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-800/60 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                  Live
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Radio className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Available surplus items waiting for claim
          </p>
        </div>

        {/* Waste Prevented Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-900/40 border border-amber-500/20 p-5 shadow-lg backdrop-blur-sm">
          <div className="absolute top-0 right-0 -mr-4 -mt-4 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Est. Waste Diverted
              </p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight font-['Outfit',sans-serif]">
                  ~{estimatedWasteKg.toFixed(1)}
                </span>
                <span className="text-sm font-semibold text-amber-400">
                  kg
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Flame className="w-6 h-6" />
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Food, paper & supplies saved from landfills
          </p>
        </div>

      </div>

      {/* 2. Main Radar Visualizer & Urgency Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Visual Radar Screen (8 Cols on Desktop) */}
        <div className="lg:col-span-8 rounded-3xl bg-slate-950/80 border border-slate-800/90 p-5 sm:p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
          
          {/* Radar Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping absolute inset-0" />
                <div className="w-3 h-3 rounded-full bg-emerald-500 relative" />
              </div>
              <h2 className="text-lg font-bold text-white font-['Outfit',sans-serif] tracking-wide flex items-center gap-2">
                Campus Resource Radar
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-normal font-sans border border-slate-700">
                  360° Real-Time Scan
                </span>
              </h2>
            </div>

            {/* Radar Legend */}
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-500/30" />
                <span className="text-slate-300">Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-500/30" />
                <span className="text-slate-300">Claimed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                <span className="text-slate-300">Rescued</span>
              </div>
            </div>
          </div>

          {/* 2D CSS / SVG Radar Container */}
          <div className="relative w-full aspect-square max-w-[540px] mx-auto flex items-center justify-center select-none my-2">
            
            {/* Outer Circular Bounds */}
            <div className="absolute inset-0 rounded-full border border-emerald-500/30 bg-[#070b14]/90 shadow-[inset_0_0_60px_rgba(16,185,129,0.06)] overflow-hidden">
              
              {/* Animated Rotating Radar Sweep Line */}
              <div 
                className="absolute inset-0 origin-center animate-radar-sweep pointer-events-none"
                style={{
                  background: 'conic-gradient(from 0deg at 50% 50%, rgba(16, 185, 129, 0.22) 0deg, rgba(16, 185, 129, 0.04) 45deg, transparent 90deg, transparent 360deg)'
                }}
              />

              {/* Concentric Range Rings */}
              <div className="absolute inset-[15%] rounded-full border border-emerald-500/15 pointer-events-none" />
              <div className="absolute inset-[32%] rounded-full border border-emerald-500/20 pointer-events-none" />
              <div className="absolute inset-[50%] rounded-full border border-emerald-500/25 pointer-events-none" />
              <div className="absolute inset-[68%] rounded-full border border-emerald-500/20 border-dashed pointer-events-none" />
              
              {/* Radar Crosshairs */}
              <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-emerald-500/25 pointer-events-none" />
              <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-emerald-500/25 pointer-events-none" />

              {/* Campus Zone Quadrant Labels */}
              <div className="absolute top-4 left-6 pointer-events-none">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400/80 bg-slate-950/80 px-2 py-0.5 rounded border border-emerald-500/20 shadow-sm">
                  North Quad
                </span>
                <p className="text-[9px] text-slate-500 mt-0.5">Design & Architecture</p>
              </div>

              <div className="absolute top-4 right-6 text-right pointer-events-none">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400/80 bg-slate-950/80 px-2 py-0.5 rounded border border-emerald-500/20 shadow-sm">
                  Science Hub
                </span>
                <p className="text-[9px] text-slate-500 mt-0.5">STEM & Labs</p>
              </div>

              <div className="absolute bottom-4 left-6 pointer-events-none">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400/80 bg-slate-950/80 px-2 py-0.5 rounded border border-emerald-500/20 shadow-sm">
                  South Campus
                </span>
                <p className="text-[9px] text-slate-500 mt-0.5">Library & Fine Arts</p>
              </div>

              <div className="absolute bottom-4 right-6 text-right pointer-events-none">
                <span className="text-[11px] font-extrabold uppercase tracking-widest text-emerald-400/80 bg-slate-950/80 px-2 py-0.5 rounded border border-emerald-500/20 shadow-sm">
                  Student Union
                </span>
                <p className="text-[9px] text-slate-500 mt-0.5">Dining & Events</p>
              </div>

              {/* Center Radar Beacon */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-emerald-400/30 border border-emerald-400 flex items-center justify-center pointer-events-none">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-300" />
              </div>

              {/* Resource Blips */}
              {resources.map((item) => {
                const color = getStatusColor(item.status);
                const isHovered = hoveredResource?.id === item.id;
                const isUrgent = item.status === 'AVAILABLE' && item.expiresAt - currentTime < 60 * 60 * 1000;

                return (
                  <div
                    key={item.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-10 group"
                    style={{
                      left: `${item.radarCoords.x}%`,
                      top: `${item.radarCoords.y}%`,
                    }}
                    onMouseEnter={() => setHoveredResource(item)}
                    onMouseLeave={() => setHoveredResource(null)}
                    onClick={() => setHoveredResource(item)}
                  >
                    {/* Blip Outer Pulse Ring */}
                    {item.status !== 'PICKED_UP' && (
                      <span className={`absolute -inset-2 rounded-full ${color.pulse} opacity-40 animate-ping pointer-events-none`} />
                    )}

                    {/* Blip Core Dot */}
                    <div 
                      className={`relative w-4 h-4 rounded-full ${color.bg} border-2 border-slate-900 shadow-[0_0_12px_currentColor] transition-transform duration-200 ${
                        isHovered ? 'scale-150 ring-4 ring-white/30 z-20' : 'hover:scale-125'
                      }`}
                    >
                      {isUrgent && (
                        <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 border border-white animate-bounce" />
                      )}
                    </div>
                  </div>
                );
              })}

            </div>

            {/* Interactive Hover / Selected Tooltip Overlay */}
            {hoveredResource && (
              <div 
                className="absolute z-30 pointer-events-none transition-all duration-150 animate-in fade-in zoom-in-95"
                style={{
                  left: `${Math.min(Math.max(hoveredResource.radarCoords.x, 20), 80)}%`,
                  top: `${Math.min(Math.max(hoveredResource.radarCoords.y, 18), 75)}%`,
                  transform: 'translate(-50%, -120%)'
                }}
              >
                <div className="bg-slate-900/95 text-white text-xs rounded-xl p-3 shadow-2xl border border-slate-700 w-56 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300">
                      {hoveredResource.category}
                    </span>
                    <span className={`text-[11px] font-semibold ${getStatusColor(hoveredResource.status).text}`}>
                      {hoveredResource.status}
                    </span>
                  </div>
                  <p className="font-bold text-slate-100 line-clamp-1">{hoveredResource.title}</p>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span className="truncate">{hoveredResource.roomDetails}</span>
                  </p>
                  <div className="mt-2 pt-1.5 border-t border-slate-800 flex items-center justify-between font-mono text-[11px]">
                    <span className="text-slate-400">Qty: {hoveredResource.quantity} {hoveredResource.unit}</span>
                    <span className="text-amber-400 font-bold">{formatCountdown(hoveredResource.expiresAt)}</span>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Quick Zone Filter Selector */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Campus Sectors:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'All Zones', id: null },
                { label: 'North Quad', id: 'NORTH_QUAD' },
                { label: 'Science Hub', id: 'SCIENCE_HUB' },
                { label: 'Student Union', id: 'STUDENT_UNION' },
                { label: 'South Campus', id: 'SOUTH_CAMPUS' },
              ].map((zone) => (
                <button
                  key={zone.label}
                  onClick={() => setSelectedZone(zone.id)}
                  className={`px-2.5 py-1 rounded-lg transition text-[11px] font-medium ${
                    selectedZone === zone.id
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {zone.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* 3. Live Urgency Panel ("Expiring Soon" - 4 Cols on Desktop) */}
        <div className="lg:col-span-4 space-y-4">
          
          <div className="rounded-3xl bg-slate-950/80 border border-slate-800/90 p-5 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Flame className="w-4 h-4 animate-pulse text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white font-['Outfit',sans-serif]">
                    Urgent Radar Alerts
                  </h3>
                  <p className="text-[11px] text-slate-400">Expiring in &lt; 2 hours</p>
                </div>
              </div>
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-950/80 text-amber-300 border border-amber-800/60">
                {urgentResources.length} Critical
              </span>
            </div>

            {/* Urgent Items List */}
            <div className="mt-3 space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
              {urgentResources.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-400 mb-2 opacity-80" />
                  All active resources have safe expiry windows.
                </div>
              ) : (
                urgentResources.map((item) => {
                  const countdown = formatCountdown(item.expiresAt);
                  const isCritical = item.expiresAt - currentTime < 30 * 60 * 1000;

                  return (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl border transition-all ${
                        isCritical
                          ? 'bg-red-950/30 border-red-900/50 hover:border-red-700/60'
                          : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
                      }`}
                      onMouseEnter={() => setHoveredResource(item)}
                      onMouseLeave={() => setHoveredResource(null)}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 mb-1">
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wide ${
                              isCritical ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                            }`}>
                              {isCritical ? 'CRITICAL' : 'EXPIRING'}
                            </span>
                            <span className="text-[10px] text-slate-400 truncate font-medium">
                              {item.category}
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-100 truncate">
                            {item.title}
                          </h4>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] pt-2 border-t border-slate-800/50">
                        <span className="text-slate-400 truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span className="truncate">{item.roomDetails}</span>
                        </span>
                        <span className={`font-mono font-bold flex items-center gap-1 shrink-0 ${
                          isCritical ? 'text-red-400 animate-pulse' : 'text-amber-400'
                        }`}>
                          <Clock className="w-3 h-3" />
                          {countdown}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center gap-2 text-[11px] text-slate-400">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Items reaching zero are cleared from the radar.</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
