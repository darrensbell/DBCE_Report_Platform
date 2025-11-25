import React from 'react';
import { Sparkles } from 'lucide-react';
import GlassCard from '../../../components/UI/GlassCard';

interface Props {
  insight: string | null;
  loading: boolean;
}

const SmartInsight: React.FC<Props> = ({ insight, loading }) => {
  return (
    <div className="relative group mb-6 break-inside-avoid">
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
      <GlassCard className="relative overflow-hidden !border-indigo-500/30">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-indigo-500 to-purple-500"></div>
        <div className="p-4 flex items-start gap-4">
          <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30 flex-shrink-0 mt-0.5">
            <Sparkles className="w-5 h-5 text-indigo-300" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              AI Smart Insight
              {loading && (
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              )}
            </h3>
            <div className="text-slate-300 text-sm leading-relaxed font-medium opacity-90">
              {loading ? (
                <span className="animate-pulse text-slate-500">
                  Analyzing latest performance data...
                </span>
              ) : (
                insight || 'No strategic insights available for this period.'
              )}
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

export default SmartInsight;
