"use client";

import { m } from "framer-motion";
import { StyleDNACard } from "@/components/dashboard/intelligence/StyleDNACard";
import { WardrobeHealth } from "@/components/dashboard/WardrobeHealth";
import { UsageIntelligenceCard } from "@/components/dashboard/intelligence/UsageIntelligenceCard";
import { SeasonalReadinessCard } from "@/components/dashboard/intelligence/SeasonalReadinessCard";
import { FashionEvolutionCard } from "@/components/dashboard/intelligence/FashionEvolutionCard";

import { WidgetErrorBoundary } from "@/components/error-boundaries";

export function IntelligenceClient() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[rgba(16,16,16,0.14)]">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8A8781] mb-2">Analytics &amp; Signals</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">Wardrobe Intelligence</h1>
          <p className="text-sm text-[#4A4741]">Advanced AI analytics, style evolution, and predictive insights.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column - Core Health & DNA */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          <WidgetErrorBoundary widgetName="WardrobeHealth" route="/intelligence">
            <WardrobeHealth />
          </WidgetErrorBoundary>
          <WidgetErrorBoundary widgetName="UsageIntelligenceCard" route="/intelligence">
            <UsageIntelligenceCard />
          </WidgetErrorBoundary>
          <WidgetErrorBoundary widgetName="FashionEvolutionCard" route="/intelligence">
            <FashionEvolutionCard />
          </WidgetErrorBoundary>
        </div>

        {/* Right Column - Secondary Analysis */}
        <div className="lg:col-span-4 space-y-6 min-w-0">
          <WidgetErrorBoundary widgetName="StyleDNACard" route="/intelligence">
            <StyleDNACard />
          </WidgetErrorBoundary>
          <WidgetErrorBoundary widgetName="SeasonalReadinessCard" route="/intelligence">
            <SeasonalReadinessCard />
          </WidgetErrorBoundary>
        </div>
      </div>
    </div>
  );
}
