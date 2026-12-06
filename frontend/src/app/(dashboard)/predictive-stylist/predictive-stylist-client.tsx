"use client";

import { usePredictiveStylist } from "@/hooks/use-predictive-stylist";
import { getImageUrl } from "@/lib/image-url";
import { m } from "framer-motion";
import { fadeUp, staggerContainer as stagger } from "@/lib/animations";
import { Telescope, Sparkles, TrendingUp, AlertTriangle, Layers, Shirt, Unlock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PredictiveInsight, UtilizationHeatmapData } from "@/types/predictive-stylist";
import { WidgetErrorBoundary } from "@/components/error-boundaries";

// Helpers
function getInsightIcon(type: string) {
  switch (type) {
    case 'underutilized_value': return <Sparkles className="w-5 h-5 text-[#101010]" />;
    case 'neglected_items': return <AlertTriangle className="w-5 h-5 text-[#101010]" />;
    case 'wardrobe_gap': return <Layers className="w-5 h-5 text-[#101010]" />;
    case 'rotation_risk': return <TrendingUp className="w-5 h-5 text-[#101010]" />;
    case 'outfit_unlock': return <Unlock className="w-5 h-5 text-[#101010]" />;
    default: return <Telescope className="w-5 h-5 text-[#101010]" />;
  }
}

// Subcomponents
function PredictiveInsightCard({ insight }: { insight: PredictiveInsight }) {
  return (
    <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 md:p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-none bg-[#E4E1DC] flex items-center justify-center border border-[rgba(16,16,16,0.14)]">
          {getInsightIcon(insight.type)}
        </div>
        <div>
          <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em]">Top Priority Insight</h3>
          <p className="text-[#101010] font-semibold capitalize">{insight.type.replace('_', ' ')}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <p className="text-xl md:text-2xl font-extrabold uppercase tracking-[-0.02em] text-[#101010] leading-tight mb-2">
            {insight.insight}
          </p>
          <p className="text-[#101010] font-medium text-sm">
            Why it matters: <span className="text-[#4A4741] font-normal">{insight.why_it_matters}</span>
          </p>
        </div>

        {insight.image_url && (
          <div className="flex items-center gap-4 p-4 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]">
            <div className="w-16 h-16 rounded-none bg-[#DCD9D3] relative overflow-hidden flex-shrink-0 border border-[rgba(16,16,16,0.14)]">
              {getImageUrl(insight.image_url) ? (
                <Image src={getImageUrl(insight.image_url) as string} alt={insight.item_name || 'Item'} fill className="object-cover" unoptimized />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#E4E1DC]"><Shirt className="w-1/2 h-1/2 text-[#8A8781]"/></div>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-[#101010]">{insight.item_name}</p>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">{insight.category}</p>
            </div>
          </div>
        )}

        <div className="bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] rounded-none p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#101010] font-semibold flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#101010]"></span>
            Recommended Action
          </p>
          <p className="text-sm text-[#4A4741] mt-1.5 pl-3.5">
            {insight.recommended_action}
          </p>
        </div>
      </div>
    </div>
  );
}

function SecondaryInsightList({ insights }: { insights: PredictiveInsight[] }) {
  if (!insights.length) return null;
  return (
    <div className="space-y-4">
      {insights.map((insight, idx) => (
        <div key={idx} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-5 flex gap-3 sm:gap-4 hover:border-[#101010] transition-colors">
          <div className="mt-1 shrink-0">
            {getInsightIcon(insight.type)}
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold text-[#101010] mb-1">{insight.insight}</p>
            <p className="text-sm text-[#4A4741] mb-3">{insight.why_it_matters}</p>
            <div className="inline-flex flex-wrap items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] font-medium px-3 py-1.5 rounded-none bg-[#E4E1DC] text-[#101010] border border-[rgba(16,16,16,0.14)]">
              Action: {insight.recommended_action}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function UtilizationHeatmap({ data }: { data: UtilizationHeatmapData[] }) {
  if (!data || data.length === 0) return <div className="text-[#8A8781] text-sm p-4">No data available</div>;
  
  const maxWorn = Math.max(...(data || []).map(d => d.avg_worn || 0), 1);

  return (
    <div className="space-y-4 mt-2">
      {data.map((row, idx) => (
        <div key={idx}>
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-[#101010] font-medium capitalize">{row.category}</span>
            <span className="text-[#8A8781]">Avg {row.avg_worn.toFixed(1)} wears</span>
          </div>
          <div className="h-2 w-full bg-[#E4E1DC] rounded-none overflow-hidden border border-[rgba(16,16,16,0.14)]">
            <div 
              className="h-full rounded-none bg-[#101010]"
              style={{ width: `${(row.avg_worn / maxWorn) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PredictiveStylistClient() {
  const { insightsQuery, opportunitiesQuery, forecastQuery } = usePredictiveStylist();

  const isLoading = insightsQuery.isLoading || opportunitiesQuery.isLoading || forecastQuery.isLoading;

  if (isLoading) {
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

  const insightsRes = insightsQuery.data?.data;
  const oppsRes = opportunitiesQuery.data?.data;
  const forecastRes = forecastQuery.data?.data;

  // Empty state check
  if (!insightsRes?.top_priority_insight && (!oppsRes?.gaps.length && !oppsRes?.unlocks.length)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-2">
          <Telescope className="w-8 h-8 text-[#101010]" />
        </div>
        <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Insufficient Data for Predictions</h2>
        <p className="text-[#4A4741] max-w-md">
          We need a more established wardrobe and more outfit interactions before the AI can accurately forecast issues and surface hidden value.
        </p>
        <Link 
          href="/wardrobe"
          className="px-7 py-4 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] rounded-none text-[11px] uppercase tracking-[0.18em] font-medium transition-colors"
        >
          Manage Wardrobe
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
            <Telescope className="w-3.5 h-3.5" />
            <span className="text-[10px] font-medium tracking-[0.22em] uppercase">Forward-Looking Intelligence</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">Predictive Stylist</h1>
          <p className="text-sm sm:text-base md:text-lg text-[#4A4741] max-w-2xl">
            Anticipate wardrobe issues, identify hidden value, and discover exactly what you need to unlock new outfit combinations.
          </p>
        </div>
      </m.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COL: PRIMARY INSIGHTS */}
        <div className="lg:col-span-8 space-y-8">
          {insightsRes?.top_priority_insight && (
            <m.div variants={fadeUp}>
              <WidgetErrorBoundary widgetName="PredictiveInsightCard" route="/predictive-stylist">
                <PredictiveInsightCard insight={insightsRes.top_priority_insight} />
              </WidgetErrorBoundary>
            </m.div>
          )}

          {insightsRes?.all_insights && insightsRes.all_insights.length > 1 && (
            <m.div variants={fadeUp} className="space-y-4">
              <h3 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-4">Other Opportunities</h3>
              <WidgetErrorBoundary widgetName="SecondaryInsightList" route="/predictive-stylist">
                <SecondaryInsightList insights={(insightsRes?.all_insights || []).slice(1)} />
              </WidgetErrorBoundary>
            </m.div>
          )}
        </div>

        {/* RIGHT COL: FORECAST & HEATMAP */}
        <div className="lg:col-span-4 space-y-6">
          
          <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
            <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#101010]" />
              Utilization Spread
            </h3>
            <WidgetErrorBoundary widgetName="UtilizationHeatmap" route="/predictive-stylist">
              <UtilizationHeatmap data={forecastRes?.heatmap_data || []} />
            </WidgetErrorBoundary>
          </m.div>

          {oppsRes?.gaps && oppsRes.gaps.length > 0 && (
            <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
              <WidgetErrorBoundary widgetName="WardrobeGaps" route="/predictive-stylist">
                <h3 className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-4">Wardrobe Gaps</h3>
                <div className="space-y-4">
                  {(oppsRes?.gaps || []).slice(0, 2).map((gap, i) => (
                    <div key={i} className="pb-4 border-b border-[rgba(16,16,16,0.14)] last:border-0 last:pb-0">
                      <p className="text-sm font-medium text-[#101010] mb-1">{gap.insight}</p>
                      <p className="text-xs text-[#4A4741]">Action: {gap.recommended_action}</p>
                    </div>
                  ))}
                </div>
              </WidgetErrorBoundary>
            </m.div>
          )}

          {oppsRes?.unlocks && oppsRes.unlocks.length > 0 && (
            <m.div variants={fadeUp} className="bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
              <WidgetErrorBoundary widgetName="OutfitUnlocks" route="/predictive-stylist">
                <h3 className="text-[10px] font-medium text-[#101010] uppercase tracking-[0.22em] mb-4 flex items-center gap-2">
                  <Unlock className="w-4 h-4" />
                  Outfit Unlocks
                </h3>
                <div className="space-y-4">
                  {(oppsRes?.unlocks || []).slice(0, 2).map((unlock, i) => (
                    <div key={i} className="pb-4 border-b border-[rgba(16,16,16,0.14)] last:border-0 last:pb-0">
                      <p className="text-sm font-semibold text-[#101010] mb-1">{unlock.insight}</p>
                      <p className="text-xs text-[#4A4741] leading-relaxed">{unlock.why_it_matters}</p>
                    </div>
                  ))}
                </div>
              </WidgetErrorBoundary>
            </m.div>
          )}

        </div>

      </div>

    </m.div>
  );
}
