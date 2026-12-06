"use client";

import { useStyleDNA } from "@/hooks/use-intelligence";
import { Skeleton } from "@/components/ui/skeleton";
import { BrainCircuit, Star, AlertCircle } from "lucide-react";

export function StyleDNACard() {
  const { data: styleDna, isLoading, isError } = useStyleDNA();

  if (isLoading) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-4">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-5 h-5 text-[#101010]" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Style DNA</h3>
        </div>
        <Skeleton className="h-8 w-1/2 bg-[#E4E1DC] rounded-none" />
        <Skeleton className="h-4 w-3/4 bg-[#E4E1DC] rounded-none" />
        <Skeleton className="h-4 w-2/3 bg-[#E4E1DC] rounded-none" />
      </div>
    );
  }

  if (isError || !styleDna) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-2">
        <div className="flex items-center gap-2 text-[#101010]">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em]">Style DNA Unavailable</h3>
        </div>
        <p className="text-sm text-[#4A4741]">Add more items to your wardrobe to generate your Style DNA.</p>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors group min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-none bg-[#E4E1DC] text-[#101010] border border-[rgba(16,16,16,0.14)]">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Style DNA</h3>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
          <Star className="w-3.5 h-3.5 text-[#101010] fill-[#101010]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#101010] tabular-nums">{styleDna.style_confidence}% Match</span>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <div className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-1 break-words">
            {styleDna.dominant_style}
          </div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">
            Dominant Archetype
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em]">Secondary Styles</div>
            <div className="flex flex-wrap gap-2">
              {styleDna.secondary_styles.length > 0 ? styleDna.secondary_styles.map(style => (
                <span key={style} className="text-xs font-medium px-2 py-1 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#101010]">
                  {style}
                </span>
              )) : <span className="text-xs text-[#8A8781]">None</span>}
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em]">Color Affinities</div>
            <div className="flex flex-wrap gap-2">
              {styleDna.color_affinities.length > 0 ? styleDna.color_affinities.map(color => (
                <span key={color} className="text-xs font-medium px-2 py-1 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#101010]">
                  {color}
                </span>
              )) : <span className="text-xs text-[#8A8781]">None</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
