
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { EventSummary } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import ChartCard from '../../../components/Cards/ChartCard';
import { getColorForString } from '../../../utils/theme';

interface Props {
  data: EventSummary[];
}

const TopEventsChart: React.FC<Props> = React.memo(({ data }) => {
  const navigate = useNavigate();
  const top5 = data.slice(0, 5);

  const handleBarClick = (entry: any) => {
    if (entry && entry.event_name) {
        const encodedName = encodeURIComponent(entry.event_name);
        navigate(`/event/${encodedName}`);
    }
  };

  return (
    <ChartCard title="Top 5 Events by Revenue">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart 
          layout="vertical" 
          data={top5} 
          margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
        >
          <XAxis type="number" hide />
          <YAxis 
            dataKey="event_name" 
            type="category" 
            width={150} 
            tick={{ fill: '#475569', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
            axisLine={false}
            tickLine={false}
            onClick={(e) => {
                if (e && (e as any).value) {
                  navigate(`/event/${encodeURIComponent((e as any).value)}`);
                }
            }}
          />
          <Tooltip 
              cursor={{ fill: '#f1f5f9' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
              formatter={(value: number) => [formatCurrency(value), 'Revenue']}
          />
          <Bar 
            dataKey="total_gross_value" 
            radius={[0, 4, 4, 0]} 
            barSize={32}
            onClick={handleBarClick}
            className="cursor-pointer"
          >
            {top5.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={getColorForString(entry.event_name || '')} 
                className="hover:opacity-80 transition-opacity cursor-pointer"
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-center text-slate-400 mt-2">Click a bar to view event details</p>
    </ChartCard>
  );
});

export default TopEventsChart;
