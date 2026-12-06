"use client";

import { useStyleMemory } from "@/hooks/use-style-memory";
import { m } from "framer-motion";
import { BrainCircuit, Target, History, Sparkles } from "lucide-react";
import { fadeUp, staggerContainer as stagger } from "@/lib/animations";

function ConfidenceTierBadge({ tier, score }: { tier: string, score: number }) {
  let colorClass = "bg-[#E4E1DC] text-[#4A4741] border-[rgba(16,16,16,0.14)]";
  if (tier === "Highly Personalized Profile") colorClass = "bg-[#101010] text-[#EFEDE8] border-[#101010]";
  else if (tier === "Established Profile") colorClass = "bg-[#2E2E2E] text-[#EFEDE8] border-[#2E2E2E]";
  else if (tier === "Developing Profile") colorClass = "bg-[#DCD9D3] text-[#101010] border-[rgba(16,16,16,0.2)]";

  return (
    <div className={`px-3 sm:px-4 py-2 rounded-none border inline-flex flex-wrap items-center justify-center gap-2 text-center ${colorClass}`}>
      <BrainCircuit className="w-4 h-4 shrink-0" />
      <span className="text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] font-semibold">{tier} ({score}%)</span>
    </div>
  );
}

export default function StyleMemoryClient() {
  const { profileQuery } = useStyleMemory();

  if (profileQuery.isLoading) {
    return (
      <div className="space-y-8">
        <div className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-5 sm:p-8 md:p-10">
          <div className="h-8 w-44 sm:w-56 mb-3 rounded-none skeleton-shimmer" />
          <div className="h-4 w-full max-w-sm sm:w-96 rounded-none skeleton-shimmer" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-none skeleton-shimmer" />
                <div className="h-4 w-28 rounded-none skeleton-shimmer" />
              </div>
              <div className="space-y-3">
                <div className="h-3 w-full rounded-none skeleton-shimmer" />
                <div className="h-3 w-4/5 rounded-none skeleton-shimmer" />
                <div className="h-3 w-3/5 rounded-none skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const profile = profileQuery.data;

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4">
        <BrainCircuit className="w-12 h-12 text-[#8A8781]" />
        <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Style Memory Not Available</h2>
        <p className="text-[#4A4741] max-w-md">Interact with more outfit recommendations to begin building your Style Memory Profile.</p>
      </div>
    );
  }

  return (
    <m.div initial="hidden" animate="visible" variants={stagger} className="max-w-7xl mx-auto space-y-8 pb-16">
      
      {/* ═══ HERO HEADER ═══ */}
      <m.section variants={fadeUp} className="relative rounded-none p-5 sm:p-8 md:p-12 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 sm:gap-8">
          <div>
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#101010] mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-[10px] font-medium tracking-[0.22em] uppercase">Continuous Learning Engine</span>
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-4">
              Style Memory
            </h1>
            
            <p className="text-sm sm:text-base md:text-lg text-[#4A4741] max-w-xl">
              This workspace visualizes everything the AI has learned about your personal aesthetic based on your real-world feedback.
            </p>
          </div>

          <div className="bg-[#E4E1DC] p-4 sm:p-6 rounded-none border border-[rgba(16,16,16,0.14)] text-center space-y-3 w-full md:w-auto sm:min-w-[260px]">
            <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em]">Learning Confidence</p>
            <div className="flex justify-center">
              <ConfidenceTierBadge tier={profile.learning_tier} score={profile.confidence_score} />
            </div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#4A4741]">{profile.interaction_count} total interactions</p>
          </div>
        </div>
      </m.section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ═══ RECENTLY LEARNED FEED ═══ */}
        <m.div variants={fadeUp} className="lg:col-span-1 space-y-6">
          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-6 h-full">
            <div className="flex items-center gap-3 mb-6">
              <History className="w-5 h-5 text-[#101010]" />
              <h2 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Recently Learned</h2>
            </div>
            
            <ul className="space-y-3">
              {profile.recently_learned_insights.map((insight, idx) => (
                <li key={idx} className="flex items-start gap-3 p-4 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
                  <Target className="w-4 h-4 text-[#101010] shrink-0 mt-0.5" />
                  <span className="text-sm text-[#4A4741] leading-snug">{insight}</span>
                </li>
              ))}
              {profile.recently_learned_insights.length === 0 && (
                <li className="text-sm text-[#8A8781] text-center p-4">No recent insights available yet.</li>
              )}
            </ul>
          </div>
        </m.div>

        {/* ═══ PREFERENCES ═══ */}
        <m.div variants={fadeUp} className="lg:col-span-2 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-6">
              <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-4">Favorite Colors</h3>
              <div className="flex flex-wrap gap-2">
                {profile.favorite_colors.map(color => (
                  <div key={color} className="px-3 py-1.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-xs uppercase tracking-[0.14em] font-medium text-[#101010]">
                    {color}
                  </div>
                ))}
                {profile.favorite_colors.length === 0 && <span className="text-[#8A8781] text-sm">Learning...</span>}
              </div>
            </div>
            
            <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-6">
              <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-4">Disliked Colors</h3>
              <div className="flex flex-wrap gap-2">
                {profile.disliked_colors.map(color => (
                  <div key={color} className="px-3 py-1.5 rounded-none bg-red-500/10 border border-red-700/30 text-xs uppercase tracking-[0.14em] font-medium text-red-800">
                    {color}
                  </div>
                ))}
                {profile.disliked_colors.length === 0 && <span className="text-[#8A8781] text-sm">None identified</span>}
              </div>
            </div>
          </div>

          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-6">
            <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-4">Favorite Categories</h3>
            <div className="flex flex-wrap gap-2">
              {profile.favorite_categories.map(cat => (
                <div key={cat} className="px-3 py-1.5 rounded-none bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] text-xs uppercase tracking-[0.14em] text-[#101010] font-medium">
                  {cat}
                </div>
              ))}
              {profile.favorite_categories.length === 0 && <span className="text-[#8A8781] text-sm">Learning...</span>}
            </div>
          </div>
          
          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-1">Overall Formality Preference</h3>
              <p className="text-xs text-[#4A4741]">Based on aggregate feedback trends</p>
            </div>
            <div className="px-4 py-2 rounded-none bg-[#101010] text-[#EFEDE8] text-xs uppercase tracking-[0.18em] font-semibold self-start sm:self-auto">
              {profile.preferred_style}
            </div>
          </div>

        </m.div>
      </div>

    </m.div>
  );
}
