"use client";

import React from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { TasteProfileResponse } from "@/types/dashboard";
import { User, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface TasteProfileCardProps {
  data: TasteProfileResponse;
}

export function TasteProfileCard({ data }: TasteProfileCardProps) {
  // Calculate stroke dasharray for the dial ring
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (data.personalization_score / 100) * circumference;

  return (
    <GlassPanel className="p-5 sm:p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 sm:gap-8 relative overflow-hidden min-w-0">
      {/* Profile Info */}
      <div className="flex-1 min-w-0 space-y-4 z-10 text-center md:text-left">
        <div className="inline-flex items-center gap-2 bg-[#E4E1DC] text-[#101010] px-3 py-1.5 rounded-none border border-[rgba(16,16,16,0.14)]">
          <User className="w-4 h-4" />
          <span className="text-[10px] uppercase tracking-[0.18em] font-bold">Taste Profile</span>
        </div>
        
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2 break-words">
            {data.profile_name}
          </h2>
          <p className="text-sm text-[#4A4741] leading-relaxed max-w-md">
            Based on your feedback and wear history, your personal stylist has learned your unique style DNA.
          </p>
        </div>

        <div className="flex items-center justify-center md:justify-start gap-4 pt-2">
          <div className="flex items-center gap-1.5 text-xs text-[#4A4741] tabular-nums">
            <ShieldCheck className="w-4 h-4 text-[#101010]" />
            <span>Profile Confidence: <strong className="text-[#101010]">{data.confidence}%</strong></span>
          </div>
        </div>
      </div>

      {/* Personalization Score Dial */}
      <div className="relative shrink-0 w-32 h-32 flex items-center justify-center z-10 group">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {/* Background Ring */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="rgba(16,16,16,0.14)"
            strokeWidth="8"
          />
          {/* Progress Ring */}
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="transparent"
            stroke="#101010"
            strokeWidth="8"
            strokeLinecap="butt"
            className="transition-all duration-1000 ease-out"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-[#101010] tabular-nums">{data.personalization_score}</span>
          <span className="text-[9px] uppercase tracking-[0.22em] text-[#8A8781] font-bold mt-1">Score</span>
        </div>
      </div>
    </GlassPanel>
  );
}
