"use client";

import { RecommendationExplanation } from "@/types/recommendations";
import { RecommendationConfidenceBadge } from "./RecommendationConfidenceBadge";
import { RecommendationSignals } from "./RecommendationSignals";
import { RecommendationReasoningPanel } from "./RecommendationReasoningPanel";
import { RecommendationImprovementSuggestions } from "./RecommendationImprovementSuggestions";
import { RecommendationFeedbackBar } from "./RecommendationFeedbackBar";

interface Props {
  explanation: RecommendationExplanation;
}

export function RecommendationExplanationCard({ explanation }: Props) {
  return (
    <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 border-b border-[rgba(16,16,16,0.14)] pb-4">
        <div>
          <h3 className="text-lg sm:text-xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-1">Why This Outfit?</h3>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#8A8781]">AI Stylist Analysis</p>
        </div>
        <div className="self-start sm:self-auto">
          <RecommendationConfidenceBadge confidence={explanation.confidence} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <div className="space-y-6">
          <RecommendationReasoningPanel reasoning={explanation.reasoning} />
          <RecommendationImprovementSuggestions suggestions={explanation.improvement_suggestions} />
        </div>
        
        <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-5 h-fit">
          <div className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-4">Intelligence Signals</div>
          <RecommendationSignals signals={explanation.signals} />
        </div>
      </div>
      
      {explanation.outfit_id && (
        <RecommendationFeedbackBar outfitId={explanation.outfit_id} />
      )}
    </div>
  );
}
