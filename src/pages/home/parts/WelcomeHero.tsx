import React from 'react';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  yesterdayRevenue: number;
  yesterdayTickets: number;
  eventCount: number;
}

const WelcomeHero: React.FC<Props> = ({
  yesterdayRevenue,
  yesterdayTickets,
  eventCount,
}) => {
  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good Morning';
    if (hrs < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/40 to-slate-900 border border-white/10 shadow-2xl mb-8 group">
      {/* Dynamic Background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none -mt-32 -mr-32 animate-pulse"></div>

      <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-xs font-bold uppercase tracking-widest mb-4">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            Live Executive Console
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">
            {getGreeting()}, Darren.
          </h1>
          <p className="text-lg text-slate-400 max-w-xl">
            You have{' '}
            <span className="text-white font-bold">
              {eventCount} active productions
            </span>{' '}
            today. System performance is optimal.
          </p>
        </div>

        <div className="flex flex-col gap-4 min-w-[240px]">
          <Link
            to="/dashboard"
            className="group/btn flex items-center justify-between px-6 py-4 bg-white text-slate-950 rounded-xl font-bold shadow-xl hover:bg-indigo-50 transition-all transform hover:-translate-y-1"
          >
            <span>Enter Dashboard</span>
            <ArrowRight className="w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
          </Link>
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-slate-950/50 rounded-lg p-2 border border-white/5">
              <div className="text-xs text-slate-500 font-bold uppercase">
                Yesterday's Rev
              </div>
              <div className="text-emerald-400 font-mono font-bold">
                {formatCurrency(yesterdayRevenue)}
              </div>
            </div>
            <div className="bg-slate-950/50 rounded-lg p-2 border border-white/5">
              <div className="text-xs text-slate-500 font-bold uppercase">
                Yesterday's Tix
              </div>
              <div className="text-indigo-400 font-mono font-bold">
                {formatNumber(yesterdayTickets)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ticker */}
      <div className="bg-slate-950/80 border-t border-white/5 py-2 overflow-hidden flex">
        <div className="animate-marquee whitespace-nowrap flex gap-12 text-xs font-medium text-slate-400">
          <span className="flex items-center gap-2">
            <span className="text-emerald-500">●</span> LIVE: Ticket sales
            tracking active
          </span>
          <span className="flex items-center gap-2">
            <span className="text-indigo-500">●</span> {yesterdayTickets}{' '}
            tickets sold yesterday
          </span>
          <span className="flex items-center gap-2">
            <span className="text-amber-500">●</span> New AI Insights available
            in Suite
          </span>
          <span className="flex items-center gap-2">
            <span className="text-emerald-500">●</span> LIVE: Ticket sales
            tracking active
          </span>
          <span className="flex items-center gap-2">
            <span className="text-indigo-500">●</span> {yesterdayTickets}{' '}
            tickets sold yesterday
          </span>
        </div>
      </div>
    </div>
  );
};

export default WelcomeHero;
