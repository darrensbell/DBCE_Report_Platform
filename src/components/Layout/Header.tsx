import React, { useState } from 'react';
import {
  LayoutDashboard,
  Bell,
  User,
  UploadCloud,
  Sparkles,
  Settings,
} from 'lucide-react';
import IngestionModal from '../Modals/IngestionModal';
import { Link, useLocation } from 'react-router-dom';
import SystemStatusPill from './SystemStatusPill';

interface HeaderProps {
  centerContent?: React.ReactNode;
  rightActions?: React.ReactNode;
  onDataUpdate?: () => void; // ENG-010
}

const Header: React.FC<HeaderProps> = ({
  centerContent,
  rightActions,
  onDataUpdate,
}) => {
  const [isIngestOpen, setIsIngestOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <>
      <header className="h-20 bg-slate-950/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-6 flex-none z-50 sticky top-0 print:hidden">
        {/* Brand / Left */}
        <div className="flex items-center gap-8 min-w-fit">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-indigo-500 blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
              <div className="relative bg-slate-900 p-2.5 rounded-xl border border-white/10 group-hover:border-indigo-500/50 transition-colors">
                <LayoutDashboard className="w-5 h-5 text-indigo-400" />
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-baseline leading-none tracking-tighter">
                <span className="text-xl font-black text-white">Theatre</span>
                <span className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-600 ml-0.5">
                  TRACK
                </span>
                <sup className="text-[10px] font-bold text-slate-500 ml-0.5 top-[-0.5em]">
                  ®
                </sup>
              </div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                Analytics Suite
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-4 bg-slate-900/50 p-1 rounded-xl border border-white/5">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                location.pathname === '/'
                  ? 'text-white bg-slate-800 shadow-sm border border-white/5'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              Home
            </Link>
            <Link
              to="/dashboard"
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                isActive('/dashboard') || isActive('/event')
                  ? 'text-white bg-slate-800 shadow-sm border border-white/5'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/shows"
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                isActive('/shows')
                  ? 'text-white bg-slate-800 shadow-sm border border-white/5'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <Settings className="w-3 h-3" />
              Shows
            </Link>
            <Link
              to="/ai-suite"
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                isActive('/ai-suite')
                  ? 'text-white bg-indigo-500/20 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                  : 'text-slate-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-3 h-3 text-indigo-400" />
              AI Suite
            </Link>
          </nav>
        </div>

        {/* Center Content */}
        <div className="flex-1 px-8 flex items-center justify-center">
          {centerContent}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4 min-w-fit relative z-50">
          <SystemStatusPill />

          {rightActions}

          <div className="h-6 w-px bg-white/10 mx-2 hidden lg:block"></div>

          <button
            onClick={() => setIsIngestOpen(true)}
            className="hidden lg:flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 rounded-lg transition-all shadow-lg shadow-indigo-500/20 cursor-pointer border border-white/10"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Import</span>
          </button>

          <button className="p-2.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors relative cursor-pointer">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-950"></span>
          </button>

          <button className="h-10 w-10 bg-slate-900 rounded-full flex items-center justify-center text-slate-400 border border-white/10 hover:border-indigo-500/50 hover:text-white transition-all cursor-pointer">
            <User className="w-5 h-5" />
          </button>
        </div>
      </header>

      <IngestionModal
        isOpen={isIngestOpen}
        onClose={() => setIsIngestOpen(false)}
        onIngestionComplete={onDataUpdate} // ENG-010
      />
    </>
  );
};

export default Header;
