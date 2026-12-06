"use client";

import { CheckCircle2, Sparkles } from "lucide-react";
import { RecommendationReasoning } from "@/types/recommendations";

interface Props {
  reasoning: RecommendationReasoning;
}

export function RecommendationReasoningPanel({ reasoning }: Props) {
  return (
    <div className="space-y-4">
      {/* Primary Reason */}
      <div className="p-4 rounded-none bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)]">
        <div className="flex gap-3">
          <Sparkles className="w-5 h-5 text-[#101010] shrink-0 mt-0.5" />
          <p className="text-sm font-medium text-[#101010] leading-relaxed">
            {reasoning.primary_reason}
          </p>
        </div>
      </div>

      {/* Supporting Reasons */}
      {reasoning.supporting_reasons.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-2">Why It Works</div>
          <ul className="space-y-2">
            {reasoning.supporting_reasons.map((reason, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4A4741]">
                <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <span className="leading-snug">{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
