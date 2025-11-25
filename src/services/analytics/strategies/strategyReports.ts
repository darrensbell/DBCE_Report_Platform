import { ReportPayload, AnalyticsData } from '../types';

export const getStrategyReport = (
  code: string,
  { summaries, dowStats, leadTimeStats, capacityStats }: AnalyticsData
): ReportPayload => {
  switch (code) {
    case 'STR-LEAD': {
      // Replaced raw sales loop with view_lead_time_stats
      const buckets: Record<string, number> = {
        'Early (>30d)': 0,
        Standard: 0,
        'Last Minute (<3d)': 0,
      };

      // Note: This view currently returns ticket counts, not revenue sums for some implementations.
      // Assuming leadTimeStats view was updated to include total_revenue or we use ticket volume as proxy.
      // Based on previous files, view_lead_time_stats has `ticket_count`.
      // We will report on VOLUME here unless we update the view to include revenue.
      // For Strategy, Volume is often as important as Value for segmentation.

      leadTimeStats.forEach((row) => {
        const days = Number(row.days_in_advance);
        // Using ticket count as proxy for segmentation volume
        const val = Number(row.ticket_count || 0);

        if (days > 30) buckets['Early (>30d)'] += val;
        else if (days < 3) buckets['Last Minute (<3d)'] += val;
        else buckets['Standard'] += val;
      });

      const chartData = Object.entries(buckets).map(([name, value]) => ({
        name,
        value,
      }));

      return {
        code,
        metricMain: 'Strategic',
        metricLabel: 'Volume Segmentation',
        summary:
          'Ticket volume concentration by customer planning horizon (Source: Lead Time View).',
        chartType: 'PIE',
        chartData,
      };
    }

    case 'STR-DOW': {
      // Uses Optimized View: view_day_of_week_stats
      const chartData = dowStats.map((d) => ({
        name: d.day_name.trim().substring(0, 3), // "Monday" -> "Mon"
        value: Number(d.total_revenue),
      }));

      let bestDay = '';
      let maxVal = 0;
      chartData.forEach((c) => {
        if (c.value > maxVal) {
          maxVal = c.value;
          bestDay = c.name;
        }
      });

      return {
        code,
        metricMain: bestDay,
        metricLabel: 'Highest Grossing Day',
        summary:
          'Cumulative revenue weighting by day of the week (Source: Server View).',
        chartType: 'BAR',
        chartData,
      };
    }

    case 'STR-OPP': {
      // Replaced manual capacity calc with view_event_capacity_stats
      let totalOpp = 0;
      const eventOppData: any[] = [];

      summaries.forEach((s: any) => {
        const sold = Number(s.total_tickets_sold || 0);
        const rev = Number(s.total_gross_value || 0);

        // Lookup capacity from view
        const capStat = capacityStats.find(
          (c) => c.event_name === s.event_name
        );
        const capacity = Number(capStat?.total_event_capacity || 0);

        // ATP
        const atp = sold > 0 ? rev / sold : 0;

        // Calculate Unsold
        // If sold > capacity (oversell/standing), unsold is 0
        const unsold = Math.max(0, capacity - sold);

        // Opportunity: Value of unsold seats at current ATP
        const oppVal = unsold * atp;

        totalOpp += oppVal;
        if (oppVal > 0) {
          eventOppData.push({
            name: s.event_name,
            value: Math.round(oppVal),
          });
        }
      });

      const chartData = eventOppData
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);

      return {
        code,
        metricMain: `£${Math.round(totalOpp).toLocaleString()}`,
        metricLabel: 'Est. Unrealized Revenue',
        summary:
          'Estimated revenue opportunity cost based on unsold capacity (Source: Capacity View).',
        chartType: 'BAR',
        chartData,
      };
    }

    default:
      throw new Error(`Strategy report code ${code} not implemented.`);
  }
};
