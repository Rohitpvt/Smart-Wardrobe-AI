"use client";

import { ClothingItem } from "@/types/wardrobe";
import { ClothingCard } from "./clothing-card";
import Link from "next/link";
import { UploadCloud, LayoutGrid } from "lucide-react";
import { m } from "framer-motion";

interface ClothingGridProps {
  items: ClothingItem[];
  onLogWear?: (id: string) => void;
}

export function ClothingGrid({ items, onLogWear }: ClothingGridProps) {
  if (items.length === 0) {
    return (
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center justify-center py-24 px-6 text-center rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]"
      >
        <div className="w-16 h-16 mb-6 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center text-[#101010]">
          <LayoutGrid className="w-7 h-7" />
        </div>

        <h3 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">
          No Clothing Items Found
        </h3>
        <p className="text-sm text-[#4A4741] max-w-md mb-8 leading-relaxed">
          Your search or filter criteria didn&apos;t match any items in your digital wardrobe. Try adjusting your filters, or add new pieces to expand your collection.
        </p>

        <Link href="/wardrobe/upload" className="ds-btn-primary gap-2">
          <UploadCloud className="w-4 h-4" />
          Add New Clothing
        </Link>
      </m.div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
      {items.map((item, index) => (
        <ClothingCard key={item.id} item={item} index={index} onLogWear={onLogWear} />
      ))}
    </div>
  );
}
