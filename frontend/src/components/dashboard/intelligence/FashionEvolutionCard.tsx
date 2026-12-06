"use client";

import { useFashionEvolution } from "@/hooks/use-intelligence";
import { Skeleton } from "@/components/ui/skeleton";
import { GitCommit, TrendingUp, AlertCircle, Calendar } from "lucide-react";
import { format } from "date-fns";

export function FashionEvolutionCard() {
  const { data: evolution, isLoading, isError } = useFashionEvolution();

  if (isLoading) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-4">
        <div className="flex items-center gap-2">
          <GitCommit className="w-5 h-5 text-[#101010]" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Fashion Evolution</h3>
        </div>
        <Skeleton className="h-32 w-full bg-[#E4E1DC] rounded-none" />
      </div>
    );
  }

  if (isError || !evolution) {
    return (
      <div className="p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] space-y-2">
        <div className="flex items-center gap-2 text-[#101010]">
          <AlertCircle className="w-5 h-5" />
          <h3 className="font-extrabold uppercase tracking-[-0.02em]">Evolution Data Unavailable</h3>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 sm:p-6 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors group min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-none bg-[#E4E1DC] text-[#101010] border border-[rgba(16,16,16,0.14)]">
            <GitCommit className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Style Evolution</h3>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold text-[#101010] tabular-nums">{evolution.growth_score}%</div>
          <div className="text-[10px] text-[#8A8781] uppercase tracking-[0.18em]">Growth Score</div>
        </div>
      </div>

      <div className="space-y-4">
        {evolution.major_changes.length > 0 && (
          <div className="p-4 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
            <div className="flex items-center gap-1.5 text-[#101010] mb-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em]">Major Shifts</span>
            </div>
            <ul className="text-sm text-[#4A4741] pl-5 list-disc space-y-1">
              {evolution.major_changes.map((change, i) => <li key={i}>{change}</li>)}
            </ul>
          </div>
        )}

        <div className="space-y-3 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-px before:bg-[rgba(16,16,16,0.14)]">
          {evolution.timeline.length > 0 ? evolution.timeline.slice(-3).map((event, i) => (
            <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-6 h-6 rounded-full border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] text-[#101010] shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                <Calendar className="w-3 h-3" />
              </div>
              <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] min-w-0">
                <div className="flex flex-wrap items-center justify-between mb-1 gap-1 sm:gap-2">
                  <span className="font-bold text-[#101010] text-sm">{event.event}</span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#8A8781] tabular-nums shrink-0">{format(new Date(event.date), "MMM d, yyyy")}</span>
                </div>
                <div className="text-xs text-[#4A4741]">{event.description}</div>
              </div>
            </div>
          )) : (
            <div className="text-sm text-[#8A8781] text-center py-4">Not enough timeline data yet. Check back next week!</div>
          )}
        </div>
      </div>
    </div>
  );
}
