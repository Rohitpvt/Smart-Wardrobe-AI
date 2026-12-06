"use client";

import { useSeasonalReadiness } from "@/hooks/use-intelligence";
import { Skeleton } from "@/components/ui/skeleton";
import { CloudSun, ShoppingBag, AlertCircle } from "lucide-react";

export function SeasonalReadinessCard() {
  const { data: seasonal, isLoading, isError } = useSeasonalReadiness();

  if (isLoading) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-4">
        <div className="flex items-center gap-2">
          <CloudSun className="w-5 h-5 text-[#101010]" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Seasonal Readiness</h3>
        </div>
        <Skeleton className="h-8 w-1/3 bg-[#E4E1DC] rounded-none" />
        <Skeleton className="h-16 w-full bg-[#E4E1DC] rounded-none" />
      </div>
    );
  }

  if (isError || !seasonal) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-2">
        <div className="flex items-center gap-2 text-[#101010]">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em]">Seasonal Data Unavailable</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors group flex flex-col h-full min-w-0">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-none bg-[#E4E1DC] text-[#101010] border border-[rgba(16,16,16,0.14)]">
            <CloudSun className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Seasonal Readiness</h3>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center mb-6">
        <div className="text-4xl font-extrabold text-[#101010] tabular-nums mb-2">{seasonal.readiness_score}%</div>
        <div className="text-[11px] font-bold text-[#8A8781] uppercase tracking-[0.18em]">{seasonal.season} Preparedness</div>
      </div>

      {seasonal.recommended_purchases.length > 0 ? (
        <div className="space-y-3 p-4 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
          <div className="flex items-center gap-1.5 text-[#101010]">
            <ShoppingBag className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">Purchase Suggestions</span>
          </div>
          <ul className="text-sm text-[#4A4741] pl-5 list-disc space-y-1">
            {seasonal.recommended_purchases.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="p-4 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-center text-sm text-[#101010]">
          Your wardrobe is fully prepared for {seasonal.season}!
        </div>
      )}
    </div>
  );
}
