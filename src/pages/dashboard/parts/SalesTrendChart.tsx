import React from 'react';
import {
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { SubtotalByDateEvent } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { formatDayDate, formatShortDate } from '../../../utils/dateUtils';
import ChartCard from '../../../components/Cards/ChartCard';
import { CHART_THEME, THEME_COLORS } from '../../../utils/theme';

interface Props {
  data: SubtotalByDateEvent[];
}

const SalesTrendChart: React.FC<Props> = React.memo(({ data }) => {
  const aggregated = React.useMemo(() => {
    const map = new Map<string, { revenue: number; tickets: number }>();

    data.forEach((d) => {
      if (d.transaction_date && d.total_gross_value) {
        const current = map.get(d.transaction_date) || {
          revenue: 0,
          tickets: 0,
        };
        map.set(d.transaction_date, {
          revenue: current.revenue + Number(d.total_gross_value),
          tickets: current.tickets + Number(d.total_tickets_sold || 0),
        });
      }
    });

    return Array.from(map.entries())
      .map(([date, val]) => ({
        date,
        value: val.revenue,
        atp: val.tickets > 0 ? Math.round(val.revenue / val.tickets) : 0,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [data]);

  return (
    <ChartCard title="Sales Revenue & ATP Trend">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={aggregated}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={THEME_COLORS.primary}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={THEME_COLORS.primary}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...CHART_THEME.cartesianGrid} />
          <XAxis
            dataKey="date"
            tickFormatter={(val) => formatShortDate(val)}
            {...CHART_THEME.xAxis}
            dy={10}
          />
          <YAxis
            yAxisId="left"
            tickFormatter={(val) => `£${val / 1000}k`}
            {...CHART_THEME.yAxis}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tickFormatter={(val) => `£${val}`}
            {...CHART_THEME.yAxis}
            tick={{ ...CHART_THEME.yAxis.tick, fill: THEME_COLORS.warning }}
          />
          <Tooltip
            {...CHART_THEME.tooltip}
            formatter={(value: number, name: string) => {
              if (name === 'atp')
                return [formatCurrency(value), 'Avg Ticket Price'];
              return [formatCurrency(value), 'Revenue'];
            }}
            labelFormatter={(label) => formatDayDate(label)}
          />
          <Legend verticalAlign="top" height={36} />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="value"
            name="Revenue"
            stroke={THEME_COLORS.primary}
            strokeWidth={3}
            fillOpacity={1}
            fill="url(#colorValue)"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="atp"
            name="ATP"
            stroke={THEME_COLORS.warning}
            strokeWidth={2}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});

export default SalesTrendChart;
