"use client";

import { useShoppingIntelligence } from "@/hooks/use-shopping-intelligence";
import { m } from "framer-motion";
import { fadeUp, staggerContainer as stagger } from "@/lib/animations";
import { ShoppingBag, Target, Unlock, TrendingUp, Sparkles, Shirt, Layers, CloudSun, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { ShoppingOpportunity } from "@/types/shopping-intelligence";
import { WidgetErrorBoundary } from "@/components/error-boundaries";

function getCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes('top')) return <Shirt className="w-8 h-8 text-[#4A4741]" />;
  if (c.includes('bottom')) return <Layers className="w-8 h-8 text-[#4A4741]" />;
  if (c.includes('footwear')) return <span className="text-3xl">👟</span>;
  if (c.includes('outerwear')) return <Shirt className="w-8 h-8 text-[#4A4741]" />;
  return <ShoppingBag className="w-8 h-8 text-[#4A4741]" />;
}

function OpportunityTypeBadge({ type }: { type: string }) {
  let config = { icon: Target, label: "Unknown", color: "text-[#4A4741] bg-[#E4E1DC] border-[rgba(16,16,16,0.14)]" };
  
  if (type === "essential_gap") config = { icon: AlertTriangle, label: "Essential Gap", color: "text-red-800 bg-red-500/10 border-red-700/30" };
  else if (type === "high_outfit_unlock") config = { icon: Unlock, label: "High Unlock Potential", color: "text-emerald-800 bg-emerald-500/10 border-emerald-700/30" };
  else if (type === "high_wardrobe_health_improvement") config = { icon: TrendingUp, label: "Health Enhancement", color: "text-[#101010] bg-[#DCD9D3] border-[rgba(16,16,16,0.2)]" };
  else if (type === "seasonal_need") config = { icon: CloudSun, label: "Seasonal Need", color: "text-amber-800 bg-amber-500/10 border-amber-700/30" };
  else if (type === "style_upgrade") config = { icon: Sparkles, label: "Style Enhancement", color: "text-[#101010] bg-[#E4E1DC] border-[rgba(16,16,16,0.14)]" };

  const Icon = config.icon;
  
  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-none border text-[10px] font-medium tracking-[0.18em] uppercase ${config.color}`}>
      <Icon className="w-3 h-3" />
      {config.label}
    </div>
  );
}

function ShoppingOpportunityCard({ opp }: { opp: ShoppingOpportunity }) {
  return (
    <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 hover:border-[#101010] transition-colors">
      {/* HEADER: AI Badge & Priority */}
      <div className="flex flex-wrap justify-between items-start gap-2 sm:gap-3 mb-5 sm:mb-6">
        <OpportunityTypeBadge type={opp.opportunity_type} />
        <div className="flex items-center gap-1.5 bg-[#101010] text-[#EFEDE8] px-3 py-1 rounded-none text-[10px] uppercase tracking-[0.18em] font-medium shrink-0">
          <Sparkles className="w-3 h-3" />
          AI Style Pick
        </div>
      </div>

      {/* ITEM VISUALIZATION */}
      <div className="flex items-center gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center shrink-0">
          {getCategoryIcon(opp.category)}
        </div>
        <div className="min-w-0">
          <h3 className="text-lg sm:text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-2 truncate">{opp.item_name}</h3>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="text-xs uppercase tracking-[0.16em] text-[#8A8781]">{opp.category}</span>
            <div className="flex items-center gap-1.5 text-sm text-[#4A4741]">
              <span className="w-3 h-3 rounded-full border border-[rgba(16,16,16,0.2)] shrink-0" style={{ backgroundColor: opp.color.toLowerCase() }}></span>
              {opp.color}
            </div>
          </div>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 flex flex-col items-center justify-center text-center">
          <div className="text-2xl font-extrabold text-[#101010] mb-1">{opp.roi_score}</div>
          <div className="text-[10px] text-[#8A8781] uppercase tracking-[0.18em] font-medium">ROI Score</div>
        </div>
        <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 flex flex-col items-center justify-center text-center">
          <div className="text-2xl font-extrabold text-[#101010] mb-1">+{opp.outfits_unlocked}</div>
          <div className="text-[10px] text-[#8A8781] uppercase tracking-[0.18em] font-medium">Outfits</div>
        </div>
        <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 flex flex-col items-center justify-center text-center">
          <div className="text-2xl font-extrabold text-[#101010] mb-1">{opp.style_compatibility}%</div>
          <div className="text-[10px] text-[#8A8781] uppercase tracking-[0.18em] font-medium">Style Match</div>
        </div>
      </div>

      {/* PURCHASE JUSTIFICATION */}
      <div className="space-y-4 border-t border-[rgba(16,16,16,0.14)] pt-6">
        <div>
          <h4 className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#101010] mb-1">Why This Item?</h4>
          <p className="text-sm text-[#4A4741] leading-relaxed">{opp.why_this_item}</p>
        </div>
        <div>
          <h4 className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#101010] mb-1">Expected Impact</h4>
          <p className="text-sm text-[#4A4741] leading-relaxed">{opp.expected_impact}</p>
        </div>
      </div>
    </div>
  );
}

export default function ShoppingIntelligenceClient() {
  const { opportunitiesQuery } = useShoppingIntelligence();

  if (opportunitiesQuery.isLoading) {
    return (
      <div className="space-y-8">
        <div className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-5 sm:p-8 md:p-10">
          <div className="h-8 w-44 sm:w-56 mb-3 rounded-none skeleton-shimmer" />
          <div className="h-4 w-full max-w-sm sm:w-96 rounded-none skeleton-shimmer" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-none skeleton-shimmer" />
                <div className="h-4 w-32 rounded-none skeleton-shimmer" />
              </div>
              <div className="space-y-3">
                <div className="h-3 w-full rounded-none skeleton-shimmer" />
                <div className="h-3 w-4/5 rounded-none skeleton-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const oppsRes = opportunitiesQuery.data?.data;

  // Empty state protection
  if (!oppsRes || oppsRes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-2">
          <ShoppingBag className="w-8 h-8 text-[#101010]" />
        </div>
        <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">No Recommendations Yet</h2>
        <p className="text-[#4A4741] max-w-md">
          We need more wardrobe items to calculate meaningful ROI and outfit unlocks. Start digitizing your closet first!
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
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="text-[10px] font-medium tracking-[0.22em] uppercase">Strategic Wardrobe Growth</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">Shopping Intelligence</h1>
          <p className="text-sm sm:text-base md:text-lg text-[#4A4741] max-w-2xl">
            Don&apos;t just buy clothes. Make strategic investments that mathematically unlock new outfits and improve your wardrobe health.
          </p>
        </div>
      </m.div>

      {/* TOP OPPORTUNITY (HERO) */}
      <m.div variants={fadeUp}>
        <WidgetErrorBoundary widgetName="ShoppingOpportunityCard (Hero)" route="/shopping-intelligence">
          <ShoppingOpportunityCard opp={oppsRes[0]} />
        </WidgetErrorBoundary>
      </m.div>

      {/* SECONDARY OPPORTUNITIES GRID */}
      {oppsRes.length > 1 && (
        <m.div variants={stagger} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {oppsRes.slice(1, 3).map((opp, idx) => (
            <m.div key={idx} variants={fadeUp}>
              <WidgetErrorBoundary widgetName={`ShoppingOpportunityCard (${idx + 1})`} route="/shopping-intelligence">
                <ShoppingOpportunityCard opp={opp} />
              </WidgetErrorBoundary>
            </m.div>
          ))}
        </m.div>
      )}

    </m.div>
  );
}
