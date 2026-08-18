import { useState, useId } from 'react';
import { Resource, Category, CampusZone } from '../types';
import { X, PlusCircle, Clock, MapPin, Tag, AlertCircle, Sparkles, Utensils, BookOpen, PenTool, Palette, Package } from 'lucide-react';

interface PostResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostResource: (newResource: Resource) => void;
}

// Built-in lightweight SVG pattern category visuals (zero external network requests)
export function getCategoryVisual(category: Category) {
  switch (category) {
    case 'FOOD':
      return {
        bgGradient: 'from-emerald-600/30 via-teal-900/40 to-slate-950',
        borderColor: 'border-emerald-500/30',
        icon: Utensils,
        accent: 'text-emerald-400',
        label: 'Food & Refreshments'
      };
    case 'BOOKS':
      return {
        bgGradient: 'from-indigo-600/30 via-blue-900/40 to-slate-950',
        borderColor: 'border-indigo-500/30',
        icon: BookOpen,
        accent: 'text-indigo-400',
        label: 'Books & Textbooks'
      };
    case 'STATIONERY':
      return {
        bgGradient: 'from-cyan-600/30 via-sky-900/40 to-slate-950',
        borderColor: 'border-cyan-500/30',
        icon: PenTool,
        accent: 'text-cyan-400',
        label: 'Stationery & Notes'
      };
    case 'EVENT':
      return {
        bgGradient: 'from-purple-600/30 via-fuchsia-900/40 to-slate-950',
        borderColor: 'border-purple-500/30',
        icon: Palette,
        accent: 'text-purple-400',
        label: 'Event Materials & Art'
      };
    case 'OTHER':
      return {
        bgGradient: 'from-amber-600/30 via-orange-900/40 to-slate-950',
        borderColor: 'border-amber-500/30',
        icon: Package,
        accent: 'text-amber-400',
        label: 'General Campus Surplus'
      };
  }
}

// Computes randomized coordinates within the quadrant boundary on the radar
function calculateRadarCoordinates(zone: CampusZone): { x: number; y: number } {
  const randomOffset = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

  switch (zone) {
    case 'NORTH_QUAD':
      return { x: randomOffset(20, 40), y: randomOffset(18, 40) };
    case 'SCIENCE_HUB':
      return { x: randomOffset(62, 85), y: randomOffset(18, 40) };
    case 'STUDENT_UNION':
      return { x: randomOffset(50, 75), y: randomOffset(50, 75) };
    case 'SOUTH_CAMPUS':
      return { x: randomOffset(18, 40), y: randomOffset(60, 82) };
  }
}

export default function PostResourceModal({ isOpen, onClose, onPostResource }: PostResourceModalProps) {
  const titleInputId = useId();
  const categorySelectId = useId();
  const quantityInputId = useId();
  const unitInputId = useId();
  const zoneSelectId = useId();
  const roomInputId = useId();
  const descriptionTextareaId = useId();
  const donorInputId = useId();
  const tagsInputId = useId();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('FOOD');
  const [quantity, setQuantity] = useState('5');
  const [unit, setUnit] = useState('items');
  const [zone, setZone] = useState<CampusZone>('STUDENT_UNION');
  const [roomDetails, setRoomDetails] = useState('');
  const [description, setDescription] = useState('');
  const [donorName, setDonorName] = useState('Campus Student / Club');
  const [tagsInput, setTagsInput] = useState('');
  const [expiryMinutes, setExpiryMinutes] = useState<number>(60); // Default 1 hour
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Resource title is required.';
    if (!quantity || isNaN(Number(quantity)) || Number(quantity) <= 0) {
      errs.quantity = 'Valid quantity is required.';
    }
    if (!unit.trim()) errs.unit = 'Unit is required.';
    if (!roomDetails.trim()) errs.roomDetails = 'Room / pickup location is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const now = Date.now();
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    if (parsedTags.length === 0) {
      parsedTags.push(category.toLowerCase(), 'campus');
    }

    const newResource: Resource = {
      id: `res-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || `Surplus ${category.toLowerCase()} available for student pickup.`,
      category,
      quantity: Number(quantity),
      unit: unit.trim(),
      zone,
      roomDetails: roomDetails.trim(),
      radarCoords: calculateRadarCoordinates(zone),
      imageUrl: '', // Pure SVG/CSS visual representation
      postedAt: now,
      expiresAt: now + expiryMinutes * 60 * 1000,
      status: 'AVAILABLE',
      tags: parsedTags,
      donorName: donorName.trim() || 'Campus Community Donor',
    };

    onPostResource(newResource);
    onClose();

    // Reset form
    setTitle('');
    setDescription('');
    setRoomDetails('');
    setTagsInput('');
    setErrors({});
  };

  // Demo speed preset buttons
  const applyPreset = (type: 'FOOD' | 'BOOKS' | 'STATIONERY') => {
    if (type === 'FOOD') {
      setTitle('Fresh Catering Bagels & Coffee Box');
      setCategory('FOOD');
      setQuantity('10');
      setUnit('portions');
      setZone('STUDENT_UNION');
      setRoomDetails('Student Union Room 104 Lounge');
      setDescription('Unopened morning catering bagels with assorted spreads and sealed coffee cups.');
      setTagsInput('bagels, breakfast, snacks, coffee');
      setExpiryMinutes(45);
      setDonorName('Robotics Symposium');
    } else if (type === 'BOOKS') {
      setTitle('Linear Algebra with Applications (9th Ed)');
      setCategory('BOOKS');
      setQuantity('1');
      setUnit('copy');
      setZone('SCIENCE_HUB');
      setRoomDetails('Math Tutoring Center - Desk 2');
      setDescription('Clean hardcover copy with study guides for Math 204.');
      setTagsInput('math, linear algebra, textbook, stem');
      setExpiryMinutes(180);
      setDonorName('Math Club');
    } else if (type === 'STATIONERY') {
      setTitle('Box of Mechanical Pencils & Lead Refills');
      setCategory('STATIONERY');
      setQuantity('12');
      setUnit('packs');
      setZone('NORTH_QUAD');
      setRoomDetails('Architecture Lab Bench 5');
      setDescription('Extra 0.5mm and 0.7mm mechanical drafting pencils.');
      setTagsInput('pencils, drafting, stationery, architecture');
      setExpiryMinutes(360);
      setDonorName('Design Society');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white font-['Outfit',sans-serif]">
                Post a Campus Resource
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Instantly broadcast surplus items to the live Campus Radar
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Fast Template Presets */}
        <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Quick Demo Presets:
            </span>
            <span className="text-[10px] text-slate-500">Auto-fills realistic surplus data</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('FOOD')}
              className="px-3 py-1 bg-emerald-950/80 hover:bg-emerald-900/80 text-emerald-300 text-xs font-semibold rounded-lg border border-emerald-800/60 transition"
            >
              + Leftover Bagels & Coffee
            </button>
            <button
              type="button"
              onClick={() => applyPreset('BOOKS')}
              className="px-3 py-1 bg-indigo-950/80 hover:bg-indigo-900/80 text-indigo-300 text-xs font-semibold rounded-lg border border-indigo-800/60 transition"
            >
              + Linear Algebra Textbook
            </button>
            <button
              type="button"
              onClick={() => applyPreset('STATIONERY')}
              className="px-3 py-1 bg-cyan-950/80 hover:bg-cyan-900/80 text-cyan-300 text-xs font-semibold rounded-lg border border-cyan-800/60 transition"
            >
              + Mechanical Pencils Box
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
          
          {/* Resource Title */}
          <div className="space-y-1.5">
            <label htmlFor={titleInputId} className="font-semibold text-slate-300 flex items-center justify-between">
              <span>Resource Title *</span>
              {errors.title && <span className="text-red-400 text-xs flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.title}</span>}
            </label>
            <input
              id={titleInputId}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 3 Boxes of Leftover Margherita Pizza"
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
            />
          </div>

          {/* Category & Quantity Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            
            <div className="space-y-1.5">
              <label htmlFor={categorySelectId} className="font-semibold text-slate-300">Category *</label>
              <select
                id={categorySelectId}
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              >
                <option value="FOOD">Food & Refreshments</option>
                <option value="BOOKS">Books & Textbooks</option>
                <option value="STATIONERY">Stationery Supplies</option>
                <option value="EVENT">Event Materials & Art</option>
                <option value="OTHER">Other Surplus</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={quantityInputId} className="font-semibold text-slate-300 flex items-center justify-between">
                <span>Quantity *</span>
                {errors.quantity && <span className="text-red-400 text-xs">{errors.quantity}</span>}
              </label>
              <input
                id={quantityInputId}
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={unitInputId} className="font-semibold text-slate-300 flex items-center justify-between">
                <span>Unit *</span>
                {errors.unit && <span className="text-red-400 text-xs">{errors.unit}</span>}
              </label>
              <input
                id={unitInputId}
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="boxes, items, kg"
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              />
            </div>

          </div>

          {/* Location & Sector Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            <div className="space-y-1.5">
              <label htmlFor={zoneSelectId} className="font-semibold text-slate-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                Campus Sector *
              </label>
              <select
                id={zoneSelectId}
                value={zone}
                onChange={(e) => setZone(e.target.value as CampusZone)}
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              >
                <option value="NORTH_QUAD">North Quad (Design & Arch)</option>
                <option value="SCIENCE_HUB">Science Hub (STEM & Labs)</option>
                <option value="STUDENT_UNION">Student Union (Dining & Events)</option>
                <option value="SOUTH_CAMPUS">South Campus (Library & Arts)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor={roomInputId} className="font-semibold text-slate-300 flex items-center justify-between">
                <span>Room / Exact Pickup Spot *</span>
                {errors.roomDetails && <span className="text-red-400 text-xs">{errors.roomDetails}</span>}
              </label>
              <input
                id={roomInputId}
                type="text"
                value={roomDetails}
                onChange={(e) => setRoomDetails(e.target.value)}
                placeholder="e.g., Room 204 / Front Desk Counter"
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              />
            </div>

          </div>

          {/* Expiry Presets */}
          <div className="space-y-1.5">
            <label className="font-semibold text-slate-300 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Expiry Duration Preset *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: '+30 Minutes (Urgent)', value: 30 },
                { label: '+1 Hour', value: 60 },
                { label: '+3 Hours', value: 180 },
                { label: '+6 Hours', value: 360 },
              ].map((preset) => (
                <button
                  type="button"
                  key={preset.value}
                  onClick={() => setExpiryMinutes(preset.value)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-semibold transition border text-center ${
                    expiryMinutes === preset.value
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-slate-800'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label htmlFor={descriptionTextareaId} className="font-semibold text-slate-300">Description (Optional)</label>
            <textarea
              id={descriptionTextareaId}
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide pickup notes, packaging details, allergen warnings, or condition..."
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition resize-none"
            />
          </div>

          {/* Tags & Donor Attribution */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor={donorInputId} className="font-semibold text-slate-300">Donor Name / Club</label>
              <input
                id={donorInputId}
                type="text"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="e.g. ACM Chapter / Student Union Desk"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor={tagsInputId} className="font-semibold text-slate-300 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                Tags (Comma-separated)
              </label>
              <input
                id={tagsInputId}
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="food, lunch, study, notes"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 text-xs sm:text-sm font-semibold transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              id="submit-post-resource-button"
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 text-xs sm:text-sm font-extrabold rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)] transition flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              Broadcast to Radar
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
