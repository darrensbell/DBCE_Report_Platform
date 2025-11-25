import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
  widgetName?: string;
}

interface State {
  hasError: boolean;
}

// [08] Widget-Level Error Isolation
class WidgetErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Widget Error (${this.props.widgetName}):`, error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-full w-full min-h-[200px] flex flex-col items-center justify-center p-4 bg-slate-900/50 border border-red-500/20 rounded-2xl">
          <AlertTriangle className="w-8 h-8 text-red-500 mb-2" />
          <p className="text-sm font-bold text-slate-300">Widget Failed</p>
          <p className="text-xs text-slate-500 text-center mt-1">
            {this.props.widgetName ? `Error in ${this.props.widgetName}` : 'Display error'}
          </p>
          <button 
            onClick={() => this.setState({ hasError: false })}
            className="mt-3 px-3 py-1 bg-white/5 hover:bg-white/10 text-xs text-slate-400 rounded-md transition-colors"
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default WidgetErrorBoundary;