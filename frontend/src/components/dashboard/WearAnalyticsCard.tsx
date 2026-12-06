"use client";

import React from "react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { DashboardWearAnalytics } from "@/types/dashboard";
import { TrendingUp, TrendingDown, AlertTriangle, Palette, Layers } from "lucide-react";

interface WearAnalyticsCardProps {
  data: DashboardWearAnalytics;
}

export function WearAnalyticsCard({ data }: WearAnalyticsCardProps) {
  return (
    <GlassPanel className="p-5 sm:p-6 min-w-0">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Wear Analytics</h2>
          <p className="text-sm text-[#4A4741]">Usage patterns across your wardrobe.</p>
        </div>
        <div className="h-10 w-10 shrink-0 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-[#101010]" />
        </div>
      </div>

      <div className="space-y-5">
        {/* Most Worn */}
        {data?.most_worn?.length > 0 && (
          <div>
            <div className="flex items-center space-x-2 text-[#101010] mb-2">
              <TrendingUp className="w-4 h-4 text-[#101010]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Most Worn</span>
            </div>
            <div className="space-y-1.5">
              {data.most_worn.slice(0, 3).map((item) => (
                <div
                  key={item?.id || Math.random().toString()}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]"
                >
                  <span className="text-sm text-[#101010] truncate min-w-0 flex-1">{item?.name || 'Unknown Item'}</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4741] shrink-0">{item?.category || 'General'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Underutilized */}
        {data?.underutilized_items?.length > 0 && (
          <div>
            <div className="flex items-center space-x-2 text-[#101010] mb-2">
              <AlertTriangle className="w-4 h-4 text-[#101010]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] tabular-nums">Underutilized ({data.underutilized_items.length})</span>
            </div>
            <div className="space-y-1.5">
              {data.underutilized_items.slice(0, 3).map((item) => (
                <div
                  key={item?.id || Math.random().toString()}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]"
                >
                  <span className="text-sm text-[#101010] truncate min-w-0 flex-1">{item?.name || 'Unknown Item'}</span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#4A4741] shrink-0">Needs wear</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Favorite Colors */}
        {data?.favorite_colors?.length > 0 && (
          <div>
            <div className="flex items-center space-x-2 text-[#101010] mb-2">
              <Palette className="w-4 h-4 text-[#101010]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Favorite Colors</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.favorite_colors.map((color) => (
                <div
                  key={color?.name || Math.random().toString()}
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]"
                >
                  <span
                    className="w-3 h-3 rounded-full border border-[rgba(16,16,16,0.2)]"
                    style={{ backgroundColor: color?.name?.toLowerCase() || 'transparent' }}
                  />
                  <span className="text-xs text-[#101010]">{color?.name || 'Unknown'}</span>
                  <span className="text-[10px] text-[#8A8781] tabular-nums">({color?.count || 0})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Favorite Categories */}
        {data?.favorite_categories?.length > 0 && (
          <div>
            <div className="flex items-center space-x-2 text-[#101010] mb-2">
              <Layers className="w-4 h-4 text-[#101010]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em]">Top Categories</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.favorite_categories.map((cat) => (
                <span
                  key={cat?.name || Math.random().toString()}
                  className="px-3 py-1 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-xs font-medium text-[#101010] tabular-nums"
                >
                  {cat?.name || 'Unknown'} ({cat?.count || 0})
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </GlassPanel>
  );
}
