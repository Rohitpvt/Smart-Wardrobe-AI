"use client";

import React from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { OutfitRecommendation } from "@/types/recommendations";
import { Star, Cloud, Palette, Target, CalendarDays, Activity } from "lucide-react";
import { cn } from "@/lib/utils";

interface OutfitIntelligencePanelProps {
  outfit: OutfitRecommendation;
}

export function OutfitIntelligencePanel({ outfit }: OutfitIntelligencePanelProps) {
  if (!outfit.scores) {
    return null;
  }

  const {
    overall_score,
    color_score,
    weather_score,
    occasion_score,
    season_score,
    utilization_score,
  } = outfit.scores;

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-emerald-800";
    if (score >= 75) return "text-[#101010]";
    if (score >= 60) return "text-amber-800";
    return "text-red-800";
  };

  const getBgColor = (score: number) => {
    if (score >= 90) return "bg-emerald-500/10 border-emerald-700/30";
    if (score >= 75) return "bg-[#E4E1DC] border-[rgba(16,16,16,0.14)]";
    if (score >= 60) return "bg-amber-500/10 border-amber-700/30";
    return "bg-red-500/10 border-red-700/30";
  };

  const metrics = [
    { label: "Color Harmony", value: color_score, icon: Palette },
    { label: "Weather Match", value: weather_score, icon: Cloud },
    { label: "Occasion Fit", value: occasion_score, icon: Target },
    { label: "Season Match", value: season_score, icon: CalendarDays },
    { label: "Wardrobe Util", value: utilization_score, icon: Activity },
  ];

  return (
    <div className="space-y-4">
      <div className={cn("p-3 sm:p-4 rounded-none border flex items-center justify-between gap-3", getBgColor(overall_score))}>
        <div className="flex items-center space-x-3 min-w-0">
          <div className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] flex items-center justify-center">
            <Star className={cn("w-4 h-4 sm:w-5 sm:h-5", getScoreColor(overall_score))} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#101010]">Overall Outfit Score</p>
            <p className="text-xs text-[#4A4741]">Based on multi-dimensional analysis</p>
          </div>
        </div>
        <div className={cn("text-2xl sm:text-3xl font-extrabold tracking-tighter shrink-0", getScoreColor(overall_score))}>
          {overall_score}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3">
        {metrics.map((metric, idx) => (
          <GlassPanel key={idx} className="p-3.5 flex flex-col items-center text-center justify-center space-y-2">
            <metric.icon className={cn("w-5 h-5", getScoreColor(metric.value))} />
            <div>
              <div className={cn("text-lg font-extrabold", getScoreColor(metric.value))}>{metric.value}</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781] mt-0.5">{metric.label}</div>
            </div>
          </GlassPanel>
        ))}
      </div>
    </div>
  );
}
