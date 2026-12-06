"use client";

import { ArrowUpRight } from "lucide-react";

interface Props {
  suggestions: string[];
}

export function RecommendationImprovementSuggestions({ suggestions }: Props) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="pt-4 border-t border-[rgba(16,16,16,0.14)] space-y-3">
      <div className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em]">
        How to Elevate This Look
      </div>
      <ul className="space-y-2">
        {suggestions.map((suggestion, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4A4741] bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-3">
            <ArrowUpRight className="w-4 h-4 text-[#101010] shrink-0 mt-0.5" />
            <span className="leading-snug">{suggestion}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
