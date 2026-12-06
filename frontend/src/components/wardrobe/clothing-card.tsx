"use client";

import { ClothingItem } from "@/types/wardrobe";
import Link from "next/link";
import { getImageUrl } from "@/lib/image-url";
import { m } from "framer-motion";
import Image from "next/image";
import { Shirt } from "lucide-react";

interface ClothingCardProps {
  item: ClothingItem;
  index: number;
  onLogWear?: (id: string) => void;
}

export function ClothingCard({ item, index, onLogWear }: ClothingCardProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.04, ease: "easeOut" }}
      className="group rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] transition-colors duration-300 break-inside-avoid relative"
    >
      <Link href={`/wardrobe/${item.id}`} className="block">
        {/* Image Frame */}
        <div className="relative aspect-[3/4] bg-[#E4E1DC] overflow-hidden">
          {getImageUrl(item.image_url) ? (
            <Image
              src={getImageUrl(item.image_url) as string}
              alt={item.name}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              unoptimized={true}
              className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#E4E1DC]">
              <Shirt className="w-12 h-12 text-[#8A8781]" />
            </div>
          )}

          {/* Editorial Badges */}
          <div className="absolute top-3 left-3 right-3 flex justify-between gap-2 z-10 pointer-events-none">
            <span className="px-2.5 py-1 rounded-none bg-[#EFEDE8]/95 border border-[rgba(16,16,16,0.14)] text-[10px] font-medium uppercase tracking-[0.18em] text-[#101010]">
              {item.category}
            </span>
            {item.season && (
              <span className="px-2.5 py-1 rounded-none bg-[#EFEDE8]/95 border border-[rgba(16,16,16,0.14)] text-[10px] font-medium uppercase tracking-[0.18em] text-[#4A4741]">
                {item.season.replace("_", " ")}
              </span>
            )}
          </div>

          {/* Ink #101010 Slide-Up Action Bar (always visible on touch/mobile, hover-revealed on lg+) */}
          <div className="absolute inset-x-0 bottom-0 z-20 bg-[#101010] text-[#EFEDE8] translate-y-0 lg:translate-y-full lg:group-hover:translate-y-0 transition-transform duration-300 ease-out flex items-center divide-x divide-[#EFEDE8]/20">
            <span className="flex-1 py-2.5 sm:py-3 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-[#EFEDE8] hover:bg-[#2E2E2E] transition-colors">
              Quick View
            </span>
            {onLogWear && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onLogWear(item.id);
                }}
                className="flex-1 py-2.5 sm:py-3 text-center text-[10px] font-medium uppercase tracking-[0.18em] text-[#EFEDE8] hover:bg-[#2E2E2E] transition-colors cursor-pointer"
              >
                Log Wear
              </button>
            )}
          </div>
        </div>

        {/* Metadata Footer */}
        <div className="p-4 border-t border-[rgba(16,16,16,0.14)] bg-[#EFEDE8]">
          <h3 className="font-bold text-xs uppercase tracking-[0.06em] text-[#101010] truncate mb-1.5">
            {item.name}
          </h3>
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">
            <span className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full border border-[rgba(16,16,16,0.14)] shrink-0"
                style={{ backgroundColor: item.color.toLowerCase() }}
              />
              <span className="truncate">{item.color}</span>
            </span>
            {item.brand && (
              <>
                <span className="text-[#8A8781]">·</span>
                <span className="truncate text-[#4A4741]">{item.brand}</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </m.div>
  );
}
