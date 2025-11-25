import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Last7DaysSales } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { formatDate } from '../../../utils/dateUtils';
import GlassCard from '../../../components/UI/GlassCard';
import { useVirtual } from '../../../hooks/useVirtual';

interface Props {
  data: Last7DaysSales[];
}

const RecentTransactionsTable: React.FC<Props> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState(400);

  useEffect(() => {
    if (containerRef.current) {
      setContainerHeight(containerRef.current.clientHeight);
    }
  }, []);

  const ROW_HEIGHT = 56;

  const { totalHeight, visibleItems, onScroll } = useVirtual({
    itemsCount: data.length,
    itemHeight: ROW_HEIGHT,
    containerHeight,
    overscan: 5,
  });

  return (
    <GlassCard className="h-[500px] flex flex-col">
      <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/5 flex-none">
        <h3 className="font-bold text-slate-100">Recent Transactions</h3>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
          {data.length} Records
        </span>
      </div>

      {/* Header (Fixed) */}
      <div className="bg-slate-900/50 text-slate-400 font-bold uppercase tracking-wider text-xs flex-none grid grid-cols-12 px-6 py-3 border-b border-white/5">
        <div className="col-span-5">Event</div>
        <div className="col-span-3">Date</div>
        <div className="col-span-2 text-right">Tickets</div>
        <div className="col-span-2 text-right">Value</div>
      </div>

      {/* Virtualized Body */}
      <div
        ref={containerRef}
        className="overflow-y-auto flex-1 relative"
        onScroll={onScroll}
      >
        <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
          {visibleItems.map(({ index, offsetTop }) => {
            const item = data[index];
            if (!item) return null;

            return (
              <div
                key={`${item.id}-${index}`}
                className="absolute left-0 right-0 grid grid-cols-12 px-6 items-center hover:bg-white/5 transition-colors border-b border-white/5"
                style={{ top: offsetTop, height: ROW_HEIGHT }}
              >
                <div className="col-span-5 truncate pr-4 font-medium text-slate-200">
                  {item.event_name ? (
                    <Link
                      to={`/event/${encodeURIComponent(item.event_name)}`}
                      className="text-indigo-400 hover:text-indigo-300 hover:underline"
                    >
                      {item.event_name}
                    </Link>
                  ) : (
                    'Unknown'
                  )}
                </div>
                <div className="col-span-3 text-slate-500 font-mono text-xs">
                  {formatDate(item.transaction_date)}
                </div>
                <div className="col-span-2 text-right text-slate-400">
                  {item.sold_tickets}
                </div>
                <div className="col-span-2 text-right font-bold text-emerald-400">
                  {formatCurrency(item.sold_gross_value)}
                </div>
              </div>
            );
          })}

          {data.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-500 italic">
              No recent sales found
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default RecentTransactionsTable;
