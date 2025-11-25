import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
} from 'recharts';
import { PriceBandMetric } from '../../../types';
import { formatCurrency, formatNumber } from '../../../utils/currency';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';

interface Props {
  data: PriceBandMetric[];
}

const PriceBandChart: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard
      title="Revenue by Price Band"
      subtitle="Top 10 performing ticket types"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <CartesianGrid
            {...CHART_THEME.cartesianGrid}
            horizontal={true}
            vertical={false}
          />
          <XAxis type="number" hide />
          <YAxis
            dataKey="name"
            type="category"
            width={120}
            {...CHART_THEME.yAxis}
            tick={{ ...CHART_THEME.yAxis.tick, fill: '#cbd5e1' }}
          />
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(value: number, name: string) => {
              if (name === 'revenue') return [formatCurrency(value), 'Revenue'];
              if (name === 'tickets') return [formatNumber(value), 'Tickets'];
              return [value, name];
            }}
          />
          <Bar dataKey="revenue" radius={[0, 4, 4, 0]} barSize={20}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={THEME_COLORS.secondary} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default PriceBandChart;
