"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { logger } from "@/lib/logger";
import { AlertCircle, RefreshCw } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
  context?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    logger.error("React Component Render Error", { 
      error, 
      errorInfo,
      context: this.props.context || "ErrorBoundary" 
    });
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex flex-col items-center justify-center p-8 min-h-[300px] w-full">
          <GlassPanel className="max-w-md w-full text-center space-y-4 p-8 border-[#101010] bg-[#EFEDE8] rounded-none">
            <div className="w-12 h-12 rounded-none bg-[#DCD9D3] text-[#101010] flex items-center justify-center mx-auto mb-4 border border-[#101010]">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold uppercase tracking-[0.14em] text-[#101010]">Something went wrong</h2>
            <p className="text-[#4A4741] text-sm">
              We encountered an unexpected error while loading this component.
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none transition-colors text-[11px] font-medium uppercase tracking-[0.18em]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try again
            </button>
          </GlassPanel>
        </div>
      );
    }

    return this.props.children;
  }
}
