
import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ErrorBoundary from './src/components/Layout/ErrorBoundary';
import { Loader2 } from 'lucide-react';

// [04] Route-Level Code Splitting
const HomeRoute = lazy(() => import('./src/pages/home/index'));
const DashboardRoute = lazy(() => import('./src/pages/dashboard/index'));
const EventRoute = lazy(() => import('./src/pages/event/index'));
const AiSuiteRoute = lazy(() => import('./src/pages/ai-suite/index'));
const ShowsRoute = lazy(() => import('./src/pages/shows/index'));

const LoadingFallback = () => (
  <div class="h-screen w-screen flex items-center justify-center bg-slate-950 text-indigo-500">
    <Loader2 class="w-10 h-10 animate-spin" />
  </div>
);

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <div class="h-screen w-screen overflow-hidden flex flex-col bg-slate-950 text-slate-100">
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/dashboard" element={<DashboardRoute />} />
              <Route path="/event/:eventName" element={<EventRoute />} />
              <Route path="/ai-suite" element={<AiSuiteRoute />} />
              <Route path="/shows" element={<ShowsRoute />} />
            </Routes>
          </Suspense>
        </div>
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;
