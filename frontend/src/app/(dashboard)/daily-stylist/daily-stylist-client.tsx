"use client";

import { RecommendationExplanationCard } from "@/components/recommendations/RecommendationExplanationCard";
import { getImageUrl } from "@/lib/image-url";
import { useDailyStylist } from "@/hooks/use-daily-stylist";
import { m } from "framer-motion";
import { fadeUp, staggerContainer as stagger } from "@/lib/animations";
import { Flame, Sun, CloudRain, Cloud, Lightbulb, Target, Sparkles, Shirt } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

function WeatherIcon({ condition, temp }: { condition: string | null, temp: number | null }) {
  if (!condition) return <Cloud className="w-6 h-6 text-[#4A4741]" />;
  const c = condition.toLowerCase();
  if (c.includes('rain')) return <CloudRain className="w-6 h-6 text-[#101010]" />;
  if (c.includes('cloud')) return <Cloud className="w-6 h-6 text-[#4A4741]" />;
  if (temp && temp > 25) return <Sun className="w-6 h-6 text-[#101010]" />;
  return <Sun className="w-6 h-6 text-[#101010]" />;
}

export default function DailyStylistClient() {
  const { briefQuery } = useDailyStylist();

  if (briefQuery.isLoading) {
    return (
      <div className="space-y-8">
        <div className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-5 sm:p-8 md:p-10">
          <div className="h-8 w-44 sm:w-56 mb-3 rounded-none skeleton-shimmer" />
          <div className="h-4 w-full max-w-xs sm:w-80 rounded-none skeleton-shimmer" />
        </div>
        <div className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-6 h-64">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-none skeleton-shimmer" />
            <div className="h-4 w-32 rounded-none skeleton-shimmer" />
          </div>
          <div className="space-y-3">
            <div className="h-3 w-full rounded-none skeleton-shimmer" />
            <div className="h-3 w-5/6 rounded-none skeleton-shimmer" />
            <div className="h-3 w-4/6 rounded-none skeleton-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  const res = briefQuery.data;

  if (res && !res.success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-2">
          <Shirt className="w-8 h-8 text-[#101010]" />
        </div>
        <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Let&apos;s Build Your Wardrobe</h2>
        <p className="text-[#4A4741] max-w-md">
          {res.message || "We need a few more wardrobe items before creating highly personalized daily briefings."}
        </p>
        <Link 
          href="/wardrobe/upload"
          className="px-7 py-4 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
        >
          Add Clothing Items
        </Link>
      </div>
    );
  }

  const brief = res?.brief;
  if (!brief) return null;

  const { recommended_outfit, weather, style_tip, daily_insight, confidence, consecutive_days } = brief;

  return (
    <m.div initial="hidden" animate="visible" variants={stagger} className="max-w-6xl mx-auto space-y-8 pb-16">
      
      {/* HEADER */}
      <m.div variants={fadeUp} className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 border-b border-[rgba(16,16,16,0.14)] pb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">Today&apos;s Brief</h1>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A8781] font-medium">
            {new Date(brief.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] px-4 py-2.5 rounded-none flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#101010]" />
            <span className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#101010]">{consecutive_days} Day Streak</span>
          </div>
          <div className="bg-[#101010] text-[#EFEDE8] px-4 py-2.5 rounded-none flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span className="text-[11px] uppercase tracking-[0.18em] font-bold">{confidence}% Match</span>
          </div>
        </div>
      </m.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COL: THE OUTFIT */}
        <div className="lg:col-span-7 space-y-6">
          <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 md:p-8">
            <h2 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-6 flex items-center gap-2">
              <Shirt className="w-5 h-5 text-[#101010]" />
              Recommended Outfit
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[recommended_outfit?.top, recommended_outfit?.bottom, recommended_outfit?.shoes].filter(Boolean).map((item, idx) => (
                <div key={idx} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden group/item hover:border-[#101010] transition-colors">
                  <div className="aspect-square relative bg-[#E4E1DC]">
                    {item?.image_url ? (
                      getImageUrl(item.image_url) ? (
                        <Image 
                          src={getImageUrl(item.image_url) as string} 
                          alt={item?.name || "Item"} 
                          fill 
                          className="object-cover group-hover/item:scale-105 transition-transform duration-500"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#E4E1DC]"><Shirt className="w-1/2 h-1/2 text-[#8A8781]"/></div>
                      )
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Shirt className="w-8 h-8 text-[#8A8781]" />
                      </div>
                    )}
                  </div>
                  <div className="p-3 border-t border-[rgba(16,16,16,0.14)]">
                    <p className="text-sm font-medium text-[#101010] truncate">{item?.name || "Clothing Item"}</p>
                  </div>
                </div>
              ))}
              {recommended_outfit?.outerwear && (
                <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden group/item hover:border-[#101010] transition-colors">
                  <div className="aspect-square relative bg-[#E4E1DC]">
                    {recommended_outfit.outerwear.image_url && (
                      <Image 
                        src={recommended_outfit.outerwear.image_url} 
                        alt={recommended_outfit.outerwear.name} 
                        fill 
                        className="object-cover group-hover/item:scale-105 transition-transform duration-500"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="p-3 border-t border-[rgba(16,16,16,0.14)]">
                    <p className="text-sm font-medium text-[#101010] truncate">{recommended_outfit.outerwear.name}</p>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781] mt-0.5">Outerwear</p>
                  </div>
                </div>
              )}
            </div>
          </m.div>
        </div>

        {/* RIGHT COL: CONTEXT & TIPS */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* WEATHER CARD */}
          <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
            <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-4">Weather Context</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center">
                <WeatherIcon condition={weather.condition} temp={weather.temperature} />
              </div>
              <div>
                <div className="text-3xl font-extrabold tracking-[-0.03em] text-[#101010]">
                  {weather.temperature !== null ? `${Math.round(weather.temperature)}°` : '--'}
                </div>
                <div className="text-[#4A4741] text-sm capitalize">{weather.condition || "Unknown"}</div>
              </div>
            </div>
            <p className="text-sm text-[#4A4741] leading-relaxed bg-[#E4E1DC] p-3.5 rounded-none border border-[rgba(16,16,16,0.14)]">
              {weather.notes}
            </p>
          </m.div>

          {/* STYLE TIP CARD */}
          <m.div variants={fadeUp} className="bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
            <h3 className="text-[10px] font-medium text-[#101010] uppercase tracking-[0.22em] mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4" />
              Styling Tip
            </h3>
            <p className="text-[#101010] font-medium leading-relaxed">
              {style_tip}
            </p>
          </m.div>

          {/* INSIGHT CARD */}
          <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
            <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-[#101010]" />
              Daily Insight
            </h3>
            <p className="text-[#4A4741] text-sm leading-relaxed">
              {daily_insight}
            </p>
          </m.div>

        </div>

      </div>

    </m.div>
  );
}
