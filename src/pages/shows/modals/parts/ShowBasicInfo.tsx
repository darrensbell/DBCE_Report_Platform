
import React from 'react';
import { Building2, Calendar } from 'lucide-react';
import { ShowDefinition } from '../../../../types';

interface Props {
  formData: Partial<ShowDefinition>;
  onChange: (field: keyof ShowDefinition, value: string) => void;
}

const ShowBasicInfo: React.FC<Props> = ({ formData, onChange }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Event Name */}
      <div className="col-span-2">
         <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Event Name</label>
         <input 
           required
           type="text" 
           value={formData.event_name || ''}
           onChange={e => onChange('event_name', e.target.value)}
           placeholder="e.g. Les Misérables"
           className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
         />
      </div>

      {/* Venue */}
      <div>
         <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" /> Venue Name
         </label>
         <input 
           required
           type="text" 
           value={formData.venue_name || ''}
           onChange={e => onChange('venue_name', e.target.value)}
           placeholder="e.g. Main Stage"
           className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
         />
      </div>

      {/* Show Time */}
      <div>
         <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" /> Show Time / Type
         </label>
         <input 
           required
           type="text" 
           value={formData.show_time || ''}
           onChange={e => onChange('show_time', e.target.value)}
           placeholder="e.g. Evening or 19:30"
           className="w-full bg-slate-950 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
         />
      </div>
    </div>
  );
};

export default ShowBasicInfo;
