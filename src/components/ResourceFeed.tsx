import { useState, useMemo } from 'react';
import { Resource, Category, CampusZone } from '../types';
import { getCategoryVisual } from './PostResourceModal';
import { Search, MapPin, Clock, X, Tag, Sparkles, Filter, CheckCircle2 } from 'lucide-react';

interface ResourceFeedProps {
  resources: Resource[];
  currentTime: number;
  onSelectResourceForClaim: (resource: Resource) => void;
}

export default function ResourceFeed({ resources, currentTime, onSelectResourceForClaim }: ResourceFeedProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | 'ALL'>('ALL');
  const [selectedZone, setSelectedZone] = useState<CampusZone | 'ALL'>('ALL');

  // Compute live category item counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: resources.length,
      FOOD: 0,
      BOOKS: 0,
      STATIONERY: 0,
      EVENT: 0,
      OTHER: 0,
    };
    resources.forEach((r) => {
      if (counts[r.category] !== undefined) {
        counts[r.category]++;
      }
    });
    return counts;
  }, [resources]);

  // Filtered resources
  const filteredResources = useMemo(() => {
    return resources.filter((item) => {
      // 1. Search Query Filter (Title, Description, Tags)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(q);
        const matchesDesc = item.description.toLowerCase().includes(q);
        const matchesDonor = item.donorName.toLowerCase().includes(q);
        const matchesTags = item.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesDonor && !matchesTags) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }

      // 3. Campus Zone Filter
      if (selectedZone !== 'ALL' && item.zone !== selectedZone) {
        return false;
      }

      return true;
    });
  }, [resources, searchQuery, selectedCategory, selectedZone]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedZone('ALL');
  };

  const hasActiveFilters = searchQuery.trim() !== '' || selectedCategory !== 'ALL' || selectedZone !== 'ALL';

  const formatCountdown = (expiresAt: number) => {
    const diff = expiresAt - currentTime;
    if (diff <= 0) return 'Expired';
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (hours > 0) {
      return `${hours}h ${minutes}m left`;
    }
    return `${minutes}m ${seconds}s left`;
  };

  const getStatusBadge = (status: Resource['status']) => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
            Available
          </span>
        );
      case 'CLAIMED':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-400 border border-amber-800/60 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5" />
            Claimed
          </span>
        );
      case 'PICKED_UP':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-950/80 text-blue-400 border border-blue-800/60 shadow-sm">
            <CheckCircle2 className="w-3 h-3 mr-1 text-blue-400" />
            Rescued
          </span>
        );
    }
  };

  const getCategoryColor = (category: Category) => {
    switch (category) {
      case 'FOOD':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'BOOKS':
        return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';
      case 'STATIONERY':
        return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
      case 'EVENT':
        return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
      case 'OTHER':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    }
  };

  const categories: { label: string; value: Category | 'ALL' }[] = [
    { label: 'All Items', value: 'ALL' },
    { label: 'Food', value: 'FOOD' },
    { label: 'Books', value: 'BOOKS' },
    { label: 'Stationery', value: 'STATIONERY' },
    { label: 'Event Supplies', value: 'EVENT' },
    { label: 'Other', value: 'OTHER' },
  ];

  const zones: { label: string; value: CampusZone | 'ALL' }[] = [
    { label: 'All Campus Zones', value: 'ALL' },
    { label: 'North Quad (Design/Arch)', value: 'NORTH_QUAD' },
    { label: 'Science Hub (STEM/Labs)', value: 'SCIENCE_HUB' },
    { label: 'Student Union (Dining/Events)', value: 'STUDENT_UNION' },
    { label: 'South Campus (Library/Arts)', value: 'SOUTH_CAMPUS' },
  ];

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Multi-Filter Search Bar */}
      <div className="rounded-3xl bg-slate-950/80 border border-slate-800/90 p-5 sm:p-6 shadow-xl backdrop-blur-md space-y-4">
        
        {/* Top Filter Controls (Search + Zone Dropdown) */}
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          
          {/* Instant Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="resource-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, tags (pizza, calculus, pens, markers)..."
              className="w-full pl-10 pr-9 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Campus Zone Filter Dropdown */}
          <div className="relative min-w-[220px]">
            <MapPin className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="zone-filter-select"
              value={selectedZone}
              onChange={(e) => setSelectedZone(e.target.value as CampusZone | 'ALL')}
              className="w-full pl-10 pr-8 py-2.5 bg-slate-900/90 border border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition appearance-none cursor-pointer"
            >
              {zones.map((z) => (
                <option key={z.value} value={z.value} className="bg-slate-900 text-slate-100">
                  {z.label}
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
              ▼
            </div>
          </div>

        </div>

        {/* Category Filter Chips Bar */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/80 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              Category:
            </span>
            {categories.map((cat) => {
              const count = categoryCounts[cat.value] || 0;
              const isSelected = selectedCategory === cat.value;

              return (
                <button
                  key={cat.value}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                      : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isSelected
                        ? 'bg-slate-950/20 text-slate-950 font-extrabold'
                        : 'bg-slate-800 text-slate-400 font-mono'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Reset Filters Quick Button */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 transition"
            >
              <X className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          )}

        </div>

      </div>

      {/* 2. Feed Results Summary */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span className="font-semibold text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          Showing {filteredResources.length} of {resources.length} Campus Resources
        </span>
        {hasActiveFilters && (
          <span className="text-slate-400">
            Filtered by:{' '}
            {selectedCategory !== 'ALL' && <span className="text-emerald-400 font-semibold">{selectedCategory} </span>}
            {selectedZone !== 'ALL' && <span className="text-blue-400 font-semibold">{selectedZone.replace('_', ' ')} </span>}
            {searchQuery && <span className="text-amber-400 font-semibold">"{searchQuery}"</span>}
          </span>
        )}
      </div>

      {/* 3. Resource Cards Grid */}
      {filteredResources.length === 0 ? (
        
        /* Empty State */
        <div className="rounded-3xl bg-slate-950/70 border border-dashed border-slate-800 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 mx-auto flex items-center justify-center text-slate-500">
            <Search className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-200">No resources found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              We couldn't find any resources matching your current search criteria. Try loosening your filters or searching for general categories like food or stationery.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-md transition"
            >
              Reset All Filters
            </button>
            <button
              onClick={() => {
                clearFilters();
                setSelectedCategory('FOOD');
              }}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition"
            >
              Show Available Food
            </button>
          </div>
        </div>

      ) : (

        /* Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredResources.map((item) => {
            const timeRemaining = formatCountdown(item.expiresAt);
            const isUrgent = item.status === 'AVAILABLE' && item.expiresAt - currentTime < 60 * 60 * 1000;
            const visual = getCategoryVisual(item.category);
            const CategoryIcon = visual.icon;

            return (
              <div
                key={item.id}
                className="group rounded-3xl bg-slate-950/80 border border-slate-800/90 hover:border-emerald-500/40 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)] transition-all duration-300 flex flex-col justify-between overflow-hidden backdrop-blur-md"
              >
                
                {/* Card Visual Header with Clean Built-in SVG Pattern (Zero External Network Req) */}
                <div className={`relative h-36 w-full bg-gradient-to-br ${visual.bgGradient} border-b border-slate-800/80 overflow-hidden flex flex-col justify-between p-4`}>
                  
                  {/* Subtle Background SVG Geometry */}
                  <div className="absolute -right-4 -bottom-4 opacity-15 text-white pointer-events-none">
                    <CategoryIcon className="w-32 h-32" />
                  </div>

                  {/* Top Floating Badges */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-1 rounded-xl text-[11px] font-bold uppercase tracking-wider border backdrop-blur-md shadow-sm flex items-center gap-1.5 ${getCategoryColor(item.category)}`}>
                      <CategoryIcon className="w-3.5 h-3.5" />
                      {item.category}
                    </span>
                    <div>{getStatusBadge(item.status)}</div>
                  </div>

                  {/* Bottom Image Expiry Countdown */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className={`font-mono text-xs px-2.5 py-1 rounded-lg backdrop-blur-md flex items-center gap-1.5 border ${
                      isUrgent
                        ? 'bg-red-950/90 text-red-300 border-red-800/80 animate-pulse'
                        : 'bg-slate-950/80 text-slate-200 border-slate-800'
                    }`}>
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {timeRemaining}
                    </span>

                    <span className="text-xs font-bold text-white bg-slate-950/80 px-2.5 py-1 rounded-lg border border-slate-800 backdrop-blur-md">
                      {item.quantity} {item.unit}
                    </span>
                  </div>

                </div>


                {/* Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  
                  <div>
                    <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        onClick={() => setSearchQuery(tag)}
                        className="cursor-pointer text-[10px] font-medium text-slate-400 hover:text-emerald-300 bg-slate-900/90 hover:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-800 transition flex items-center gap-1"
                      >
                        <Tag className="w-2.5 h-2.5 text-slate-500" />
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Location & Donor Footer */}
                  <div className="pt-3.5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                    <div className="flex items-center gap-1.5 text-slate-300 min-w-0">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <div className="truncate text-[11px]">
                        <span className="font-semibold text-slate-200">{item.zone.replace('_', ' ')}</span>
                        <span className="text-slate-400 ml-1">({item.roomDetails})</span>
                      </div>
                    </div>

                    {/* Interactive Claim / Lifecycle Action Button */}
                    <div className="shrink-0">
                      {item.status === 'AVAILABLE' && (
                        <button
                          onClick={() => onSelectResourceForClaim(item)}
                          className="w-full sm:w-auto px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs shadow-sm transition flex items-center justify-center gap-1.5"
                        >
                          Claim Resource
                        </button>
                      )}

                      {item.status === 'CLAIMED' && (
                        <button
                          onClick={() => onSelectResourceForClaim(item)}
                          className="w-full sm:w-auto px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold rounded-xl text-xs border border-amber-500/40 transition flex items-center justify-center gap-1.5"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                          Ready for Pickup
                        </button>
                      )}

                      {item.status === 'PICKED_UP' && (
                        <button
                          onClick={() => onSelectResourceForClaim(item)}
                          className="w-full sm:w-auto px-3 py-1.5 bg-slate-900 text-blue-400 font-semibold rounded-xl text-xs border border-slate-800 transition flex items-center justify-center gap-1.5 opacity-80 hover:opacity-100"
                        >
                          <CheckCircle2 className="w-3 h-3 text-blue-400" />
                          View Rescued Details
                        </button>
                      )}
                    </div>

                  </div>

                </div>

              </div>
            );
          })}
        </div>


      )}

    </div>
  );
}
