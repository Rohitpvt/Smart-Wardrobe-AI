"use client";

import { DashboardSummary, DashboardTrend, RecentWardrobeItem } from "@/types/dashboard";
import { useDashboard } from "@/hooks/use-dashboard";
import { getImageUrl } from "@/lib/image-url";
import Link from "next/link";
import { PageHeaderSkeleton, StatsGridSkeleton, ChartSkeleton } from "@/components/ui/skeleton-loaders";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { m, AnimatePresence } from "framer-motion";
import { Shirt, UploadCloud, Wand2, BarChart3, Sparkles, Layers, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";

import { fadeUp, staggerContainer as stagger } from "@/lib/animations";
import { KPIStatCard } from "@/components/dashboard/KPIStatCard";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { WardrobeHealth } from "@/components/dashboard/WardrobeHealth";
import { ClosetEconomics } from "@/components/dashboard/ClosetEconomics";
import { WearAnalyticsCard } from "@/components/dashboard/WearAnalyticsCard";
import { StyleDNACard } from "@/components/dashboard/StyleDNACard";
import { RotationInsightsCard } from "@/components/dashboard/RotationInsightsCard";
import { PurchaseRecommendationsCard } from "@/components/dashboard/PurchaseRecommendationsCard";
import { TasteProfileCard } from "@/components/dashboard/TasteProfileCard";
import { PreferenceInsightsCard } from "@/components/dashboard/PreferenceInsightsCard";
import { StyleEvolutionCard } from "@/components/dashboard/StyleEvolutionCard";
import { WardrobeIntelligenceCenter } from "@/components/dashboard/intelligence/WardrobeIntelligenceCenter";
import { ContextIntelligenceSection } from "@/components/dashboard/context/ContextIntelligenceSection";
import { DailyStylistWidget } from "@/components/dashboard/DailyStylistWidget";
import { RecentOutfitHistoryWidget } from "@/components/dashboard/RecentOutfitHistoryWidget";
import { WidgetErrorBoundary } from "@/components/error-boundaries";

const DashboardCharts = dynamic(() => import("@/components/dashboard/DashboardCharts"), {
  ssr: false,
  loading: () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <GlassPanel className="p-5 sm:p-6 h-80 animate-pulse" />
      <GlassPanel className="p-5 sm:p-6 h-80 animate-pulse" />
      <GlassPanel className="p-5 sm:p-6 h-80 animate-pulse" />
      <GlassPanel className="p-5 sm:p-6 h-80 animate-pulse" />
    </div>
  ),
});

export default function DashboardClient() {
  const { dashboard, trend, intelligence, analytics, purchaseRecs, predictive, tasteProfile } = useDashboard();
  const { data, isLoading, error } = dashboard;
  const { data: trendData } = trend;
  const { data: intelData, isLoading: isIntelLoading } = intelligence;
  const { data: analyticsData } = analytics;
  const { data: purchaseRecsData } = purchaseRecs;
  const { data: predictiveData } = predictive;
  const { data: tasteProfileData } = tasteProfile;
  const [activeTab, setActiveTab] = useState<"predictive" | "personal" | "analytics">("predictive");

  /* ─── LOADING STATE ─── */
  if (isLoading) {
    return (
      <div className="space-y-8">
        <PageHeaderSkeleton />
        <StatsGridSkeleton count={4} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  /* ─── ERROR STATE ─── */
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 sm:py-24 px-5 sm:px-8 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]">
        <div className="w-16 h-16 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-4">
          <span className="text-[#101010] font-extrabold text-2xl">!</span>
        </div>
        <h3 className="text-xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">Failed to load dashboard</h3>
        <p className="text-sm text-[#4A4741] max-w-md">Please check your connection and try refreshing.</p>
      </div>
    );
  }

  /* ─── EMPTY STATE ─── */
  if (!data || data.total_items === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 sm:py-24 px-5 sm:px-8 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] relative overflow-hidden">
        <div className="w-24 h-24 mb-6 text-[#8A8781]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z" />
          </svg>
        </div>
        <h3 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">Your wardrobe is empty</h3>
        <p className="text-sm text-[#4A4741] max-w-md mb-8">Start digitizing your closet to unlock AI-powered insights and outfit recommendations.</p>
        <Link href="/wardrobe/upload" className="ds-btn-primary">
          <UploadCloud className="w-4 h-4 mr-2" />
          Upload Your First Item
        </Link>
      </div>
    );
  }

  /* ─── MAIN DASHBOARD ─── */
  const kpis = [
    { label: "Total Items", value: data.total_items, icon: Shirt, color: "text-[#101010]", bg: "bg-[#E4E1DC]" },
    { label: "Categories", value: data.categories, icon: Layers, color: "text-[#101010]", bg: "bg-[#E4E1DC]" },
    { label: "Brands", value: data.unique_brands, icon: Sparkles, color: "text-[#101010]", bg: "bg-[#E4E1DC]" },
    { label: "AI Coverage", value: `${data.health_metrics.ai_coverage_percentage}%`, icon: TrendingUp, color: "text-[#101010]", bg: "bg-[#E4E1DC]" },
  ];

  return (
    <m.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">

      {/* ═══ SECTION 1: WELCOME BANNER ═══ */}
      <m.section
        variants={fadeUp}
        className="relative overflow-hidden rounded-none p-5 sm:p-8 md:p-10 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]"
      >
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8A8781] mb-3">
              Wardrobe Overview
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">
              Welcome back.
            </h1>
            <p className="text-sm sm:text-base text-[#4A4741] max-w-xl leading-relaxed tabular-nums">
              Your wardrobe intelligence is synchronized. {data.total_items} items across {data.categories} categories are ready for AI-powered styling.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <Link href="/wardrobe/upload" className="ds-btn-primary w-full sm:w-auto justify-center">
              <UploadCloud className="w-4 h-4 mr-2" /> Upload
            </Link>
            <Link href="/recommendations" className="ds-btn-secondary w-full sm:w-auto justify-center">
              <Wand2 className="w-4 h-4 mr-2" /> Generate Outfit
            </Link>
          </div>
        </div>
      </m.section>

      {/* ═══ SECTION 1.2: DAILY STYLIST WIDGET ═══ */}
      <WidgetErrorBoundary widgetName="DailyStylistWidget" route="/dashboard">
        <DailyStylistWidget />
      </WidgetErrorBoundary>

      {/* ═══ SECTION 1.3: RECENT OUTFIT HISTORY ═══ */}
      <WidgetErrorBoundary widgetName="RecentOutfitHistoryWidget" route="/dashboard">
        <RecentOutfitHistoryWidget />
      </WidgetErrorBoundary>

      {/* ═══ SECTION 1.5: WARDROBE INTELLIGENCE CENTER (Phase 8A) ═══ */}
      <WidgetErrorBoundary widgetName="WardrobeIntelligenceCenter" route="/dashboard">
        <WardrobeIntelligenceCenter />
      </WidgetErrorBoundary>

      {/* ═══ SECTION 1.6: CONTEXT INTELLIGENCE SECTION (Phase 8B) ═══ */}
      <WidgetErrorBoundary widgetName="ContextIntelligenceSection" route="/dashboard">
        <ContextIntelligenceSection />
      </WidgetErrorBoundary>

      {/* ═══ SECTION 2: KPI CARDS ═══ */}
      <m.section variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {kpis.map((kpi, i) => (
          <KPIStatCard key={i} {...kpi} colorClass={kpi.color} bgClass={kpi.bg} />
        ))}
      </m.section>

      {/* ═══ SECTION 2.5: INTELLIGENCE METRICS ═══ */}
      {intelData && !isIntelLoading && (
        <m.section variants={stagger} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <m.div variants={fadeUp} className="min-w-0">
            <WidgetErrorBoundary widgetName="WardrobeHealth" route="/dashboard">
              <WardrobeHealth />
            </WidgetErrorBoundary>
          </m.div>
          <m.div variants={fadeUp} className="min-w-0">
            <WidgetErrorBoundary widgetName="ClosetEconomics" route="/dashboard">
              <ClosetEconomics stats={intelData.economics} />
            </WidgetErrorBoundary>
          </m.div>
        </m.section>
      )}

      {/* ═══ SECTION 2.6: TIERED INSIGHTS TABS ═══ */}
      <m.div variants={fadeUp} className="mt-8 border-b border-[rgba(16,16,16,0.14)] flex flex-wrap gap-x-6 gap-y-2">
        {(["predictive", "personal", "analytics"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-[11px] font-bold uppercase tracking-[0.18em] transition-colors pb-3 -mb-px border-b-2 cursor-pointer whitespace-nowrap ${
              activeTab === tab
                ? "text-[#101010] border-[#101010]"
                : "text-[#8A8781] border-transparent hover:text-[#101010]"
            }`}
          >
            {tab === "predictive" ? "Predictive Insights" : tab === "personal" ? "Personal Stylist" : "Historical Analytics"}
          </button>
        ))}
      </m.div>

      <AnimatePresence mode="wait">
        <m.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {/* TAB: PREDICTIVE INSIGHTS */}
          {activeTab === "predictive" && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 pt-6">
              {predictiveData?.style_dna && (
                <WidgetErrorBoundary widgetName="StyleDNACard" route="/dashboard">
                  <StyleDNACard data={predictiveData.style_dna} />
                </WidgetErrorBoundary>
              )}
              {predictiveData?.rotation && (
                <WidgetErrorBoundary widgetName="RotationInsightsCard" route="/dashboard">
                  <RotationInsightsCard data={predictiveData.rotation} />
                </WidgetErrorBoundary>
              )}
              {purchaseRecsData && (
                <WidgetErrorBoundary widgetName="PurchaseRecommendationsCard" route="/dashboard">
                  <PurchaseRecommendationsCard data={purchaseRecsData} />
                </WidgetErrorBoundary>
              )}
            </div>
          )}

          {/* TAB: PERSONAL STYLIST */}
          {activeTab === "personal" && tasteProfileData && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-6">
              <div className="md:col-span-12 xl:col-span-5">
                <WidgetErrorBoundary widgetName="TasteProfileCard" route="/dashboard">
                  <TasteProfileCard data={tasteProfileData} />
                </WidgetErrorBoundary>
              </div>
              <div className="md:col-span-6 xl:col-span-4">
                <WidgetErrorBoundary widgetName="PreferenceInsightsCard" route="/dashboard">
                  <PreferenceInsightsCard data={tasteProfileData} />
                </WidgetErrorBoundary>
              </div>
              <div className="md:col-span-6 xl:col-span-3">
                <WidgetErrorBoundary widgetName="StyleEvolutionCard" route="/dashboard">
                  <StyleEvolutionCard data={tasteProfileData} />
                </WidgetErrorBoundary>
              </div>
            </div>
          )}

          {/* TAB: HISTORICAL ANALYTICS */}
          {activeTab === "analytics" && (
            <div className="space-y-6 pt-6">
              {analyticsData && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <WidgetErrorBoundary widgetName="WearAnalyticsCard" route="/dashboard">
                    <WearAnalyticsCard data={analyticsData} />
                  </WidgetErrorBoundary>
                </div>
              )}
              <WidgetErrorBoundary widgetName="DashboardCharts" route="/dashboard">
                <DashboardCharts data={data} trendData={trendData} />
              </WidgetErrorBoundary>
            </div>
          )}
        </m.div>
      </AnimatePresence>

      {/* ═══ SECTION 4: RECENT ADDITIONS ═══ */}
      <m.div variants={fadeUp}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6 mt-4">
          <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Recent Acquisitions</h2>
          <Link href="/wardrobe" className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#101010] hover:text-[#4A4741] transition-colors flex items-center gap-1">
            View All <span className="text-base">→</span>
          </Link>
        </div>
      </m.div>

      <m.section variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
        {data.recent_items.map((item: RecentWardrobeItem, i: number) => (
          <m.div
            key={item.id}
            variants={fadeUp}
            className="group rounded-none overflow-hidden bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors duration-300"
          >
            <div className="aspect-[3/4] bg-[#E4E1DC] relative overflow-hidden">
              {getImageUrl(item.image_url) && (
                <Image
                  src={getImageUrl(item.image_url) as string}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                  unoptimized={true}
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
            </div>
            <div className="p-4 border-t border-[rgba(16,16,16,0.14)]">
              <h4 className="text-xs font-bold uppercase tracking-[0.04em] truncate text-[#101010] mb-1">{item.name}</h4>
              <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">{item.category}</p>
            </div>
          </m.div>
        ))}
      </m.section>

      {/* ═══ SECTION 5: QUICK ACTIONS ═══ */}
      <m.section variants={fadeUp} className="mt-4">
        <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {[
            { label: "Upload Item", desc: "Add a new piece to your digital wardrobe", icon: UploadCloud, href: "/wardrobe/upload" },
            { label: "Generate Outfit", desc: "Let AI craft a perfect look for today", icon: Wand2, href: "/recommendations" },
            { label: "View Wardrobe", desc: "Browse your complete clothing collection", icon: BarChart3, href: "/wardrobe" },
          ].map((action, i) => (
            <Link
              key={i}
              href={action.href}
              className="group rounded-none p-6 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#E4E1DC] transition-colors duration-300 flex flex-col"
            >
              <action.icon className="w-7 h-7 text-[#4A4741] mb-4 group-hover:text-[#101010] transition-colors" />
              <h3 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-1">{action.label}</h3>
              <p className="text-sm text-[#4A4741] leading-relaxed">{action.desc}</p>
            </Link>
          ))}
        </div>
      </m.section>

      {/* Bottom Spacer */}
      <div className="h-8" />
    </m.div>
  );
}
