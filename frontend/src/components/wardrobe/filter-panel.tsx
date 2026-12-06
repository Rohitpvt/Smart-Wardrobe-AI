"use client";

import { CATEGORIES, SEASONS } from "@/types/wardrobe";
import { Filter } from "lucide-react";

interface FilterPanelProps {
  category: string;
  season: string;
  onCategoryChange: (value: string) => void;
  onSeasonChange: (value: string) => void;
}

export function FilterPanel({ category, season, onCategoryChange, onSeasonChange }: FilterPanelProps) {
  return (
    <div className="flex flex-wrap gap-2 sm:gap-3 items-center w-full sm:w-auto">
      <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#4A4741] shrink-0">
        <Filter className="w-4 h-4" />
      </div>
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Filter by category"
        className="flex-1 sm:flex-none min-w-0 px-3 sm:px-4 py-3 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#101010] focus:outline-none focus:border-[#101010] transition-colors appearance-none cursor-pointer hover:bg-[#E4E1DC]"
      >
        <option value="">All Categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>
            {cat.charAt(0) + cat.slice(1).toLowerCase()}
          </option>
        ))}
      </select>

      <select
        value={season}
        onChange={(e) => onSeasonChange(e.target.value)}
        aria-label="Filter by season"
        className="flex-1 sm:flex-none min-w-0 px-3 sm:px-4 py-3 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#101010] focus:outline-none focus:border-[#101010] transition-colors appearance-none cursor-pointer hover:bg-[#E4E1DC]"
      >
        <option value="">All Seasons</option>
        {SEASONS.map((s) => (
          <option key={s} value={s}>
            {s.replace("_", " ").charAt(0) + s.replace("_", " ").slice(1).toLowerCase()}
          </option>
        ))}
      </select>
    </div>
  );
}
