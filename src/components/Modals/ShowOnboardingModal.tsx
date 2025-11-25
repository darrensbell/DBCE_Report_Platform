
import React, { useState, useEffect } from 'react';
import { MissingShowDefinition } from '../../services/ingestion/uploadSalesCsv';
import { saveShow } from '../../services/shows/manageShows';
import { X, ArrowRight, Building2, Ticket, CheckCircle2, AlertCircle } from 'lucide-react';
import { ShowDefinition } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  missingItems: MissingShowDefinition[];
  onComplete: () => void;
}

const ShowOnboardingModal: React.FC<Props> = ({ isOpen, onClose, missingItems, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form State
  const [venueName, setVenueName] = useState('');
  const [capacity, setCapacity] = useState(0);
  const [revenueTarget, setRevenueTarget] = useState(0);
  
  // Derived current item
  const currentItem = missingItems[currentIndex];

  // Reset form when index changes
  useEffect(() => {
    setVenueName('');
    setCapacity(0);
    setRevenueTarget(0);
  }, [currentIndex]);

  if (!isOpen || !currentItem) return null;

  const totalItems = missingItems.length;

  const handleSaveAndNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const showDef: Partial<ShowDefinition> = {
        event_name: currentItem.event_name,
        show_time: currentItem.show_time,
        venue_name: venueName,
        venue_total_capacity: capacity,
        ticket_qty_available: capacity, // Default to capacity
        revenue_target: revenueTarget,
        ticket_target: capacity // Default target to sell-out
      };

      await saveShow(showDef);

      if (currentIndex < totalItems - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        onComplete();
      }
    } catch (err) {
      console.error("Failed to save show definition", err);
      alert("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-indigo-950/90 backdrop-blur-md transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative bg-slate-900 w-full max-w-lg rounded-2xl border border-indigo-500/30 shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
        
        {/* Progress Header */}
        <div className="bg-slate-950 px-8 py-6 border-b border-white/10">
           <div className="flex justify-between items-center mb-2">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                 <AlertCircle className="w-5 h-5 text-indigo-400" />
                 New Show Detected
              </h2>
              <div className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-full">
                 {currentIndex + 1} of {totalItems}
              </div>
           </div>
           <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div 
                 className="h-full bg-indigo-500 transition-all duration-300"
                 style={{ width: `${((currentIndex + 1) / totalItems) * 100}%` }}
              ></div>
           </div>
        </div>

        {/* Content */}
        <form onSubmit={handleSaveAndNext} className="p-8 space-y-6">
           <div className="p-4 bg-white/5 rounded-xl border border-white/5">
              <p className="text-xs text-slate-500 font-bold uppercase mb-1">Event Name</p>
              <p className="text-xl font-black text-white">{currentItem.event_name}</p>
              <div className="mt-2 inline-block px-2 py-1 bg-indigo-500/20 text-indigo-300 text-xs font-bold rounded">
                 {currentItem.show_time} Performance
              </div>
           </div>

           <div className="space-y-4">
              <div>
                 <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" /> Venue Name
                 </label>
                 <input 
                    required
                    type="text" 
                    value={venueName}
                    onChange={e => setVenueName(e.target.value)}
                    placeholder="e.g. Main Auditorium"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    autoFocus
                 />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 flex items-center gap-1.5">
                       <Ticket className="w-3.5 h-3.5" /> Capacity
                    </label>
                    <input 
                       required
                       type="number" 
                       min="1"
                       value={capacity || ''}
                       onChange={e => setCapacity(Number(e.target.value))}
                       className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5">Rev. Target (£)</label>
                    <input 
                       required
                       type="number" 
                       min="0"
                       value={revenueTarget || ''}
                       onChange={e => setRevenueTarget(Number(e.target.value))}
                       className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    />
                 </div>
              </div>
           </div>

           <div className="pt-4 flex justify-between items-center">
              <button 
                type="button" 
                onClick={onClose} 
                className="text-slate-500 hover:text-white text-sm font-medium px-4 py-2"
              >
                 Skip Setup
              </button>
              <button 
                type="submit"
                disabled={isSaving}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                 {isSaving ? 'Saving...' : (currentIndex === totalItems - 1 ? 'Finish Setup' : 'Save & Next')}
                 {!isSaving && <ArrowRight className="w-4 h-4" />}
              </button>
           </div>
        </form>

      </div>
    </div>
  );
};

export default ShowOnboardingModal;
