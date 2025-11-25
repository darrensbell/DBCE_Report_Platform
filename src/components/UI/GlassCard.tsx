import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hoverEffect = false,
}) => {
  return (
    <div
      className={`
      relative overflow-hidden
      bg-slate-900/60 backdrop-blur-xl
      border border-white/10
      shadow-xl shadow-black/20
      rounded-2xl
      glass-card
      ${hoverEffect ? 'transition-all duration-300 hover:bg-slate-800/60 hover:border-white/20 hover:shadow-2xl hover:-translate-y-1' : ''}
      ${className}
    `}
    >
      {children}
    </div>
  );
};

export default GlassCard;
