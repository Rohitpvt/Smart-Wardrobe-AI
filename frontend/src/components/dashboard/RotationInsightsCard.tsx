"use client";

import React from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { RotationInsightsResponse } from "@/types/dashboard";
import { RefreshCw, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface RotationInsightsCardProps {
  data: RotationInsightsResponse;
}

export function RotationInsightsCard({ data }: RotationInsightsCardProps) {
  const scoreBg =
    data.rotation_score >= 60
      ? "bg-[#E4E1DC] border-[rgba(16,16,16,0.14)]"
      : "bg-[#E4E1DC] border-[#101010]";

  return (
    <GlassPanel className="p-5 sm:p-6 min-w-0">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Rotation Health</h2>
          <p className="text-sm text-[#4A4741]">How evenly you use your wardrobe.</p>
        </div>
        <div className="h-10 w-10 shrink-0 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center">
          <RefreshCw className="w-5 h-5 text-[#101010]" />
        </div>
      </div>

      {/* Score Gauge */}
      <div className={cn("p-4 rounded-none border flex items-center justify-between mb-5", scoreBg)}>
        <div>
          <p className="text-sm font-bold text-[#101010]">Rotation Score</p>
          <p className="text-xs text-[#4A4741]">Higher is more balanced</p>
        </div>
        <div className="text-3xl font-extrabold tracking-tighter tabular-nums text-[#101010]">
          {data.rotation_score}
        </div>
      </div>

      <div className="space-y-4">
        {/* Overused Items */}
        {data?.overused?.length > 0 && (
          <div>
            <div className="flex items-center space-x-2 text-[#101010] mb-2">
              <AlertCircle className="w-4 h-4 text-[#101010]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Overused Items</span>
            </div>
            <div className="space-y-1.5">
              {data.overused.slice(0, 3).map((item) => (
                <div
                  key={item?.id || Math.random().toString()}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]"
                >
                  <span className="text-sm text-[#101010] truncate min-w-0 flex-1">{item?.name || 'Unknown Item'}</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#101010] shrink-0">Overused</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggested Rotation */}
        {data?.recommended_rotation?.length > 0 && (
          <div>
            <div className="flex items-center space-x-2 text-[#101010] mb-2">
              <CheckCircle2 className="w-4 h-4 text-[#101010]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Try These Next</span>
            </div>
            <div className="space-y-1.5">
              {data.recommended_rotation.slice(0, 3).map((item) => (
                <div
                  key={item?.id || Math.random().toString()}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]"
                >
                  <span className="text-sm text-[#101010] truncate min-w-0 flex-1">{item?.name || 'Unknown Item'}</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4741] shrink-0">{item?.category || 'General'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Insights */}
        {data.insights.length > 0 && (
          <div className="pt-3 border-t border-[rgba(16,16,16,0.14)]">
            <ul className="space-y-1.5">
              {data.insights.map((insight, i) => (
                <li key={i} className="text-xs text-[#4A4741] leading-relaxed">
                  • {insight}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </GlassPanel>
  );
}
