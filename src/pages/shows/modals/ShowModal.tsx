
import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import { ShowDefinition } from '../../../types';
import ShowBasicInfo from './parts/ShowBasicInfo';
import ShowCapacityTargets from './parts/ShowCapacityTargets';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  showToEdit?: ShowDefinition | null;
  onSave: (show: Partial<ShowDefinition>) => Promise<void>;
  isSaving: boolean;
}

const ShowModal: React.FC<Props> = ({ isOpen, onClose, showToEdit, onSave, isSaving }) => {
  const [formData, setFormData] = useState<Partial<ShowDefinition>>({
    event_name: '',
    venue_name: '',
    show_time: '',
    venue_total_capacity: 0,
    ticket_qty_available: 0,
    revenue_target: 0,
    ticket_target: 0,
    show_id: ''
  });

  useEffect(() => {
    if (showToEdit) {
      setFormData(showToEdit);
    } else {
      setFormData({
        event_name: '',
        venue_name: '',
        show_time: '',
        venue_total_capacity: 0,
        ticket_qty_available: 0,
        revenue_target: 0,
        ticket_target: 0,
        show_id: ''
      });
    }
  }, [showToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field: keyof ShowDefinition, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNumberChange = (field: keyof ShowDefinition, value: string) => {
      const num = value === '' ? 0 : Number(value);
      setFormData(prev => ({ ...prev, [field]: num }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      
      <div className="relative bg-slate-900 w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center bg-slate-800/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            {showToEdit ? 'Edit Show' : 'Add New Show'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          
          <ShowBasicInfo formData={formData} onChange={handleChange} />

          <div className="h-px bg-white/5 my-2"></div>

          <ShowCapacityTargets 
            formData={formData} 
            isEditMode={!!showToEdit} 
            onChange={handleChange} 
            onNumberChange={handleNumberChange} 
          />

          <div className="flex justify-end gap-3 pt-2">
            <button 
               type="button" 
               onClick={onClose} 
               className="px-4 py-2.5 text-slate-400 font-bold hover:text-white transition-colors"
            >
               Cancel
            </button>
            <button 
               type="submit" 
               disabled={isSaving}
               className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2 disabled:opacity-50"
            >
               <Save className="w-4 h-4" />
               {isSaving ? 'Saving...' : 'Save Show'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default ShowModal;
