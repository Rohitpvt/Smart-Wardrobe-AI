"use client";
import { useState } from "react";
import { Sparkles, Loader2, Target, AlertCircle, Shirt } from "lucide-react";
import { classifyAiError, getApiErrorDetail, getApiErrorMessage } from "@/lib/api-error";
import { m } from "framer-motion";
import { useExplainableRecommendations } from "@/hooks/use-explainable-recommendations";
import { ExplainableRecommendationResponse } from "@/types/recommendations";
import { RecommendationExplanationCard } from "./RecommendationExplanationCard";
import { getImageUrl } from "@/lib/image-url";

const OCCASIONS = ["CASUAL", "COLLEGE", "OFFICE", "PARTY", "FORMAL"];

interface OutfitGeneratorProps {
  onSuccess?: () => void;
}

export function OutfitGenerator({ onSuccess }: OutfitGeneratorProps) {
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [explainableResult, setExplainableResult] = useState<ExplainableRecommendationResponse | null>(null);
  const { generateExplainableMutation } = useExplainableRecommendations();
  const mutation = generateExplainableMutation;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setExplainableResult(null);
    mutation.mutate({ occasion, generation_mode: 'standard' }, {
      onSuccess: (data) => {
        setExplainableResult(data);
        if (onSuccess) onSuccess();
      },
      onError: (error: unknown) => {
        const errorCode = getApiErrorDetail(error)?.error_code;
        if (errorCode === "INSUFFICIENT_TOPWEAR") {
          setErrorMsg("Your digital wardrobe requires at least one suitable topwear item before the AI can curate a complete outfit.");
        } else if (errorCode === "INSUFFICIENT_BOTTOMWEAR") {
          setErrorMsg("Your digital wardrobe requires at least one suitable bottomwear item before the AI can curate a complete outfit.");
        } else if (errorCode === "INSUFFICIENT_FOOTWEAR") {
          setErrorMsg("Your digital wardrobe requires at least one suitable footwear item before the AI can curate a complete outfit.");
        } else if (errorCode === "NO_VALID_COMBINATION") {
          setErrorMsg("The AI stylist couldn't identify a weather-appropriate and occasion-matching combination from your current collection.");
        } else {
          const aiErr = classifyAiError(error);
          setErrorMsg(
            aiErr.kind !== "unknown"
              ? aiErr.message
              : getApiErrorMessage(error, "Our AI encountered a temporary issue generating your recommendation. Please try again.")
          );
        }
      }
    });
  };

  return (
    <m.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-8 lg:p-10 relative"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-center">
        {/* Left: AI Context */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-none bg-[#E4E1DC] text-[#101010] border border-[rgba(16,16,16,0.14)]">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-medium text-[#8A8781] tracking-[0.22em] uppercase">AI Stylist Engine</span>
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Request an Outfit</h2>
          <p className="text-sm sm:text-base md:text-lg text-[#4A4741] leading-relaxed max-w-xl">
            Our AI will analyze your digital wardrobe, cross-reference the current local weather, and synthesize the perfect look for your specified occasion.
          </p>
        </div>

        {/* Right: Controls */}
        <div className="lg:col-span-5">
          <form onSubmit={handleGenerate} className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 space-y-6">
            <div>
              <label htmlFor="occasion" className="flex items-center gap-2 text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-3">
                <Target className="w-3.5 h-3.5 text-[#101010]" />
                Target Occasion
              </label>
              <select
                id="occasion"
                value={occasion}
                onChange={(e) => setOccasion(e.target.value)}
                disabled={mutation.isPending}
                className="w-full bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] text-[#101010] rounded-none px-5 py-4 focus:outline-none focus:border-[#101010] disabled:opacity-50 appearance-none transition-colors cursor-pointer hover:border-[#101010]"
              >
                {OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ.charAt(0) + occ.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
            
            <button
              type="submit"
              disabled={mutation.isPending}
              className="w-full ds-btn-primary py-4 text-[11px] uppercase tracking-[0.18em] transition-colors disabled:opacity-50"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Analyzing Wardrobe...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Recommendation
                </>
              )}
            </button>
            
            <p className="text-center text-[10px] uppercase tracking-[0.18em] text-[#8A8781] font-medium">
              Uses 1 AI Token • Takes ~5 seconds
            </p>
          </form>
        </div>
      </div>

      {errorMsg && (
        <m.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 bg-red-500/10 border border-red-700/30 rounded-none flex items-start gap-4"
        >
          <div className="p-2 bg-red-500/15 rounded-none text-red-800 shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-red-800 font-bold uppercase tracking-[0.12em] text-xs mb-1">Stylist Unavailable</h4>
            <p className="text-red-900 text-sm leading-relaxed">{errorMsg}</p>
          </div>
        </m.div>
      )}

      {explainableResult && explainableResult.recommendations.length > 0 && (
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-12 space-y-8"
        >
          {/* We show the explanation card for the first recommendation */}
          <RecommendationExplanationCard explanation={explainableResult.recommendations[0].explanation} />

          {/* Simple outfit preview since existing outfit cards expect full OutfitRecommendation schema */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {['top', 'bottom', 'shoes'].map((cat) => {
              const item = (explainableResult.recommendations[0].recommendation as any)[cat];
              if (!item) return null;
              return (
                <div key={item.id} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 flex flex-col items-center">
                  <div className="w-full aspect-square rounded-none bg-[#E4E1DC] flex items-center justify-center overflow-hidden mb-4 border border-[rgba(16,16,16,0.14)]">
                    {item.image_url ? (
                      getImageUrl(item.image_url) ? (
                        <img src={getImageUrl(item.image_url) as string} alt={item.name} className="object-cover w-full h-full" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#E4E1DC]"><Shirt className="w-1/2 h-1/2 text-[#8A8781]"/></div>
                      )
                    ) : (
                      <div className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">No Image</div>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold text-[#101010] text-center">{item.name}</h4>
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781] mt-1">{cat}</p>
                </div>
              );
            })}
          </div>
        </m.div>
      )}
    </m.div>
  );
}
