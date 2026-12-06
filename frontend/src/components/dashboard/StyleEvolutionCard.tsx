"use client";

import React from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { TasteProfileResponse } from "@/types/dashboard";
import { TrendingUp, Sparkles } from "lucide-react";

interface StyleEvolutionCardProps {
  data: TasteProfileResponse;
}

export function StyleEvolutionCard({ data }: StyleEvolutionCardProps) {
  const insights = data.style_evolution;

  return (
    <GlassPanel className="p-5 sm:p-6 flex flex-col h-full relative overflow-hidden group min-w-0">
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="w-10 h-10 rounded-none bg-[#E4E1DC] flex items-center justify-center shrink-0 border border-[rgba(16,16,16,0.14)]">
          <TrendingUp className="w-5 h-5 text-[#101010]" />
        </div>
        <div className="min-w-0">
          <h3 className="font-heading text-sm font-bold text-[#101010] uppercase tracking-[0.14em]">Style Evolution</h3>
          <p className="text-xs text-[#4A4741]">Historical trend analysis.</p>
        </div>
      </div>

      <div className="space-y-4 flex-1 relative z-10">
        {insights.length === 0 ? (
          <p className="text-sm text-[#8A8781] italic">No historical data available yet.</p>
        ) : (
          insights.map((insight, idx) => (
            <div key={idx} className="flex items-start gap-3 p-4 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] group-hover:border-[#101010] transition-colors">
              <Sparkles className="w-4 h-4 text-[#101010] shrink-0 mt-0.5" />
              <p className="text-sm text-[#4A4741] leading-relaxed">{insight}</p>
            </div>
          ))
        )}
      </div>
    </GlassPanel>
  );
}
