"use client";

import React from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { TasteProfileResponse } from "@/types/dashboard";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface PreferenceInsightsCardProps {
  data: TasteProfileResponse;
}

export function PreferenceInsightsCard({ data }: PreferenceInsightsCardProps) {
  const { colors, categories, formality } = data.preference_weights;

  // Helper to get top N from a weight dict
  const getTopKeys = (dict: Record<string, number>, limit: number) => {
    return Object.entries(dict)
      .sort((a, b) => b[1] - a[1])
      .filter(([_, weight]) => weight > 0)
      .slice(0, limit);
  };

  const topColors = getTopKeys(colors, 3);
  const topCategories = getTopKeys(categories, 3);
  const topFormality = getTopKeys(formality, 2);

  return (
    <GlassPanel className="p-5 sm:p-6 flex flex-col h-full min-w-0">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-none bg-[#E4E1DC] flex items-center justify-center shrink-0 border border-[rgba(16,16,16,0.14)]">
          <SlidersHorizontal className="w-5 h-5 text-[#101010]" />
        </div>
        <div className="min-w-0">
          <h3 className="font-heading text-sm font-bold text-[#101010] uppercase tracking-[0.14em]">Learned Preferences</h3>
          <p className="text-xs text-[#4A4741]">Dynamic weights adjusting outfit rankings.</p>
        </div>
      </div>

      <div className="space-y-6 flex-1">
        {/* Colors */}
        <div>
          <h4 className="font-heading text-[10px] font-bold text-[#8A8781] uppercase tracking-[0.22em] mb-3">Top Colors</h4>
          {topColors.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {topColors.map(([name, weight]) => (
                <div key={name} className="flex items-center gap-2 px-3 py-1.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
                  <span className="w-3 h-3 rounded-none border border-[rgba(16,16,16,0.22)]" style={{ backgroundColor: name }} />
                  <span className="text-xs text-[#101010] capitalize">{name}</span>
                  <span className="text-[10px] text-[#4A4741] font-medium">+{weight}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#8A8781] italic">No color preferences learned yet.</p>
          )}
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-heading text-[10px] font-bold text-[#8A8781] uppercase tracking-[0.22em] mb-3">Top Categories</h4>
          {topCategories.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {topCategories.map(([name, weight]) => (
                <div key={name} className="flex items-center gap-2 px-3 py-1.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
                  <span className="text-xs text-[#101010] capitalize">{name.replace("_", " ")}</span>
                  <span className="text-[10px] text-[#4A4741] font-medium">+{weight}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#8A8781] italic">No category preferences learned yet.</p>
          )}
        </div>

        {/* Formality */}
        <div>
          <h4 className="font-heading text-[10px] font-bold text-[#8A8781] uppercase tracking-[0.22em] mb-3">Formality Bias</h4>
          {topFormality.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {topFormality.map(([name, weight]) => (
                <div key={name} className="flex items-center gap-2 px-3 py-1.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
                  <span className="text-xs text-[#101010] capitalize">{name}</span>
                  <span className="text-[10px] text-[#4A4741] font-medium">+{weight}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#8A8781] italic">No formality preferences learned yet.</p>
          )}
        </div>
      </div>
    </GlassPanel>
  );
}
