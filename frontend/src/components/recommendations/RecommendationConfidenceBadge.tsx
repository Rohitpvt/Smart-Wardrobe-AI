"use client";

import { ShieldCheck, ShieldAlert, Shield } from "lucide-react";

interface Props {
  confidence: number;
}

export function RecommendationConfidenceBadge({ confidence }: Props) {
  let label = "Experimental";
  let colorClass = "text-[#4A4741] bg-[#E4E1DC] border-[rgba(16,16,16,0.14)]";
  let Icon = ShieldAlert;

  if (confidence >= 90) {
    label = "Exceptional Match";
    colorClass = "text-emerald-800 bg-emerald-500/10 border-emerald-700/30";
    Icon = ShieldCheck;
  } else if (confidence >= 75) {
    label = "Strong Match";
    colorClass = "text-[#EFEDE8] bg-[#101010] border-[#101010]";
    Icon = ShieldCheck;
  } else if (confidence >= 60) {
    label = "Good Match";
    colorClass = "text-amber-800 bg-amber-500/10 border-amber-700/30";
    Icon = Shield;
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-none border ${colorClass}`}>
      <Icon className="w-3.5 h-3.5" />
      <span className="text-[10px] font-semibold uppercase tracking-[0.18em]">{label}</span>
      <div className="w-px h-3 bg-current opacity-20 mx-1" />
      <span className="text-xs font-bold">{confidence}%</span>
    </div>
  );
}
