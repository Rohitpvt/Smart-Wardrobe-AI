"use client";

import { useUsageIntelligence } from "@/hooks/use-intelligence";
import { getImageUrl } from "@/lib/image-url";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, TrendingDown, TrendingUp, AlertCircle } from "lucide-react";
import Image from "next/image";

export function UsageIntelligenceCard() {
  const { data: usage, isLoading, isError } = useUsageIntelligence();

  if (isLoading) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#101010]" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Usage Intelligence</h3>
        </div>
        <Skeleton className="h-32 w-full bg-[#E4E1DC] rounded-none" />
      </div>
    );
  }

  if (isError || !usage) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-2">
        <div className="flex items-center gap-2 text-[#101010]">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em]">Usage Data Unavailable</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors group min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-none bg-[#E4E1DC] text-[#101010] border border-[rgba(16,16,16,0.14)]">
            <Activity className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Usage Patterns</h3>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold text-[#101010] tabular-nums">{usage.rotation_quality}%</div>
          <div className="text-[10px] text-[#8A8781] uppercase tracking-[0.18em]">Rotation Quality</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[#101010]">
            <TrendingUp className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">Top Worn</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {usage.top_worn.length > 0 ? usage.top_worn.map(item => (
              <div key={item.id} className="relative w-12 h-12 rounded-none overflow-hidden border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC]" title={`${item.name} (${item.worn_count} wears)`}>
                {getImageUrl(item.image_url) && <Image src={getImageUrl(item.image_url) as string} alt={item.name} fill className="object-cover" unoptimized />}
                <div className="absolute inset-x-0 bottom-0 bg-[#101010]/85 flex items-center justify-center py-0.5">
                  <span className="text-[10px] font-bold text-[#EFEDE8] tabular-nums">{item.worn_count}</span>
                </div>
              </div>
            )) : <span className="text-sm text-[#8A8781]">No wear data yet</span>}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[#4A4741]">
            <TrendingDown className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em]">Neglected Items</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {usage.least_worn.length > 0 ? usage.least_worn.map(item => (
              <div key={item.id} className="relative w-12 h-12 rounded-none overflow-hidden border border-[rgba(16,16,16,0.14)] opacity-70 hover:opacity-100 transition-opacity bg-[#E4E1DC]" title={item.name}>
                {getImageUrl(item.image_url) && <Image src={getImageUrl(item.image_url) as string} alt={item.name} fill className="object-cover" unoptimized />}
              </div>
            )) : <span className="text-sm text-[#8A8781]">No neglected items!</span>}
          </div>
        </div>
      </div>

      {usage.neglected_value > 0 && (
        <div className="mt-6 p-3 rounded-none bg-[#E4E1DC] border border-[#101010] text-sm text-[#101010] tabular-nums">
          You have approximately <strong>${usage.neglected_value}</strong> worth of unworn clothing. Consider donating or styling these items.
        </div>
      )}
    </div>
  );
}
