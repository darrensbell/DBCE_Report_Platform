import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import EventView from './parts/EventView';
import {
  getEventSummary,
  getEventSalesHistory,
  getEventRecentTransactions,
  getEventPerformanceStats,
  getEventChannels,
  getEventPriceBands,
} from '../../services/sales/getEventMetrics';
import { getShowsByEvent } from '../../services/shows/getShows';
import { EventDetailData, FetchState, CumulativeMetric } from '../../types';

const EventController: React.FC = () => {
  const { eventName } = useParams<{ eventName: string }>();
  const [data, setData] = useState<EventDetailData | null>(null);
  const [state, setState] = useState<FetchState>(FetchState.IDLE);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!eventName) {
      setError('No event specified');
      setState(FetchState.ERROR);
      return;
    }

    const decodedName = decodeURIComponent(eventName);
    setState(FetchState.LOADING);
    setError(null);

    try {
      const shows = await getShowsByEvent(decodedName);

      const [
        summary,
        salesHistory,
        recentTransactions,
        stats,
        channels,
        priceBands,
      ] = await Promise.all([
        getEventSummary(decodedName),
        getEventSalesHistory(decodedName),
        getEventRecentTransactions(decodedName),
        getEventPerformanceStats(decodedName, shows),
        getEventChannels(decodedName),
        getEventPriceBands(decodedName),
      ]);

      if (!summary) {
        throw new Error(`Event '${decodedName}' not found.`);
      }

      // Calculate Cumulative Pacing
      // Assuming salesHistory is ordered by date (ascending)
      let runningTotal = 0;
      const cumulative: CumulativeMetric[] = salesHistory
        .map((item) => {
          const dailyRev = Number(item.total_gross_value || 0);
          runningTotal += dailyRev;
          return {
            date: item.transaction_date || '',
            dailyRevenue: dailyRev,
            cumulativeRevenue: runningTotal,
          };
        })
        .filter((c) => c.date !== '');

      setData({
        summary,
        salesHistory,
        recentTransactions,
        shows,
        stats,
        cumulative,
        channels,
        priceBands,
      });
      setState(FetchState.SUCCESS);
    } catch (err: any) {
      console.error('Event load error:', err);
      setError(err.message || 'Failed to load event data');
      setState(FetchState.ERROR);
    }
  }, [eventName]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <EventView
      eventName={eventName ? decodeURIComponent(eventName) : 'Unknown Event'}
      data={data}
      state={state}
      error={error}
      onRetry={loadData}
    />
  );
};

export default EventController;
