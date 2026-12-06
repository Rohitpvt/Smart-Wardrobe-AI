"use client";

import React from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { PurchaseRecommendationsResponse } from "@/types/dashboard";
import { ShoppingBag, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface PurchaseRecommendationsCardProps {
  data: PurchaseRecommendationsResponse;
}

export function PurchaseRecommendationsCard({ data }: PurchaseRecommendationsCardProps) {
  const priorityStyles: Record<string, { bg: string; badge: string; label: string }> = {
    high: { bg: "bg-[#E4E1DC] border-[#101010]", badge: "bg-[#101010] text-[#EFEDE8] border-[#101010]", label: "High" },
    medium: { bg: "bg-[#E4E1DC] border-[rgba(16,16,16,0.14)]", badge: "bg-[#DCD9D3] text-[#101010] border-[rgba(16,16,16,0.14)]", label: "Medium" },
    low: { bg: "bg-[#EFEDE8] border-[rgba(16,16,16,0.14)]", badge: "bg-[#E4E1DC] text-[#4A4741] border-[rgba(16,16,16,0.14)]", label: "Low" },
  };

  return (
    <GlassPanel className="p-5 sm:p-6 min-w-0">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Smart Purchases</h2>
          <p className="text-sm text-[#4A4741]">What to buy next for maximum impact.</p>
        </div>
        <div className="h-10 w-10 shrink-0 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center">
          <ShoppingBag className="w-5 h-5 text-[#101010]" />
        </div>
      </div>

      {data.recommendations.length === 0 ? (
        <div className="p-4 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-center">
          <p className="text-sm text-[#101010]">Your wardrobe is well-stocked! No urgent purchases needed.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.recommendations.map((rec, i) => {
            const style = priorityStyles[(rec.priority ?? "low").toLowerCase()] || priorityStyles.low;
            return (
              <div
                key={i}
                className={cn(
                  "p-4 rounded-none border transition-colors",
                  style.bg
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-none border text-[10px] uppercase tracking-[0.18em] font-bold",
                          style.badge
                        )}
                      >
                        {style.label}
                      </span>
                      <span className="text-sm font-bold text-[#101010] capitalize">{(rec.item_type ?? "Unknown").replaceAll("_", " ")}</span>
                    </div>
                    <p className="text-xs text-[#4A4741] leading-relaxed">{rec.reason}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3 pt-3 border-t border-[rgba(16,16,16,0.14)]">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3 h-3 text-[#101010]" />
                    <span className="text-xs text-[#4A4741] tabular-nums">
                      +{rec.expected_outfit_gain} outfits
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-[#8A8781] uppercase tracking-[0.18em]">Confidence:</span>
                    <span className="text-xs font-bold text-[#101010] tabular-nums">{Math.round(rec.confidence_score ?? 0)}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </GlassPanel>
  );
}
