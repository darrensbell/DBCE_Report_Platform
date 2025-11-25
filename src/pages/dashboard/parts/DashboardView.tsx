import React, { useState, useEffect } from 'react';
import { AlertCircle, XCircle, RefreshCw } from 'lucide-react';
import Header from '../../../components/Layout/Header';
import Footer from '../../../components/Layout/Footer';
import RecentTransactionsTable from './RecentTransactionsTable';
import WidgetErrorBoundary from '../../../components/Layout/WidgetErrorBoundary';

// Modules
import { DashboardLoading, DashboardError } from './DashboardStates';
import {
  DashboardCenterControls,
  DashboardRightActions,
} from './DashboardHeaderControls';
import OverviewSection from './OverviewSection';
import TrendSection from './TrendSection';
import EventsSection from './EventsSection';
import AudienceSection from './AudienceSection';
import OperationsSection from './OperationsSection';

import { usePrint } from '../../../hooks/usePrint';
import { DashboardData, FetchState, DashboardTimeRange } from '../../../types';

interface Props {
  data: DashboardData | null;
  state: FetchState;
  error: string | null;
  timeRange: DashboardTimeRange;
  onTimeRangeChange: (range: DashboardTimeRange) => void;
  onRetry: () => void;
  onRefresh: () => void;
  aiInsight: string | null;
  loadingAi: boolean;
  isRefreshing: boolean;
}

const DashboardView: React.FC<Props> = ({
  data,
  state,
  error,
  timeRange,
  onTimeRangeChange,
  onRetry,
  onRefresh,
  aiInsight,
  loadingAi,
  isRefreshing,
}) => {
  const [errorLogs, setErrorLogs] = useState<{ id: string; msg: string }[]>([]);
  const { handlePrint, printError } = usePrint('Sales_Dashboard_Report');

  const removeError = (id: string) =>
    setErrorLogs((prev) => prev.filter((e) => e.id !== id));

  useEffect(() => {
    if (printError) {
      setErrorLogs((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2, 9),
          msg: `Print failed: ${printError}`,
        },
      ]);
    }
  }, [printError]);

  if (state === FetchState.LOADING && !data) return <DashboardLoading />;
  if (state === FetchState.ERROR)
    return <DashboardError error={error} onRetry={onRetry} />;
  if (!data) return null;

  const totalRevenue = data.trends.reduce(
    (acc, curr) => acc + (Number(curr.total_gross_value) || 0),
    0
  );
  const totalTickets = data.trends.reduce(
    (acc, curr) => acc + (Number(curr.total_tickets_sold) || 0),
    0
  );

  return (
    <div className="h-full flex flex-col bg-slate-950 overflow-hidden font-sans relative">
      <Header
        centerContent={
          <DashboardCenterControls
            allEventNames={data.allEventNames}
            timeRange={timeRange}
            onTimeRangeChange={onTimeRangeChange}
          />
        }
        rightActions={<DashboardRightActions onPrint={handlePrint} />}
        onDataUpdate={onRefresh}
      />

      {isRefreshing && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-40 bg-indigo-500 text-white px-4 py-1 rounded-b-lg shadow-lg text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-2">
          <RefreshCw className="w-3 h-3 animate-spin" />
          <span>Syncing latest data...</span>
        </div>
      )}

      <main className="flex-1 overflow-y-auto scroll-smooth">
        <div className="max-w-[1600px] w-full mx-auto px-6 py-8">
          <div className="hidden print:block mb-4">
            <h1 className="text-3xl font-bold text-black">
              Sales Performance Report
            </h1>
            <p className="text-sm text-gray-600">
              Generated on {new Date().toLocaleDateString()} • TheatreTRACK®
            </p>
          </div>

          {errorLogs.length > 0 && (
            <div className="mb-6 space-y-2 no-print">
              {errorLogs.map((err) => (
                <div
                  key={err.id}
                  className="bg-red-500/10 border border-red-500/20 p-4 rounded-lg flex justify-between items-center animate-in fade-in slide-in-from-top-2"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    <span className="text-sm text-red-400 font-medium">
                      {err.msg}
                    </span>
                  </div>
                  <button
                    onClick={() => removeError(err.id)}
                    className="text-red-400 hover:text-red-300 transition-colors"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <WidgetErrorBoundary widgetName="Overview Section">
            <OverviewSection
              metrics={data.metrics}
              totalRevenue={totalRevenue}
              totalTickets={totalTickets}
              aiInsight={aiInsight}
              loadingAi={loadingAi}
            />
          </WidgetErrorBoundary>

          <WidgetErrorBoundary widgetName="Trend Analysis">
            <TrendSection
              trends={data.trends}
              salesVelocity={data.salesVelocity}
            />
          </WidgetErrorBoundary>

          <WidgetErrorBoundary widgetName="Event Breakdowns">
            <EventsSection
              summary={data.summary}
              weeklyPacing={data.weeklyPacing}
              yieldScatter={data.yieldScatter}
              pareto={data.pareto}
            />
          </WidgetErrorBoundary>

          <WidgetErrorBoundary widgetName="Audience Insights">
            <AudienceSection
              channels={data.channels}
              priceBands={data.priceBands}
              basketSizes={data.basketSizes}
            />
          </WidgetErrorBoundary>

          <WidgetErrorBoundary widgetName="Operations Metrics">
            <OperationsSection
              trends={data.trends}
              leadTimes={data.leadTimes}
              hourlySales={data.hourlySales}
            />
          </WidgetErrorBoundary>

          <div className="grid grid-cols-1 gap-6">
            <WidgetErrorBoundary widgetName="Recent Transactions">
              <RecentTransactionsTable data={data.recentSales} />
            </WidgetErrorBoundary>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default DashboardView;
