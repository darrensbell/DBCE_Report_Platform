import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { SubtotalByDateEvent } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';

interface Props {
  data: SubtotalByDateEvent[];
}

const EventSalesChart: React.FC<Props> = ({ data }) => {
  return (
    <ChartCard title="Sales Timeline" subtitle="Daily Gross Revenue">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorEventValue" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.secondary}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.secondary}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            dataKey="transaction_date"
            tickFormatter={(val) =>
              new Date(val).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
              })
            }
            {...CHART_THEME.xAxis}
          />
          <YAxis
            tickFormatter={(val) => `£${val / 1000}k`}
            {...CHART_THEME.yAxis}
          />
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(value: number) => [formatCurrency(value), 'Gross']}
            labelFormatter={(label) =>
              new Date(label).toLocaleDateString('en-GB', {
                weekday: 'short',
                day: 'numeric',
                month: 'long',
              })
            }
          />
          <Area
            type="monotone"
            dataKey="total_gross_value"
            stroke={THEME_COLORS.secondary}
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorEventValue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};

export default EventSalesChart;
