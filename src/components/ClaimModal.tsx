import { useState } from 'react';
import { Resource, Status } from '../types';
import { getCategoryVisual } from './PostResourceModal';
import { X, CheckCircle2, MapPin, Clock, Award, HeartHandshake, Sparkles, UserCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ClaimModalProps {
  resource: Resource | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (resourceId: string, newStatus: Status, claimedBy?: string) => void;
}

export default function ClaimModal({ resource, isOpen, onClose, onUpdateStatus }: ClaimModalProps) {
  const [claimantName, setClaimantName] = useState('Alex (Student)');

  if (!isOpen || !resource) return null;

  const visual = getCategoryVisual(resource.category);
  const CategoryIcon = visual.icon;

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#3b82f6', '#f59e0b', '#6366f1'],
      });
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#10b981', '#34d399', '#6ee7b7'],
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#3b82f6', '#60a5fa', '#93c5fd'],
        });
      }, 250);
    } catch (e) {
      console.warn('Confetti effect error:', e);
    }
  };

  const handleClaim = () => {
    onUpdateStatus(resource.id, 'CLAIMED', claimantName.trim() || 'Student');
  };

  const handleConfirmPickup = () => {
    onUpdateStatus(resource.id, 'PICKED_UP', resource.claimedBy || claimantName);
    triggerConfetti();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-lg rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl p-6 sm:p-7 space-y-6 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className={`p-2.5 rounded-xl border ${visual.borderColor} bg-slate-900 ${visual.accent}`}>
              <CategoryIcon className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Resource Lifecycle Manager
              </span>
              <h2 className="text-lg font-bold text-white font-['Outfit',sans-serif] line-clamp-1">
                {resource.title}
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Step Lifecycle Stepper */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>Claim & Rescue Workflow</span>
            <span className="font-mono text-emerald-400 text-[11px]">
              {resource.status === 'AVAILABLE' && 'Step 1 of 3'}
              {resource.status === 'CLAIMED' && 'Step 2 of 3'}
              {resource.status === 'PICKED_UP' && 'Step 3 of 3 (Complete)'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            
            {/* Step 1: Available */}
            <div className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition ${
              resource.status === 'AVAILABLE'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 font-bold shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>1. Available</span>
            </div>

            {/* Step 2: Claimed */}
            <div className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition ${
              resource.status === 'CLAIMED'
                ? 'bg-amber-950/80 border-amber-500 text-amber-300 font-bold shadow-[0_0_10px_rgba(245,158,11,0.2)]'
                : resource.status === 'PICKED_UP'
                ? 'bg-slate-950/80 border-emerald-800 text-emerald-400'
                : 'bg-slate-950/40 border-slate-800 text-slate-500'
            }`}>
              <span className={`w-2 h-2 rounded-full ${resource.status === 'CLAIMED' ? 'bg-amber-400 animate-ping' : 'bg-slate-600'}`} />
              <span>2. Claimed</span>
            </div>

            {/* Step 3: Rescued */}
            <div className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition ${
              resource.status === 'PICKED_UP'
                ? 'bg-blue-950/80 border-blue-500 text-blue-300 font-bold shadow-[0_0_10px_rgba(59,130,246,0.2)]'
                : 'bg-slate-950/40 border-slate-800 text-slate-500'
            }`}>
              <Award className="w-3.5 h-3.5 text-blue-400" />
              <span>3. Rescued</span>
            </div>

          </div>
        </div>

        {/* Resource Details Summary */}
        <div className="space-y-3 text-xs sm:text-sm">
          
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800">
              <span className="text-[11px] text-slate-400 block font-medium">Quantity Available</span>
              <span className="text-base font-bold text-white mt-0.5 block">
                {resource.quantity} {resource.unit}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800">
              <span className="text-[11px] text-slate-400 block font-medium">Donor / Organizer</span>
              <span className="text-base font-bold text-white mt-0.5 block truncate">
                {resource.donorName}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1.5">
            <span className="text-[11px] text-slate-400 block font-medium">Pickup Spot & Building</span>
            <div className="flex items-center gap-2 text-slate-200 font-semibold">
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{resource.zone.replace('_', ' ')} — {resource.roomDetails}</span>
            </div>
          </div>

        </div>

        {/* Dynamic Action Section based on Lifecycle Status */}
        {resource.status === 'AVAILABLE' && (
          <div className="space-y-4 pt-2 border-t border-slate-800">
            <div className="space-y-1.5 text-xs">
              <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                Claiming As (Your Name / Club):
              </label>
              <input
                type="text"
                value={claimantName}
                onChange={(e) => setClaimantName(e.target.value)}
                placeholder="e.g. Alex (Student) or CS Study Group"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 text-xs sm:text-sm font-semibold transition"
              >
                Cancel
              </button>

              <button
                type="button"
                id="claim-resource-action-button"
                onClick={handleClaim}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition flex items-center gap-2"
              >
                <HeartHandshake className="w-4 h-4" />
                Reserve & Claim Item
              </button>
            </div>
          </div>
        )}

        {resource.status === 'CLAIMED' && (
          <div className="space-y-4 pt-2 border-t border-slate-800">
            <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-800/60 text-amber-300 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-200">
                <Clock className="w-4 h-4 text-amber-400" />
                Item Claimed by {resource.claimedBy || 'Student'}!
              </div>
              <p className="text-slate-300 leading-relaxed">
                Please proceed to <span className="font-semibold text-white">{resource.roomDetails}</span> to collect your item. Once you have physically picked it up, confirm below to update the campus impact meter!
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 text-xs sm:text-sm font-semibold transition"
              >
                Close
              </button>

              <button
                type="button"
                id="confirm-pickup-action-button"
                onClick={handleConfirmPickup}
                className="px-6 py-2.5 bg-blue-500 hover:bg-blue-400 active:bg-blue-600 text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.3)] transition flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Confirm Pickup (Rescue Item)
              </button>
            </div>
          </div>
        )}

        {resource.status === 'PICKED_UP' && (
          <div className="space-y-4 pt-2 border-t border-slate-800 text-center">
            <div className="p-4 rounded-2xl bg-blue-950/40 border border-blue-800/60 space-y-2">
              <div className="w-12 h-12 rounded-full bg-blue-500/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Item Successfully Rescued!</h3>
              <p className="text-xs text-slate-300 max-w-sm mx-auto">
                This surplus resource was saved from being wasted and redirected to someone in need.
              </p>
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-semibold rounded-xl transition"
              >
                Close Window
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
