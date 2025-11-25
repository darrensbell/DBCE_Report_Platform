import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import GlassCard from '../UI/GlassCard';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  height?: number;
  footer?: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  children,
  height = 300,
  footer,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <GlassCard
      className={`transition-all duration-300 ${isMinimized ? 'h-auto' : 'h-full'}`}
    >
      <div className="px-6 py-4 border-b border-white/5 flex justify-between items-start bg-white/5">
        <div>
          <h3 className="font-bold text-slate-100 text-lg">{title}</h3>
          {subtitle && !isMinimized && (
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
          )}
        </div>
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          className="p-1.5 text-slate-500 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-2"
          title={isMinimized ? 'Expand' : 'Minimize'}
        >
          {isMinimized ? (
            <Plus className="w-4 h-4" />
          ) : (
            <Minus className="w-4 h-4" />
          )}
        </button>
      </div>

      <div
        className={`transition-all duration-500 ease-in-out overflow-hidden`}
        style={{
          maxHeight: isMinimized ? '0px' : '600px',
          opacity: isMinimized ? 0 : 1,
        }}
      >
        <div className="p-6">
          <div style={{ height: `${height}px`, width: '100%', minWidth: 0 }}>
            {children}
          </div>
          {footer && (
            <div className="mt-4 pt-4 border-t border-white/5">{footer}</div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default ChartCard;
