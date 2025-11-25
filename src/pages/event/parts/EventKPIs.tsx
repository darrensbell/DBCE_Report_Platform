import React from 'react';
import {
  Ticket,
  PoundSterling,
  Tag,
  CalendarDays,
  BarChart3,
} from 'lucide-react';
import MetricCard from '../../../components/Cards/MetricCard';
import GlassCard from '../../../components/UI/GlassCard';
import { EventDetailData } from '../../../types';
import { formatCurrency, formatNumber } from '../../../utils/currency';

interface Props {
  data: EventDetailData;
}

const EventKPIs: React.FC<Props> = ({ data }) => {
  return (
    <>
      {/* Primary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 break-inside-avoid">
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(data.summary.total_gross_value)}
          icon={PoundSterling}
          colorClass="bg-indigo-600"
        />
        <MetricCard
          title="Paid Tickets"
          value={formatNumber(data.summary.total_tickets_sold)}
          icon={Ticket}
          colorClass="bg-emerald-500"
        />
        <MetricCard
          title="Avg Ticket Price"
          value={formatCurrency(data.summary.average_ticket_price)}
          icon={Tag}
          colorClass="bg-amber-500"
        />
      </div>

      {/* Show Stats */}
      {data.stats.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 break-inside-avoid">
          {data.stats.map((stat, index) => {
            const showDef = data.shows.find(
              (s) => s.show_time === stat.show_time
            );
            return (
              <GlassCard
                key={`${stat.show_time}-${index}`}
                className="p-6 flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      {stat.show_time} Performance
                    </h3>
                    <p className="text-sm text-slate-500">
                      {showDef?.venue_name || 'Venue not defined'}
                    </p>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="text-2xl font-black text-indigo-400">
                      {stat.occupancy_percent}%
                    </div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Occupancy
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20">
                        <CalendarDays className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase">
                          Performances
                        </p>
                        <p className="text-sm font-bold text-slate-200">
                          {stat.performance_count}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/20">
                        <BarChart3 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase">
                          Avg Sales / Show
                        </p>
                        <p className="text-sm font-bold text-slate-200">
                          {formatNumber(stat.average_sold_per_show)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-2">
                      <span className="font-medium text-slate-300">
                        {formatNumber(stat.total_sold)} Sold
                      </span>
                      <span className="text-slate-500">
                        Capacity: {formatNumber(stat.total_capacity_over_run)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-white/5">
                      <div
                        className={`h-full rounded-full transition-all duration-700 shadow-[0_0_10px_currentColor] ${
                          stat.occupancy_percent > 90
                            ? 'bg-emerald-500 text-emerald-500'
                            : stat.occupancy_percent > 70
                              ? 'bg-indigo-500 text-indigo-500'
                              : 'bg-amber-500 text-amber-500'
                        }`}
                        style={{
                          width: `${Math.min(stat.occupancy_percent, 100)}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </>
  );
};

export default EventKPIs;
