"use client";

import Link from "next/link";
import { WardrobeGridSkeleton } from "@/components/ui/skeleton-loaders";
import { useWardrobe } from "@/hooks/use-wardrobe";
import { useDashboard } from "@/hooks/use-dashboard";
import { ClothingGrid } from "@/components/wardrobe/clothing-grid";
import { SearchBar } from "@/components/wardrobe/search-bar";
import { FilterPanel } from "@/components/wardrobe/filter-panel";
import { SortDropdown } from "@/components/wardrobe/sort-dropdown";
import { Pagination } from "@/components/wardrobe/pagination";
import { m } from "framer-motion";
import { UploadCloud, Shirt, Layers, Tag, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { fadeUp, staggerContainer as stagger } from "@/lib/animations";

export default function WardrobeClient() {
  const { params, query, actions, logWear } = useWardrobe();
  const { data, isLoading, error } = query;

  const { dashboard: dashboardQuery } = useDashboard();
  const { data: dashboardData, isLoading: dashboardLoading } = dashboardQuery;

  const getMostCommonCategory = () => {
    if (dashboardData?.category_distribution && dashboardData.category_distribution.length > 0) {
      const sorted = [...dashboardData.category_distribution].sort(
        (a: { count: number }, b: { count: number }) => b.count - a.count
      );
      return sorted[0].name;
    }
    return "N/A";
  };

  const handleLogWear = (id: string) => {
    logWear.mutate(id, {
      onSuccess: () => toast.success("Wear logged successfully!"),
      onError: () => toast.error("Failed to log wear"),
    });
  };

  const insights = [
    {
      label: "Total Items",
      value: dashboardLoading ? "..." : dashboardData?.total_items || 0,
      icon: Shirt,
    },
    {
      label: "Categories",
      value: dashboardLoading ? "..." : dashboardData?.categories || 0,
      icon: Layers,
    },
    {
      label: "Most Common",
      value: dashboardLoading ? "..." : getMostCommonCategory(),
      icon: Tag,
    },
    {
      label: "Recently Added",
      value: dashboardLoading ? "..." : dashboardData?.recent_items?.length || 0,
      icon: Sparkles,
    },
  ];

  return (
    <m.div initial="hidden" animate="visible" variants={stagger} className="space-y-8">
      {/* ═══ SECTION 1: HERO / HEADER ═══ */}
      <m.section
        variants={fadeUp}
        className="rounded-none p-5 sm:p-8 md:p-10 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-[#8A8781] mb-2">
              Digital Archive
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">
              Wardrobe Studio
            </h1>
            <p className="text-sm md:text-base text-[#4A4741] max-w-xl leading-relaxed">
              Manage your entire collection. Filter, search, and analyze your digital closet.
            </p>
          </div>
          <Link href="/wardrobe/upload" className="ds-btn-primary gap-2 shrink-0">
            <UploadCloud className="w-4 h-4" />
            Add New Item
          </Link>
        </div>
      </m.section>

      {/* ═══ SECTION 2: INSIGHTS STRIP ═══ */}
      <m.section variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {insights.map((stat) => {
          const Icon = stat.icon;
          return (
            <m.div
              key={stat.label}
              variants={fadeUp}
              className="group rounded-none p-4 sm:p-6 bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors duration-300 min-w-0"
            >
              <div className="flex justify-between items-start mb-4 sm:mb-5">
                <div className="h-10 w-10 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010]">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.18em] mb-1.5">
                {stat.label}
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] truncate">
                {stat.value}
              </p>
            </m.div>
          );
        })}
      </m.section>

      {/* ═══ SECTION 3: FILTER EXPERIENCE ═══ */}
      <m.div
        variants={fadeUp}
        className="flex flex-col lg:flex-row gap-3 sm:gap-4 lg:items-center bg-[#DCD9D3]/40 border border-[rgba(16,16,16,0.14)] rounded-none p-3 sm:p-4"
      >
        <div className="flex-1 min-w-0 w-full">
          <SearchBar onSearch={actions.handleSearch} defaultValue={params.search} />
        </div>
        <div className="hidden lg:block w-px h-10 bg-[rgba(16,16,16,0.14)] mx-2" />
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between lg:justify-end w-full lg:w-auto">
          <FilterPanel
            category={params.category || ""}
            season={params.season || ""}
            onCategoryChange={actions.handleCategoryChange}
            onSeasonChange={actions.handleSeasonChange}
          />
          <div className="hidden sm:block w-px h-10 bg-[rgba(16,16,16,0.14)] mx-2" />
          <SortDropdown
            sortBy={params.sort_by || "created_at"}
            sortOrder={params.sort_order || "desc"}
            onSortByChange={actions.handleSortByChange}
            onSortOrderChange={actions.handleSortOrderChange}
          />
        </div>
      </m.div>

      {/* ═══ SECTION 4: CLOTHING GRID ═══ */}
      <m.div variants={fadeUp} className="min-h-[500px]">
        {isLoading ? (
          <WardrobeGridSkeleton count={10} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-center rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]">
            <div className="w-14 h-14 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center mb-4">
              <span className="text-[#101010] text-xl font-extrabold">!</span>
            </div>
            <h3 className="text-xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">
              Failed to Load Wardrobe
            </h3>
            <p className="text-sm text-[#4A4741]">
              Please check your connection and try again.
            </p>
          </div>
        ) : (
          <>
            <ClothingGrid items={data?.data || []} onLogWear={handleLogWear} />
            {data?.pagination && (
              <Pagination pagination={data.pagination} onPageChange={actions.handlePageChange} />
            )}
          </>
        )}
      </m.div>
    </m.div>
  );
}
