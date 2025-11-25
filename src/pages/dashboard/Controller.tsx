import React, { useEffect, useState, useCallback } from 'react';
import DashboardView from './parts/DashboardView';
import {
  getEventSummaries,
  getRecentSales,
  getSalesTrends,
  getSalesByChannel,
  getPriceBandMetrics,
  getBookingLeadTime,
  getHourlySalesMetrics,
  getDailySalesStats,
} from '../../services/sales/getDashboardMetrics';
import {
  getBasketSizeMetrics,
  processYieldScatter,
  processWeeklyPacing,
  processSalesVelocity,
  processPareto,
} from '../../services/sales/getAdvancedMetrics';
import { generateSmartInsight } from '../../services/ai/insightService';
import { getAllShows } from '../../services/shows/getShows';
import {
  DashboardData,
  FetchState,
  DashboardTimeRange,
  SubtotalByDateEvent,
  EventSummary,
} from '../../types';
import { requestCache } from '../../services/requestCache';

const DashboardController: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [state, setState] = useState<FetchState>(FetchState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<DashboardTimeRange>('30d');
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // ENG-010: Track background refreshing for optimistic UI
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Returns ISO string (YYYY-MM-DD) for date comparison
  const getStartDate = (range: DashboardTimeRange): string | undefined => {
    if (range === 'all') return undefined;

    const now = new Date();
    const days = parseInt(range.replace('d', ''));
    now.setDate(now.getDate() - days);

    return now.toISOString().split('T')[0];
  };

  const getPreviousStartDate = (
    range: DashboardTimeRange
  ): string | undefined => {
    if (range === 'all') return undefined;

    const now = new Date();
    const days = parseInt(range.replace('d', ''));
    now.setDate(now.getDate() - days * 2);

    return now.toISOString().split('T')[0];
  };

  const calculateChange = (current: number, previous: number): number => {
    if (previous === 0) return 0;
    const change = ((current - previous) / previous) * 100;
    return Math.round(change);
  };

  // ENG-010: loadData now accepts a background flag
  const loadData = useCallback(
    async (isBackground: boolean = false) => {
      if (isBackground) {
        setIsRefreshing(true);
      } else {
        setState(FetchState.LOADING);
      }

      setError(null);
      if (!isBackground) setAiInsight(null);

      try {
        const startDate = getStartDate(timeRange);
        const prevStartDate = getPreviousStartDate(timeRange);

        const [
          allTimeSummary,
          recentSalesRaw,
          trends,
          shows,
          channels,
          priceBands,
          leadTimes,
          hourlySales,
          basketSizes,
          dailySalesStats,
        ] = await Promise.all([
          getEventSummaries(),
          getRecentSales(),
          getSalesTrends(prevStartDate),
          getAllShows(),
          getSalesByChannel(startDate),
          getPriceBandMetrics(startDate),
          getBookingLeadTime(startDate),
          getHourlySalesMetrics(startDate),
          getBasketSizeMetrics(startDate),
          getDailySalesStats(),
        ]);

        // --- Filter Archived Shows ---
        const archivedEventNames = shows
          .filter((s) => s.is_archived)
          .map((s) => s.event_name);

        const activeSummaries = allTimeSummary.filter(
          (s) => !archivedEventNames.includes(s.event_name || '')
        );
        const activeTrends = trends.filter(
          (t) => !archivedEventNames.includes(t.event_name || '')
        );
        // Note: Recent sales stream usually shows all activity, but if we want to hide archived there too:
        // const activeRecentSales = recentSalesRaw.filter(s => !archivedEventNames.includes(s.event_name || ''));

        // --- Calculate Unique Event Names for Selector ---
        const allEventNames = Array.from(
          new Set([
            ...activeSummaries.map((s) => s.event_name),
            ...shows.filter((s) => !s.is_archived).map((s) => s.event_name),
          ])
        )
          .filter((n): n is string => typeof n === 'string' && n.length > 0)
          .sort();

        // --- Date Filtering Logic ---
        const filterDateStr = startDate || '1970-01-01';

        const currentPeriodData: SubtotalByDateEvent[] = [];
        let currentRev = 0;
        let prevRev = 0;
        let currentTix = 0;
        let prevTix = 0;

        activeTrends.forEach((t) => {
          if (!t.transaction_date) return;
          if (t.transaction_date >= filterDateStr) {
            currentPeriodData.push(t);
            currentRev += Number(t.total_gross_value || 0);
            currentTix += Number(t.total_tickets_sold || 0);
          } else {
            prevRev += Number(t.total_gross_value || 0);
            prevTix += Number(t.total_tickets_sold || 0);
          }
        });

        // --- Dynamic Summary Calculation (Top Events Chart) ---
        let dashboardSummary = activeSummaries;
        if (timeRange !== 'all') {
          const summaryMap = new Map<string, EventSummary>();
          currentPeriodData.forEach((t) => {
            if (!t.event_name) return;
            const existing = summaryMap.get(t.event_name) || {
              event_name: t.event_name,
              total_tickets_sold: 0,
              total_comp_tickets: 0,
              total_gross_value: 0,
              average_ticket_price: 0,
            };
            existing.total_tickets_sold =
              (existing.total_tickets_sold || 0) +
              (Number(t.total_tickets_sold) || 0);
            existing.total_gross_value =
              (existing.total_gross_value || 0) +
              (Number(t.total_gross_value) || 0);
            summaryMap.set(t.event_name, existing);
          });

          dashboardSummary = Array.from(summaryMap.values())
            .map((s) => ({
              ...s,
              average_ticket_price:
                (s.total_tickets_sold || 0) > 0
                  ? (s.total_gross_value || 0) / (s.total_tickets_sold || 0)
                  : 0,
            }))
            .sort(
              (a, b) => (b.total_gross_value || 0) - (a.total_gross_value || 0)
            );
        }

        // --- Advanced Metrics Processing (Derived) ---
        const yieldScatter = processYieldScatter(dashboardSummary, shows);
        const weeklyPacing = processWeeklyPacing(activeTrends);
        const salesVelocity = processSalesVelocity(dailySalesStats);
        const pareto = processPareto(dashboardSummary);

        // --- Filter Recent Transactions ---
        // We keep activeRecentSales logic or just date filter.
        // User requested "hidden", so let's hide archived from recent table too if they are old.
        const filteredRecentSales = recentSalesRaw
          .filter((s) => !archivedEventNames.includes(s.event_name || ''))
          .filter(
            (s) =>
              timeRange === 'all' ||
              (s.transaction_date && s.transaction_date >= filterDateStr)
          );

        // --- Global Occupancy Calculation ---
        const totalSystemSold = activeSummaries.reduce(
          (acc, curr) => acc + (Number(curr.total_tickets_sold) || 0),
          0
        );
        const activeShowsList = shows.filter((s) => !s.is_archived);
        const totalSystemCapacity = activeShowsList.reduce(
          (acc, curr) => acc + (Number(curr.ticket_qty_available) || 0),
          0
        );
        const globalOccupancy =
          totalSystemCapacity > 0
            ? Math.round((totalSystemSold / totalSystemCapacity) * 100)
            : 0;

        setData({
          summary: dashboardSummary,
          allEventNames,
          recentSales: filteredRecentSales,
          trends: currentPeriodData,
          shows: activeShowsList,
          channels,
          priceBands,
          leadTimes,
          hourlySales,
          basketSizes,
          yieldScatter,
          weeklyPacing,
          salesVelocity,
          pareto,
          metrics: {
            revenueChange: calculateChange(currentRev, prevRev),
            ticketsChange: calculateChange(currentTix, prevTix),
            globalOccupancy: globalOccupancy,
            occupancySold: totalSystemSold,
            occupancyCapacity: totalSystemCapacity,
          },
        });

        setState(FetchState.SUCCESS);

        // --- Trigger AI Insight ---
        if (!isBackground) {
          setLoadingAi(true);
          generateSmartInsight(currentRev, salesVelocity, dashboardSummary)
            .then(setAiInsight)
            .finally(() => setLoadingAi(false));
        }
      } catch (err: any) {
        console.error('Dashboard load error:', err);
        if (!isBackground) {
          setError(err.message || 'Failed to load dashboard data');
          setState(FetchState.ERROR);
        }
      } finally {
        if (isBackground) setIsRefreshing(false);
      }
    },
    [timeRange]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ENG-010: Expose a handleRefresh function that forces a background update AND clears cache
  const handleRefresh = useCallback(() => {
    requestCache.clear();
    loadData(true);
  }, [loadData]);

  return (
    <DashboardView
      data={data}
      state={state}
      error={error}
      timeRange={timeRange}
      onTimeRangeChange={setTimeRange}
      onRetry={() => loadData(false)}
      onRefresh={handleRefresh}
      aiInsight={aiInsight}
      loadingAi={loadingAi}
      isRefreshing={isRefreshing}
    />
  );
};

export default DashboardController;
