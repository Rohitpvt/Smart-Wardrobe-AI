"use client";

import { PaginationMeta } from "@/types/wardrobe";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ pagination, onPageChange }: PaginationProps) {
  const { page, total_pages } = pagination;

  if (total_pages <= 1) return null;

  const pages: number[] = [];
  const maxVisible = 5;
  let start = Math.max(1, page - Math.floor(maxVisible / 2));
  let end = Math.min(total_pages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex items-center justify-center gap-1 sm:gap-2 mt-8 sm:mt-12 mb-6 sm:mb-8">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] text-[#4A4741] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#E4E1DC] hover:text-[#101010] hover:border-[#101010] transition-colors cursor-pointer"
        aria-label="Previous page"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-1">
        {pages.map((p) => (
          <button
            type="button"
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-none text-[11px] font-medium uppercase tracking-[0.14em] sm:tracking-[0.18em] transition-colors cursor-pointer ${
              p === page
                ? "bg-[#101010] text-[#EFEDE8] border border-[#101010]"
                : "bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] text-[#4A4741] hover:bg-[#E4E1DC] hover:text-[#101010] hover:border-[#101010]"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= total_pages}
        className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] text-[#4A4741] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#E4E1DC] hover:text-[#101010] hover:border-[#101010] transition-colors cursor-pointer"
        aria-label="Next page"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
