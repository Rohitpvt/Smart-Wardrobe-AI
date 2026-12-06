import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';

interface WidgetFallbackProps {
  resetErrorBoundary: () => void;
}

export function WidgetFallback({ resetErrorBoundary }: WidgetFallbackProps) {
  return (
    <GlassPanel className="h-full w-full border border-[#101010] bg-[#DCD9D3] rounded-none flex items-center justify-center p-6 text-center min-h-[150px]">
      <div className="flex flex-col items-center gap-3">
        <div className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-3 mb-1">
          <AlertTriangle className="h-5 w-5 text-[#101010]" />
        </div>
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#101010]">Widget Unavailable</h3>
        <p className="text-xs text-[#4A4741] max-w-[220px] mb-2">
          This widget is temporarily unavailable. The rest of your dashboard is functioning normally.
        </p>
        <button 
          onClick={resetErrorBoundary}
          className="inline-flex items-center justify-center rounded-none text-[10px] font-medium uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#101010] disabled:pointer-events-none disabled:opacity-50 border border-[#101010] bg-[#EFEDE8] text-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] h-8 px-4"
        >
          <RefreshCw className="mr-2 h-3 w-3" />
          Retry
        </button>
      </div>
    </GlassPanel>
  );
}
