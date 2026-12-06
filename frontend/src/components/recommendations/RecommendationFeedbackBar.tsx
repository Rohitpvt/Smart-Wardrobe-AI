"use client";

import { ThumbsUp, Heart, ThumbsDown } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRecommendationFeedback } from "@/hooks/use-recommendations";
import { toast } from "sonner";
import { m } from "framer-motion";

interface Props {
  outfitId: string;
}

export function RecommendationFeedbackBar({ outfitId }: Props) {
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
      { id: outfitId, feedback_type: rating },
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
  }, [feedbackMutation, outfitId, updateRatingState]);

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

  return (
    <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[rgba(16,16,16,0.14)]">
      {ratingState === "IDLE" ? (
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-2.5 w-full">
          <button 
            onClick={() => handleRate("LOVE")}
            className="flex items-center gap-2 px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors text-[10px] uppercase tracking-[0.18em] font-medium text-[#101010] cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5" /> Love It
          </button>
          <button 
            onClick={() => handleRate("LIKE")}
            className="flex items-center gap-2 px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors text-[10px] uppercase tracking-[0.18em] font-medium text-[#101010] cursor-pointer"
          >
            <ThumbsUp className="w-3.5 h-3.5" /> Like It
          </button>
          <button 
            onClick={() => handleRate("NEUTRAL")}
            className="flex items-center gap-2 px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors text-[10px] uppercase tracking-[0.18em] font-medium text-[#101010] cursor-pointer"
          >
            😐 Neutral
          </button>
          <button 
            onClick={() => handleRate("DISLIKE")}
            className="flex items-center gap-2 px-3 sm:px-3.5 py-2.5 sm:py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] hover:border-red-800 hover:bg-red-800 hover:text-[#EFEDE8] transition-colors text-[10px] uppercase tracking-[0.18em] font-medium text-[#101010] cursor-pointer"
          >
            <ThumbsDown className="w-3.5 h-3.5" /> Not My Style
          </button>
        </div>
      ) : (
        <m.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center gap-4 bg-[#E4E1DC] px-4 py-2 rounded-none border border-[rgba(16,16,16,0.14)]"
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
  );
}
