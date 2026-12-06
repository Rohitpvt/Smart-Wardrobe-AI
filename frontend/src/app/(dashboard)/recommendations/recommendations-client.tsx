"use client";

import { OutfitGenerator } from "@/components/recommendations/OutfitGenerator";
import { AnchorOutfitGenerator } from "@/components/recommendations/AnchorOutfitGenerator";
import { RecommendationHistory } from "@/components/recommendations/RecommendationHistory";
import { m } from "framer-motion";
import { Sparkles, CloudSun, Anchor } from "lucide-react";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { fadeUp, staggerContainer as stagger } from "@/lib/animations";

function RecommendationsClientContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("view") === "anchor" ? "anchor" : "standard";
  const [mode, setMode] = useState<"standard" | "anchor">(initialMode);

  return (
    <m.div initial="hidden" animate="visible" variants={stagger} className="max-w-7xl mx-auto space-y-10 pb-16">
      
      {/* ═══ SECTION 1: AI STYLIST HERO ═══ */}
      <m.section variants={fadeUp} className="relative rounded-none p-5 sm:p-8 md:p-14 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#101010] mb-6 sm:mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="text-[10px] font-medium tracking-[0.22em] uppercase">Personalized AI Stylist</span>
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-4 sm:mb-6 leading-[1.05]">
            Curate Your Next Look
          </h1>
          
          <p className="text-sm sm:text-base md:text-lg text-[#4A4741] leading-relaxed mb-6 sm:mb-8 max-w-2xl">
            Our styling engine analyzes your entire collection alongside live environmental data to synthesize the perfect outfit for any occasion.
          </p>

          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] font-medium text-[#4A4741] bg-[#E4E1DC] px-4 sm:px-5 py-3 rounded-none border border-[rgba(16,16,16,0.14)] text-left sm:text-center">
            <CloudSun className="w-4 h-4 text-[#101010] shrink-0" />
            <span>Recommendations are automatically calibrated to your local weather.</span>
          </div>
        </div>
      </m.section>
      
      <div className="space-y-8 sm:space-y-10">
        {/* MODE SELECTOR */}
        <m.div variants={fadeUp} className="flex justify-center">
          <div className="bg-[#E4E1DC] p-1 rounded-none border border-[rgba(16,16,16,0.14)] flex flex-col sm:flex-row items-stretch sm:items-center w-full sm:w-auto">
            <button
              onClick={() => setMode("standard")}
              className={`px-4 sm:px-6 py-3 rounded-none text-[11px] uppercase tracking-[0.18em] font-medium transition-colors cursor-pointer text-center ${
                mode === "standard"
                  ? "bg-[#101010] text-[#EFEDE8]"
                  : "text-[#4A4741] hover:text-[#101010]"
              }`}
            >
              Standard Recommendation
            </button>
            <button
              onClick={() => setMode("anchor")}
              className={`px-4 sm:px-6 py-3 rounded-none text-[11px] uppercase tracking-[0.18em] font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                mode === "anchor"
                  ? "bg-[#101010] text-[#EFEDE8]"
                  : "text-[#4A4741] hover:text-[#101010]"
              }`}
            >
              <Anchor className="w-3.5 h-3.5" /> Build Around Item
            </button>
          </div>
        </m.div>

        {/* ═══ SECTION 2: GENERATION WORKSPACE ═══ */}
        <m.section variants={fadeUp}>
          {mode === "standard" ? <OutfitGenerator /> : <AnchorOutfitGenerator />}
        </m.section>

        {/* ═══ SECTION 5: RECOMMENDATION HISTORY ═══ */}
        <m.section variants={fadeUp}>
          <RecommendationHistory />
        </m.section>
      </div>
    </m.div>
  );
}

export default function RecommendationsClient() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-[11px] uppercase tracking-[0.18em] text-[#8A8781]">Loading recommendations...</div>}>
      <RecommendationsClientContent />
    </Suspense>
  );
}
