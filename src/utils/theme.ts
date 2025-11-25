// Centralized Design Tokens for "Project Onyx" (Dark Glass Theme)

export const THEME_COLORS = {
  primary: '#6366f1',   // Indigo 500
  secondary: '#8b5cf6', // Violet 500
  accent: '#06b6d4',    // Cyan 500
  success: '#10b981',   // Emerald 500
  warning: '#f59e0b',   // Amber 500
  danger: '#ef4444',    // Red 500
  pink: '#ec4899',      // Pink 500
  slate: '#64748b',     // Slate 500
  
  // Chart Palette (Neon/High Contrast)
  chartPalette: [
    '#6366f1', // Indigo
    '#06b6d4', // Cyan
    '#d946ef', // Fuchsia
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#f43f5e', // Rose
    '#8b5cf6'  // Violet
  ]
};

// Generates a consistent color from a string input (e.g., Event Name)
export const getColorForString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % THEME_COLORS.chartPalette.length;
  return THEME_COLORS.chartPalette[index];
};

export const CHART_THEME = {
  cartesianGrid: {
    strokeDasharray: '3 3',
    vertical: false,
    stroke: '#1e293b' // slate-800
  },
  xAxis: {
    axisLine: false,
    tickLine: false,
    tick: { fill: '#94a3b8', fontSize: 11 } // slate-400
  },
  yAxis: {
    axisLine: false,
    tickLine: false,
    tick: { fill: '#94a3b8', fontSize: 11 }
  },
  tooltip: {
    contentStyle: {
      backgroundColor: 'rgba(15, 23, 42, 0.9)', // slate-900/90
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)',
      color: '#f8fafc'
    },
    itemStyle: { color: '#e2e8f0' },
    cursor: { 
      stroke: 'rgba(255, 255, 255, 0.1)',
      strokeDasharray: '3 3'
    }
  }
};
