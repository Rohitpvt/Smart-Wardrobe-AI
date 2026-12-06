"use client";

import React from "react";
import { useWardrobeHealth } from "@/hooks/use-intelligence";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { WidgetSkeleton } from "@/components/ui/skeleton-loaders";
import { ShieldCheck, ShieldAlert, TrendingUp, TrendingDown, ArrowRight, Activity, Loader2 } from "lucide-react";
import { m } from "framer-motion";
import { cn } from "@/lib/utils";

export function WardrobeHealth() {
  const { data: health, isLoading } = useWardrobeHealth();

  if (isLoading) {
    return (
      <GlassPanel className="p-6 h-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010] flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#101010]" />
            Wardrobe Health
          </h2>
        </div>
        <div className="flex items-center justify-center py-6">
          <WidgetSkeleton />
        </div>
      </GlassPanel>
    );
  }

  if (!health) return null;

  // Empty State
  if (health.overall_score === 0) {
    return (
      <GlassPanel className="p-8 h-full flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8 text-[#101010]" />
        </div>
        <h3 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-2">Wardrobe Health</h3>
        <p className="text-sm text-[#4A4741] mb-6 max-w-sm">
          {health.top_improvement}
        </p>
      </GlassPanel>
    );
  }

  const isHealthy = health.overall_score >= 70;
  
  const subscores = [
    { label: "Utilization Health", value: health.utilization_health },
    { label: "Coverage Health", value: health.coverage_health },
    { label: "Style Alignment", value: health.style_alignment },
    { label: "Recommendation Effectiveness", value: health.recommendation_effectiveness },
    { label: "Financial Efficiency", value: health.financial_efficiency },
    { label: "Future Readiness", value: health.future_readiness },
  ];

  return (
    <GlassPanel className="p-5 sm:p-6 h-full flex flex-col min-w-0">
      <div className="flex justify-between items-start gap-3 mb-6 sm:mb-8">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010] flex items-center gap-2">
            {isHealthy ? <ShieldCheck className="w-5 h-5 text-[#101010]" /> : <ShieldAlert className="w-5 h-5 text-[#101010]" />}
            Wardrobe Health
          </h2>
          <p className="text-sm text-[#4A4741] mt-1">Cross-domain intelligence score</p>
        </div>
        
        {/* Grade Badge */}
        <div className={cn(
          "px-4 py-2 rounded-none border text-xl font-extrabold tabular-nums",
          health.grade.startsWith("A") ? "bg-[#101010] border-[#101010] text-[#EFEDE8]" :
          health.grade.startsWith("B") ? "bg-[#DCD9D3] border-[rgba(16,16,16,0.14)] text-[#101010]" :
          health.grade.startsWith("C") ? "bg-[#E4E1DC] border-[rgba(16,16,16,0.14)] text-[#101010]" :
          "bg-[#E4E1DC] border-[#101010] text-[#101010]"
        )}>
          {health.grade}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 mb-8">
        {/* Score Ring Hero */}
        <div className="flex-shrink-0 flex flex-col items-center justify-center">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(16,16,16,0.14)" strokeWidth="8" />
              <circle 
                cx="50" 
                cy="50" 
                r="45" 
                fill="none" 
                stroke="#101010" 
                strokeWidth="8" 
                strokeDasharray={`${health.overall_score * 2.827} 282.7`} 
                strokeLinecap="butt"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold text-[#101010] tabular-nums">{health.overall_score}</span>
            </div>
          </div>
          
          {/* Trend Indicator */}
          {health.score_delta !== 0 && (
            <div className={cn(
              "mt-3 flex items-center gap-1 text-xs font-bold uppercase tracking-[0.14em] tabular-nums",
              health.score_delta > 0 ? "text-[#101010]" : "text-[#4A4741]"
            )}>
              {health.score_delta > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              {health.score_delta > 0 ? "+" : ""}{health.score_delta} pts
            </div>
          )}
        </div>

        {/* Breakdown Bars */}
        <div className="flex-1 min-w-0 space-y-3">
          {subscores.map((score, i) => (
            <div key={i} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-[#101010]">{score.label}</span>
                <span className="text-[#8A8781] tabular-nums">{score.value}/100</span>
              </div>
              <div className="h-2 w-full bg-[#DCD9D3] rounded-none overflow-hidden">
                <m.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${score.value}%` }}
                  transition={{ duration: 1, delay: i * 0.1 }}
                  className={cn(
                    "h-full rounded-none",
                    score.value >= 80 ? "bg-[#101010]" : 
                    score.value >= 60 ? "bg-[#4A4741]" : "bg-[#8A8781]"
                  )}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Improvement Center */}
      <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-5 mt-auto">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#101010] mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#101010]" />
          Improvement Center
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 text-sm">
          <div className="bg-[#EFEDE8] rounded-none p-3 border border-[rgba(16,16,16,0.14)]">
            <span className="block text-[10px] text-[#8A8781] mb-1 uppercase tracking-[0.18em]">Strongest</span>
            <span className="font-bold text-[#101010]">{health.strongest_area}</span>
          </div>
          <div className="bg-[#EFEDE8] rounded-none p-3 border border-[rgba(16,16,16,0.14)]">
            <span className="block text-[10px] text-[#8A8781] mb-1 uppercase tracking-[0.18em]">Weakest</span>
            <span className="font-bold text-[#101010]">{health.weakest_area}</span>
          </div>
        </div>

        <div className="bg-[#EFEDE8] border border-[#101010] rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-[#4A4741]">
            <span className="font-bold text-[10px] uppercase tracking-[0.18em] text-[#101010] block mb-1">Recommended Action</span>
            {health.top_improvement}
          </div>
          
          {/* Health Forecast */}
          <div className="flex-shrink-0 w-full sm:w-auto justify-center bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none px-3 py-2 flex items-center gap-3">
            <div className="text-center">
              <span className="block text-[10px] text-[#8A8781] uppercase tracking-[0.18em] mb-0.5">Current</span>
              <span className="text-lg font-extrabold text-[#101010] tabular-nums">{health.overall_score}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#8A8781]" />
            <div className="text-center">
              <span className="block text-[10px] text-[#101010] uppercase tracking-[0.18em] mb-0.5 font-bold">Forecast</span>
              <span className="text-lg font-extrabold text-[#101010] tabular-nums">
                {Math.min(100, health.overall_score + health.projected_score_gain)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}
