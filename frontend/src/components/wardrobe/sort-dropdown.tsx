"use client";

import { ArrowDownAZ, ArrowUpAZ } from "lucide-react";

interface SortDropdownProps {
  sortBy: string;
  sortOrder: "asc" | "desc";
  onSortByChange: (value: string) => void;
  onSortOrderChange: (value: "asc" | "desc") => void;
}

const SORT_OPTIONS = [
  { value: "created_at", label: "Date Added" },
  { value: "name", label: "Name" },
  { value: "category", label: "Category" },
  { value: "color", label: "Color" },
];

export function SortDropdown({ sortBy, sortOrder, onSortByChange, onSortOrderChange }: SortDropdownProps) {
  return (
    <div className="flex gap-2 w-full sm:w-auto">
      <select
        value={sortBy}
        onChange={(e) => onSortByChange(e.target.value)}
        aria-label="Sort by"
        className="flex-1 sm:flex-none min-w-0 px-3 sm:px-4 py-3 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#101010] focus:outline-none focus:border-[#101010] transition-colors appearance-none cursor-pointer hover:bg-[#E4E1DC]"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => onSortOrderChange(sortOrder === "asc" ? "desc" : "asc")}
        className="px-3 py-3 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] text-[#4A4741] hover:text-[#101010] hover:bg-[#E4E1DC] hover:border-[#101010] transition-colors flex items-center justify-center min-w-[44px] cursor-pointer"
        title={sortOrder === "asc" ? "Ascending" : "Descending"}
        aria-label={sortOrder === "asc" ? "Sort ascending" : "Sort descending"}
      >
        {sortOrder === "asc" ? <ArrowUpAZ className="w-4 h-4" /> : <ArrowDownAZ className="w-4 h-4" />}
      </button>
    </div>
  );
}
