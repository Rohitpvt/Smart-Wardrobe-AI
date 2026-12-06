"use client";

import { useWearTracking } from "@/hooks/use-wear-tracking";
import { m } from "framer-motion";
import { fadeUp, staggerContainer as stagger } from "@/lib/animations";
import { getImageUrl } from "@/lib/image-url";
import { History, AlertTriangle, TrendingDown, TrendingUp, Calendar as CalendarIcon, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { format, parseISO, subDays } from "date-fns";
import { WearGroup, HeatmapData, RepetitionWarning, CostPerWearMetric } from "@/types/wear-tracking";

// SUBCOMPONENTS

function WearTimelineCard({ group }: { group: WearGroup }) {
  return (
    <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors rounded-none p-4 sm:p-6">
      <div className="flex flex-wrap justify-between items-start gap-3 mb-4 sm:mb-6 border-b border-[rgba(16,16,16,0.14)] pb-4">
        <div>
          <h3 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010]">
            {format(parseISO(group.worn_at), "EEEE, MMMM do")}
          </h3>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A8781] mt-1">
            {format(parseISO(group.worn_at), "h:mm a")} • {group.source_type.replace('_', ' ')}
          </p>
        </div>
        {group.occasion && (
          <div className="px-3 py-1 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none text-[10px] font-medium text-[#101010] uppercase tracking-[0.18em]">
            {group.occasion}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4">
        {group.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-2 pr-4">
            <div className="w-12 h-12 rounded-none bg-[#DCD9D3] relative overflow-hidden flex-shrink-0">
              {getImageUrl(item.image_url) ? (
                <Image 
                  src={getImageUrl(item.image_url) as string} alt={item.name} fill className="object-cover" unoptimized />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] uppercase tracking-[0.14em] text-[#8A8781]">Item</div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-[#101010]">{item.name}</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#8A8781]">{item.category}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UsageHeatmap({ data }: { data: HeatmapData[] }) {
  const days = 90;
  const today = new Date();
  
  const mapData = new Map(data.map(d => [d.date.split('T')[0], d.count]));
  
  const boxes = Array.from({ length: days }).map((_, i) => {
    const d = subDays(today, days - 1 - i);
    const dateStr = format(d, "yyyy-MM-dd");
    const count = mapData.get(dateStr) || 0;
    return { date: dateStr, count };
  });

  return (
    <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-[#101010]" />
          Wear Activity (90 Days)
        </h3>
      </div>
      
      <div className="flex gap-1 overflow-x-auto pb-2">
        <div className="grid grid-rows-7 grid-flow-col gap-1">
          {boxes.map((box, i) => {
            let color = "bg-[#E4E1DC]";
            if (box.count === 1) color = "bg-[#101010]/30";
            else if (box.count === 2) color = "bg-[#101010]/60";
            else if (box.count >= 3) color = "bg-[#101010]";
            
            return (
              <div 
                key={i} 
                className={`w-3 h-3 rounded-none ${color} transition-colors hover:border hover:border-[#101010]`}
                title={`${box.date}: ${box.count} items worn`}
              />
            )
          })}
        </div>
      </div>
    </div>
  );
}

function CostPerWearList({ items, title, icon: Icon, colorClass }: { items: CostPerWearMetric[], title: string, icon: any, colorClass: string }) {
  if (!items.length) return null;
  return (
    <div className="space-y-4">
      <h4 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] flex items-center gap-2">
        <Icon className={`w-4 h-4 ${colorClass}`} />
        {title}
      </h4>
      <div className="space-y-2.5">
        {items.map(item => (
          <div key={item.item_id} className="flex justify-between items-center gap-2 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#101010] truncate">{item.name}</p>
              <p className="text-[11px] text-[#8A8781]">{item.worn_count} wears</p>
            </div>
            <div className={`text-sm font-bold shrink-0 ${colorClass}`}>
              ${item.cpw.toFixed(2)}/wear
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OutfitHistoryClient() {
  const { historyQuery, analyticsQuery, repetitionQuery } = useWearTracking();

  const isLoading = historyQuery.isLoading || analyticsQuery.isLoading || repetitionQuery.isLoading;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-5 sm:p-8 md:p-10">
          <div className="h-8 w-44 sm:w-56 mb-3 rounded-none skeleton-shimmer" />
          <div className="h-4 w-full max-w-xs sm:w-80 rounded-none skeleton-shimmer" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-5">
              <div className="h-7 w-20 rounded-none skeleton-shimmer mb-2" />
              <div className="h-3 w-24 rounded-none skeleton-shimmer" />
            </div>
          ))}
        </div>
        <div className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] overflow-hidden">
          <div className="flex gap-4 p-4 border-b border-[rgba(16,16,16,0.14)]">
            {[...Array(5)].map((_, i) => <div key={i} className="h-3 flex-1 rounded-none skeleton-shimmer" />)}
          </div>
          {[...Array(6)].map((_, r) => (
            <div key={r} className="flex gap-4 p-4 border-b border-[rgba(16,16,16,0.08)] last:border-0">
              {[...Array(5)].map((_, c) => <div key={c} className="h-3 flex-1 rounded-none skeleton-shimmer" />)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const history = historyQuery.data?.data || [];
  const analytics = analyticsQuery.data?.data;
  const repetition = repetitionQuery.data?.data;

  if (!history.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-2">
          <History className="w-8 h-8 text-[#101010]" />
        </div>
        <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">No History Available</h2>
        <p className="text-[#4A4741] max-w-md">
          Start wearing outfits and logging them to unlock historical insights, cost-per-wear tracking, and repetition analytics.
        </p>
        <Link 
          href="/daily-stylist"
          className="px-7 py-4 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
        >
          Get Dressed
        </Link>
      </div>
    );
  }

  return (
    <m.div initial="hidden" animate="visible" variants={stagger} className="max-w-7xl mx-auto space-y-8 pb-16">
      
      {/* HEADER */}
      <m.div variants={fadeUp} className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[rgba(16,16,16,0.14)] pb-6">
        <div>
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#101010] mb-6">
            <History className="w-3.5 h-3.5" />
            <span className="text-[10px] font-medium tracking-[0.22em] uppercase">Behavioral Record</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">Outfit History</h1>
          <p className="text-sm sm:text-base md:text-lg text-[#4A4741] max-w-2xl">
            A chronological timeline of your style behavior. Review your usage patterns, discover cost-per-wear metrics, and avoid over-rotation.
          </p>
        </div>
      </m.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COL: TIMELINE */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <m.div variants={fadeUp} className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Timeline</h2>
            <span className="px-2.5 py-1 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[10px] uppercase tracking-[0.18em] text-[#4A4741] font-medium">{history.length} recent</span>
          </m.div>

          <div className="space-y-4">
            {history.map((group) => (
              <m.div key={group.wear_group_id} variants={fadeUp}>
                <WearTimelineCard group={group} />
              </m.div>
            ))}
          </div>
        </div>

        {/* RIGHT COL: INSIGHTS & ANALYTICS */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          
          <m.div variants={fadeUp}>
            <UsageHeatmap data={analytics?.heatmap || []} />
          </m.div>

          {repetition?.repetition_warnings && repetition.repetition_warnings.length > 0 && (
            <m.div variants={fadeUp} className="bg-[#DCD9D3] border border-[rgba(16,16,16,0.2)] rounded-none p-4 sm:p-6">
              <h3 className="text-[10px] font-medium text-red-800 uppercase tracking-[0.22em] mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Over-rotation Warnings
              </h3>
              <div className="space-y-4">
                {repetition.repetition_warnings.map((warn: RepetitionWarning, i: number) => (
                  <div key={i} className="flex gap-3 pb-3 border-b border-[rgba(16,16,16,0.14)] last:border-0 last:pb-0">
                    <div className="w-10 h-10 rounded-none bg-[#E4E1DC] relative overflow-hidden flex-shrink-0 border border-[rgba(16,16,16,0.14)]">
                      {warn.image_url && <Image src={warn.image_url} alt="Item" fill className="object-cover" unoptimized />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#101010]">{warn.item_name}</p>
                      <p className="text-xs text-red-800">{warn.warning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </m.div>
          )}

          {repetition?.cost_per_wear && (
            <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
              <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-6 flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#101010]" />
                Cost Per Wear
              </h3>
              
              <div className="space-y-6">
                <CostPerWearList 
                  items={repetition.cost_per_wear.best_value} 
                  title="Best Value (Lowest CPW)" 
                  icon={TrendingDown} 
                  colorClass="text-emerald-800" 
                />
                
                <CostPerWearList 
                  items={repetition.cost_per_wear.worst_value} 
                  title="Worst Value (Highest CPW)" 
                  icon={TrendingUp} 
                  colorClass="text-red-800" 
                />
              </div>
            </m.div>
          )}

        </div>

      </div>

    </m.div>
  );
}
