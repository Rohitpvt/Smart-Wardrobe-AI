import { OutfitRecommendation, ClothingItemMinimal } from "@/types/recommendations";
import { WeatherBadge } from "./WeatherBadge";
import { getImageUrl } from "@/lib/image-url";
import { Trash2, Sparkles, Wand2, ThumbsUp, Heart, ThumbsDown } from "lucide-react";
import { m } from "framer-motion";
import { OutfitIntelligencePanel } from "./OutfitIntelligencePanel";
import Image from "next/image";
import { useRecommendationFeedback } from "@/hooks/use-recommendations";
import { toast } from "sonner";
import { useState, useRef, useEffect, useCallback } from "react";

interface OutfitCardProps {
  recommendation: OutfitRecommendation;
  onDelete?: (id: string) => void;
  isDeleting?: boolean;
}

export function OutfitCard({ recommendation, onDelete, isDeleting }: OutfitCardProps) {
  const [ratingState, setRatingState] = useState<"IDLE" | "PENDING_UNDO" | "SUBMITTED">("IDLE");
  const ratingStateRef = useRef<"IDLE" | "PENDING_UNDO" | "SUBMITTED">("IDLE");
  const selectedRatingRef = useRef<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const feedbackMutation = useRecommendationFeedback();

  const updateRatingState = useCallback((next: "IDLE" | "PENDING_UNDO" | "SUBMITTED") => {
    ratingStateRef.current = next;
    setRatingState(next);
  }, []);

  const submitFeedback = useCallback((rating: string) => {
    feedbackMutation.mutate(
      { id: recommendation.id, feedback_type: rating },
      {
        onSuccess: () => {
          updateRatingState("SUBMITTED");
        },
        onError: () => {
          updateRatingState("IDLE");
          selectedRatingRef.current = null;
        },
      }
    );
  }, [feedbackMutation, recommendation.id, updateRatingState]);

  useEffect(() => {
    return () => {
      if (timerRef.current && ratingStateRef.current === "PENDING_UNDO" && selectedRatingRef.current) {
        clearTimeout(timerRef.current);
        submitFeedback(selectedRatingRef.current);
      }
    };
  }, [submitFeedback]);

  const handleUndo = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    updateRatingState("IDLE");
    selectedRatingRef.current = null;
    toast("Feedback cancelled.");
  };

  const handleRate = (rating: string) => {
    selectedRatingRef.current = rating;
    updateRatingState("PENDING_UNDO");
    
    toast.success(`Rated as ${rating.replace("_", " ")}`, {
      description: "Your personal stylist is learning. You can undo this for 10 seconds.",
      action: {
        label: "Undo",
        onClick: handleUndo
      },
      duration: 10000,
    });

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      if (ratingStateRef.current !== "SUBMITTED") {
        submitFeedback(rating);
      }
    }, 10000);
  };

  const renderItem = (item: ClothingItemMinimal, label: string) => (
    <div className="flex flex-col group">
      <span className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-2.5">{label}</span>
      <div className="bg-[#EFEDE8] rounded-none border border-[rgba(16,16,16,0.14)] overflow-hidden group-hover:border-[#101010] transition-colors">
        <div className="aspect-[3/4] relative bg-[#E4E1DC] overflow-hidden">
          {getImageUrl(item.image_url) ? (
            <Image 
              src={getImageUrl(item.image_url) as string} 
              alt={item.name}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              unoptimized={true}
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#DCD9D3]">
              <span className="text-4xl opacity-60">👕</span>
            </div>
          )}
        </div>
        <div className="p-3.5 border-t border-[rgba(16,16,16,0.14)] bg-[#EFEDE8]">
          <h4 className="text-sm font-semibold text-[#101010] truncate">{item.name}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2.5 h-2.5 rounded-full border border-[rgba(16,16,16,0.2)]" style={{ backgroundColor: item.color.toLowerCase() }} />
            <p className="text-xs text-[#4A4741] capitalize truncate">{item.color} • {item.season || "All Season"}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <m.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden hover:border-[#101010] transition-colors duration-300"
    >
      <div className="p-4 sm:p-6 md:p-8 border-b border-[rgba(16,16,16,0.14)] flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 bg-[#101010] text-[#EFEDE8] px-3 py-1.5 rounded-none">
              <Wand2 className="w-3.5 h-3.5" />
              <span className="text-[10px] uppercase tracking-[0.18em] font-semibold">AI Stylist Pick</span>
            </div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#8A8781] font-medium">
              {new Date(recommendation.created_at).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
          
          <div>
            <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">
              {recommendation.occasion} Outfit
            </h3>
            <WeatherBadge weather={recommendation.weather_snapshot} />
          </div>
        </div>
        
        {onDelete && (
          <button
            onClick={() => onDelete(recommendation.id)}
            disabled={isDeleting}
            className="flex items-center justify-center gap-2 px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] font-medium text-red-800 bg-red-500/10 hover:bg-red-500/20 border border-red-700/30 rounded-none transition-colors disabled:opacity-50 cursor-pointer self-start sm:self-auto"
            aria-label="Delete recommendation"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">{isDeleting ? "Removing..." : "Remove"}</span>
          </button>
        )}
      </div>

      <div className="p-4 sm:p-6 md:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {renderItem(recommendation.top_item, "Topwear")}
          {renderItem(recommendation.bottom_item, "Bottomwear")}
          {renderItem(recommendation.footwear_item, "Footwear")}
        </div>

        {/* ── Feedback Controls ── */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3">
          {ratingState === "IDLE" ? (
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button 
                onClick={() => handleRate("LOVE")}
                className="flex items-center gap-2 px-4 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors text-[11px] uppercase tracking-[0.16em] font-medium text-[#101010] cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5" /> Love It
              </button>
              <button 
                onClick={() => handleRate("LIKE")}
                className="flex items-center gap-2 px-4 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors text-[11px] uppercase tracking-[0.16em] font-medium text-[#101010] cursor-pointer"
              >
                <ThumbsUp className="w-3.5 h-3.5" /> Like It
              </button>
              <button 
                onClick={() => handleRate("NEUTRAL")}
                className="flex items-center gap-2 px-4 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors text-[11px] uppercase tracking-[0.16em] font-medium text-[#101010] cursor-pointer"
              >
                <span className="text-sm leading-none">😐</span> Neutral
              </button>
              <button 
                onClick={() => handleRate("DISLIKE")}
                className="flex items-center gap-2 px-4 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-red-800 hover:bg-red-800 hover:text-[#EFEDE8] transition-colors text-[11px] uppercase tracking-[0.16em] font-medium text-[#101010] cursor-pointer"
              >
                <ThumbsDown className="w-3.5 h-3.5" /> Not My Style
              </button>
            </div>
          ) : (
            <m.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-4 bg-[#E4E1DC] px-6 py-3 rounded-none border border-[rgba(16,16,16,0.14)]"
            >
              <span className="text-[11px] uppercase tracking-[0.16em] font-medium text-[#101010]">
                {ratingState === "PENDING_UNDO" ? "Feedback recorded." : "Thanks for your feedback!"}
              </span>
              
              {ratingState === "PENDING_UNDO" && (
                <button 
                  onClick={handleUndo}
                  className="text-[10px] font-bold text-[#101010] underline underline-offset-4 uppercase tracking-[0.18em] cursor-pointer"
                >
                  Undo
                </button>
              )}
            </m.div>
          )}
        </div>

        <div className="mt-8 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 lg:p-8">
          <div className="flex items-start gap-3 sm:gap-4 lg:gap-6">
            <div className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 rounded-none bg-[#101010] text-[#EFEDE8] flex items-center justify-center">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#101010] mb-2">Stylist Reasoning</h4>
              <p className="text-sm text-[#4A4741] leading-relaxed max-w-4xl">
                {recommendation.ai_explanation}
              </p>
            </div>
          </div>
        </div>

        {recommendation.scores && (
          <div className="mt-6">
            <OutfitIntelligencePanel outfit={recommendation} />
          </div>
        )}
      </div>
    </m.div>
  );
}
