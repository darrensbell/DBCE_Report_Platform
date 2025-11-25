import React from 'react';
import {
  MapPin,
  Calendar,
  Users,
  ArchiveRestore,
  Edit2,
  Trash2,
} from 'lucide-react';
import { ShowDefinition } from '../../../types';
import { formatCurrency, formatNumber } from '../../../utils/currency';

interface Props {
  shows: ShowDefinition[];
  error?: string | null;
  onUnarchive: (eventName: string) => void;
  onEdit: (show: ShowDefinition) => void;
  onDelete: (showId: string, name: string) => void;
}

const ShowsTable: React.FC<Props> = ({
  shows,
  error,
  onUnarchive,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-slate-950 text-slate-400 border-b border-white/5 uppercase tracking-wider text-xs">
              <th className="px-6 py-4 font-bold">Event Name</th>
              <th className="px-6 py-4 font-bold">Venue</th>
              <th className="px-6 py-4 font-bold">Show Time</th>
              <th className="px-6 py-4 font-bold text-right">Capacity</th>
              <th className="px-6 py-4 font-bold text-right">Target (£)</th>
              <th className="px-6 py-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {shows.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-6 py-12 text-center text-slate-500 italic"
                >
                  {error
                    ? 'Unable to display shows due to database error.'
                    : 'No shows found.'}
                </td>
              </tr>
            ) : (
              shows.map((show) => (
                <tr
                  key={show.show_id}
                  className={`group hover:bg-white/5 transition-colors ${show.is_archived ? 'opacity-70 grayscale' : ''}`}
                >
                  <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${show.is_archived ? 'bg-slate-600' : 'bg-indigo-500'}`}
                    ></div>
                    {show.event_name}
                    {show.is_archived && (
                      <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                        ARCHIVED
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-slate-300">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {show.venue_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-300">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      {show.show_time}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-300 text-right font-mono">
                    <div className="flex items-center justify-end gap-2">
                      {formatNumber(show.venue_total_capacity)}
                      <Users className="w-3.5 h-3.5 text-slate-600" />
                    </div>
                  </td>
                  <td className="px-6 py-4 text-emerald-400 font-bold text-right font-mono">
                    {show.revenue_target
                      ? formatCurrency(show.revenue_target)
                      : '-'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {show.is_archived ? (
                        <button
                          onClick={() => onUnarchive(show.event_name)}
                          className="p-2 text-slate-400 hover:text-white hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer"
                          title="Restore Show"
                        >
                          <ArchiveRestore className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => onEdit(show)}
                          className="p-2 text-slate-400 hover:text-white hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer"
                          title="Edit Show"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => onDelete(show.show_id, show.event_name)}
                        className="p-2 text-slate-400 hover:text-white hover:bg-red-500 rounded-lg transition-colors cursor-pointer"
                        title="Delete Show"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ShowsTable;
