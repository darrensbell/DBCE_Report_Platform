import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { WeeklyPacingMetric } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';

interface Props {
  data: WeeklyPacingMetric[];
}

const WeeklyPacingChart: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard
      title="Weekly Pacing"
      subtitle="Cumulative Revenue: This Week vs Last Week"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
        >
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis dataKey="dayName" {...CHART_THEME.xAxis} />
          <YAxis
            tickFormatter={(val) => `£${val / 1000}k`}
            {...CHART_THEME.yAxis}
          />
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(value: number) => [
              formatCurrency(value),
              'Cumulative Revenue',
            ]}
          />
          <Legend wrapperStyle={{ color: '#94a3b8' }} />
          <Line
            type="monotone"
            dataKey="currentWeekCumulative"
            name="This Week"
            stroke={THEME_COLORS.primary}
            strokeWidth={3}
            dot={{ r: 4, fill: THEME_COLORS.primary }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="previousWeekCumulative"
            name="Last Week"
            stroke="#475569"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default WeeklyPacingChart;
