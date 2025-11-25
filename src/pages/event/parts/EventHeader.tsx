import React from 'react';
import { ArrowLeft, MapPin, Printer, FileText, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../../../components/Layout/Header';

interface Props {
  eventName: string;
  venueName: string;
  loadingPdf: boolean;
  onPrint: () => void;
  onGeneratePdf: () => void;
}

const EventHeader: React.FC<Props> = ({
  eventName,
  venueName,
  loadingPdf,
  onPrint,
  onGeneratePdf,
}) => {
  const CenterContent = (
    <div className="flex items-center gap-4 w-full no-print">
      <Link
        to="/dashboard"
        className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors border border-white/5"
        title="Back to Dashboard"
      >
        <ArrowLeft className="w-4 h-4" />
      </Link>
      <div className="h-8 w-px bg-white/10"></div>
      <div>
        <h2 className="text-sm font-bold text-white leading-tight">
          {eventName}
        </h2>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="w-3 h-3" />
          <span>{venueName}</span>
        </div>
      </div>
    </div>
  );

  const RightActions = (
    <div className="flex items-center gap-2">
      <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
        </span>
        Active Run
      </span>

      <button
        type="button"
        onClick={onGeneratePdf}
        disabled={loadingPdf}
        className="no-print flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-400 bg-slate-900 border border-white/10 rounded-lg hover:bg-slate-800 hover:text-white transition-colors shadow-sm cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-wait"
        title="Export PDF"
      >
        {loadingPdf ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <FileText className="w-4 h-4" />
        )}
        <span className="hidden md:inline">PDF</span>
      </button>

      <button
        type="button"
        onClick={onPrint}
        className="no-print flex items-center justify-center w-9 h-9 text-slate-400 bg-slate-900 border border-white/10 rounded-lg hover:bg-slate-800 hover:text-white transition-colors shadow-sm cursor-pointer active:scale-95"
        title="Print Page"
      >
        <Printer className="w-4 h-4" />
      </button>
    </div>
  );

  return <Header centerContent={CenterContent} rightActions={RightActions} />;
};

export default EventHeader;
