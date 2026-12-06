"use client";

import { useDailyStylist } from "@/hooks/use-daily-stylist";
import { m } from "framer-motion";
import { CalendarDays, ArrowRight, Loader2, Shirt } from "lucide-react";
import { getImageUrl } from "@/lib/image-url";
import Image from "next/image";
import Link from "next/link";
import { fadeUp } from "@/lib/animations";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { WidgetSkeleton } from "@/components/ui/skeleton-loaders";

export function DailyStylistWidget() {
  const { briefQuery } = useDailyStylist();

  if (briefQuery.isLoading) {
    return (
      <GlassPanel className="p-6 h-full">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010] flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#101010]" />
            Daily Stylist
          </h2>
        </div>
        <div className="flex items-center justify-center py-6">
          <WidgetSkeleton />
        </div>
      </GlassPanel>
    );
  }

  const res = briefQuery.data;
  if (!res || !res.success || !res.brief) return null;

  const brief = res.brief;
  const top = brief?.recommended_outfit?.top;

  if (!top) return null;

  return (
    <m.div variants={fadeUp} className="relative overflow-hidden bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 sm:p-6 group">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 relative z-10">
        <div className="flex items-center gap-2 text-[#101010]">
          <CalendarDays className="w-4 h-4" />
          <h3 className="font-extrabold tracking-[0.18em] uppercase text-[11px]">Today&apos;s Style Brief</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] px-2.5 py-1 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none text-[#101010] tabular-nums">{brief.confidence}% Match</span>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 relative z-10">
        <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] relative overflow-hidden flex-shrink-0">
          {getImageUrl(top.image_url) ? (
            <Image 
              src={getImageUrl(top.image_url) as string} 
              alt={top.name} 
              fill 
              className="object-cover"
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Shirt className="w-6 h-6 text-[#8A8781]" />
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm text-[#4A4741] line-clamp-2 leading-relaxed tabular-nums">
            {brief.weather.temperature !== null ? `${Math.round(brief.weather.temperature)}° • ` : ''} 
            {brief.style_tip}
          </p>
        </div>
        
        <Link 
          href="/daily-stylist"
          className="w-10 h-10 rounded-none bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] flex items-center justify-center transition-colors shrink-0"
        >
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </m.div>
  );
}
