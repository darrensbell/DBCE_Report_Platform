import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import GlassCard from '../UI/GlassCard';

interface MetricCardProps {
  title: string;
  value: string;
  subValue?: string | React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon: LucideIcon;
  colorClass: string; // "bg-indigo-600 text-indigo-600" (Old format) -> We'll parse or ignore
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subValue,
  trend,
  trendValue,
  icon: Icon,
  colorClass, // Kept for API compatibility, but we might override visuals
}) => {
  const getTrendColor = () => {
    if (trend === 'up')
      return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (trend === 'down')
      return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  };

  const getTrendIcon = () => {
    if (trend === 'up') return TrendingUp;
    if (trend === 'down') return TrendingDown;
    return Minus;
  };

  const TrendIcon = getTrendIcon();

  // Extract color name heuristic (e.g., from "bg-indigo-600" get "indigo")
  // This is a quick mapping to convert the old solid colors to glass glows
  const getGlowColor = () => {
    if (colorClass.includes('indigo'))
      return 'from-indigo-500/20 to-indigo-500/5 text-indigo-400';
    if (colorClass.includes('emerald'))
      return 'from-emerald-500/20 to-emerald-500/5 text-emerald-400';
    if (colorClass.includes('blue'))
      return 'from-blue-500/20 to-blue-500/5 text-blue-400';
    if (colorClass.includes('amber'))
      return 'from-amber-500/20 to-amber-500/5 text-amber-400';
    return 'from-slate-500/20 to-slate-500/5 text-slate-400';
  };

  const glowStyle = getGlowColor();

  return (
    <GlassCard hoverEffect className="flex flex-col justify-between h-full p-6">
      {/* Background Gradient Glow */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${glowStyle.split(' ')[0]} blur-3xl rounded-full opacity-50 -mr-10 -mt-10 pointer-events-none`}
      ></div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <p className="text-sm font-medium text-slate-400 mb-1 tracking-wide">
              {title}
            </p>
            <h3 className="text-3xl font-black text-white tracking-tight">
              {value}
            </h3>
          </div>
          <div
            className={`p-3 rounded-xl border border-white/5 bg-white/5 ${glowStyle.split(' ').pop()}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-end justify-between mt-auto">
        <div className="text-sm text-slate-500 w-full font-medium">
          {subValue && <div>{subValue}</div>}
        </div>

        {trend && trendValue && (
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getTrendColor()}`}
          >
            <TrendIcon className="w-3 h-3" />
            <span>{trendValue}</span>
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default MetricCard;
