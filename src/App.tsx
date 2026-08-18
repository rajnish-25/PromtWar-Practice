import { useState, useEffect } from 'react';
import { Resource, Status } from './types';
import { generateInitialResources } from './data/seedData';
import RadarHero from './components/RadarHero';
import ResourceFeed from './components/ResourceFeed';
import PostResourceModal from './components/PostResourceModal';
import ClaimModal from './components/ClaimModal';
import SmartMatchDrawer from './components/SmartMatchDrawer';
import { RefreshCw, Radio, CheckCircle, PlusCircle, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'campus_resource_radar_v1';

export default function App() {
  const [resources, setResources] = useState<Resource[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load resources from localStorage', e);
    }
    return generateInitialResources();
  });

  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isSmartMatchOpen, setIsSmartMatchOpen] = useState(false);
  const [selectedResourceForClaim, setSelectedResourceForClaim] = useState<Resource | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resources));
    } catch (e) {
      console.warn('Failed to save resources to localStorage', e);
    }
  }, [resources]);

  // Live timer tick for dynamic relative countdowns
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleResetDemoData = () => {
    const fresh = generateInitialResources();
    setResources(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch (e) {
      console.warn('Failed to save reset resources', e);
    }
    setResetMessage('Demo data successfully re-seeded with fresh timestamps!');
    setTimeout(() => setResetMessage(null), 3000);
  };

  const handlePostResource = (newResource: Resource) => {
    setResources((prev) => [newResource, ...prev]);
    setResetMessage(`"${newResource.title}" successfully broadcasted to Campus Radar!`);
    setTimeout(() => setResetMessage(null), 4000);
  };

  const handleUpdateStatus = (resourceId: string, newStatus: Status, claimedBy?: string) => {
    setResources((prev) =>
      prev.map((r) => {
        if (r.id === resourceId) {
          return {
            ...r,
            status: newStatus,
            claimedBy: claimedBy || r.claimedBy,
            claimedAt: newStatus === 'CLAIMED' ? Date.now() : r.claimedAt,
          };
        }
        return r;
      })
    );

    setSelectedResourceForClaim((prev) =>
      prev && prev.id === resourceId
        ? { ...prev, status: newStatus, claimedBy: claimedBy || prev.claimedBy }
        : prev
    );

    if (newStatus === 'CLAIMED') {
      setResetMessage(`Resource claimed! Please head to the designated pickup spot.`);
    } else if (newStatus === 'PICKED_UP') {
      setResetMessage(`🎉 Item successfully collected & rescued from waste!`);
    }
    setTimeout(() => setResetMessage(null), 4000);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 p-4 sm:p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Navigation / Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <Radio className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white font-['Outfit',sans-serif]">
                  Campus Resource Radar
                </h1>
                <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Live Hero Radar
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Real-time campus surplus discovery & waste prevention platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            
            {/* Smart Match Button */}
            <button
              onClick={() => setIsSmartMatchOpen(true)}
              id="open-smart-match-button"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-gradient-to-r from-teal-500/20 to-emerald-500/20 hover:from-teal-500/30 hover:to-emerald-500/30 text-emerald-300 border border-emerald-500/40 shadow-sm transition"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Smart Match
            </button>

            {/* Post Resource Button */}
            <button
              onClick={() => setIsPostModalOpen(true)}
              id="open-post-resource-modal-button"
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-extrabold rounded-xl bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.25)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)] transition"
            >
              <PlusCircle className="w-4 h-4" />
              + Post Resource
            </button>

            {/* Reset Demo Data Button */}
            <button
              onClick={handleResetDemoData}
              id="reset-demo-button"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 active:bg-slate-950 text-slate-200 border border-slate-700 shadow-md hover:border-slate-600 transition"
              title="Re-seed demo data with fresh dynamic timestamps"
            >
              <RefreshCw className="w-4 h-4 text-emerald-400" />
              Reset Demo
            </button>

          </div>
        </header>

        {resetMessage && (
          <div className="p-3.5 bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-sm rounded-xl flex items-center gap-2 shadow-lg animate-in fade-in">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{resetMessage}</span>
          </div>
        )}

        {/* Phase 2: Campus Resource Radar Hero Section */}
        <RadarHero resources={resources} currentTime={currentTime} />

        {/* Phase 3: Live Resource Feed & Multi-Filter Section */}
        <section className="space-y-4 pt-4 border-t border-slate-800/80">
          <ResourceFeed
            resources={resources}
            currentTime={currentTime}
            onSelectResourceForClaim={(res) => setSelectedResourceForClaim(res)}
          />
        </section>

        {/* Phase 4: Post Resource Modal */}
        <PostResourceModal
          isOpen={isPostModalOpen}
          onClose={() => setIsPostModalOpen(false)}
          onPostResource={handlePostResource}
        />

        {/* Phase 5: Claim & Rescue Lifecycle Modal */}
        <ClaimModal
          resource={selectedResourceForClaim}
          isOpen={!!selectedResourceForClaim}
          onClose={() => setSelectedResourceForClaim(null)}
          onUpdateStatus={handleUpdateStatus}
        />

        {/* Phase 6: Deterministic Offline Smart Matcher */}
        <SmartMatchDrawer
          resources={resources}
          currentTime={currentTime}
          isOpen={isSmartMatchOpen}
          onClose={() => setIsSmartMatchOpen(false)}
          onSelectResourceForClaim={(res) => setSelectedResourceForClaim(res)}
        />

      </div>
    </div>
  );
}





