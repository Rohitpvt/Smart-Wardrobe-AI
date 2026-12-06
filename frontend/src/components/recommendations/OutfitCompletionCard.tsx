import { ClothingItemMinimal } from "@/types/recommendations";
import { getImageUrl } from "@/lib/image-url";
import { Sparkles, Anchor, CheckCircle2 } from "lucide-react";
import { m } from "framer-motion";
import Image from "next/image";

interface OutfitCompletionData {
  anchor_item: ClothingItemMinimal;
  top_item: ClothingItemMinimal;
  bottom_item: ClothingItemMinimal;
  footwear_item: ClothingItemMinimal;
  outerwear_item?: ClothingItemMinimal;
  accessories: Record<string, string>;
  reasoning: string;
  confidence_score: number;
}

interface OutfitCompletionCardProps {
  data: OutfitCompletionData;
}

export function OutfitCompletionCard({ data }: OutfitCompletionCardProps) {
  const renderItem = (item: ClothingItemMinimal, label: string, isAnchor: boolean = false) => (
    <div className="flex flex-col group relative">
      {isAnchor && (
        <div className="absolute -top-2.5 -right-2.5 z-20 bg-[#101010] text-[#EFEDE8] w-7 h-7 rounded-full flex items-center justify-center border border-[#EFEDE8]">
          <Anchor className="w-3.5 h-3.5" />
        </div>
      )}
      <span className="text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-2.5 flex items-center gap-2">
        {label}
        {isAnchor && <span className="text-[#101010] font-bold">(Anchor)</span>}
      </span>
      <div className={`bg-[#EFEDE8] rounded-none border ${isAnchor ? 'border-2 border-[#101010]' : 'border-[rgba(16,16,16,0.14)]'} overflow-hidden group-hover:border-[#101010] transition-colors`}>
        <div className="aspect-[3/4] relative bg-[#E4E1DC] overflow-hidden">
          {getImageUrl(item.image_url) ? (
            <Image 
              src={getImageUrl(item.image_url) as string} 
              alt={item.name}
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              unoptimized={true}
              className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#DCD9D3]">
              <span className="text-4xl opacity-60">👕</span>
            </div>
          )}
        </div>
        <div className="p-3.5 border-t border-[rgba(16,16,16,0.14)] bg-[#EFEDE8]">
          <h4 className="text-sm font-semibold text-[#101010] truncate">{item.name}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2.5 h-2.5 rounded-full border border-[rgba(16,16,16,0.2)]" style={{ backgroundColor: item.color.toLowerCase() }} />
            <p className="text-xs text-[#4A4741] capitalize truncate">{item.color}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <m.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden hover:border-[#101010] transition-colors duration-300 max-w-4xl w-full"
    >
      <div className="p-4 sm:p-6 md:p-8 border-b border-[rgba(16,16,16,0.14)] flex flex-col sm:flex-row sm:items-start justify-between gap-4 sm:gap-6">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 bg-[#101010] text-[#EFEDE8] px-3 py-1.5 rounded-none">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="text-[10px] uppercase tracking-[0.18em] font-semibold">Outfit Builder Completion</span>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-800 px-3 py-1.5 rounded-none border border-emerald-700/30 text-[10px] uppercase tracking-[0.18em] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Score: {data.confidence_score}%
            </div>
          </div>
          
          <div>
            <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-1">
              Built around {data.anchor_item.name}
            </h3>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-6 md:p-8">
        <div className={`grid ${data.outerwear_item ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-3'} gap-4 sm:gap-6 lg:gap-8`}>
          {renderItem(data.top_item, "Topwear", data.top_item.id === data.anchor_item.id)}
          {renderItem(data.bottom_item, "Bottomwear", data.bottom_item.id === data.anchor_item.id)}
          {renderItem(data.footwear_item, "Footwear", data.footwear_item.id === data.anchor_item.id)}
          {data.outerwear_item && renderItem(data.outerwear_item, "Outerwear", data.outerwear_item.id === data.anchor_item.id)}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Reasoning */}
          <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 h-full">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-10 h-10 shrink-0 rounded-none bg-[#101010] text-[#EFEDE8] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#101010] mb-2">Stylist Reasoning</h4>
                <p className="text-sm text-[#4A4741] leading-relaxed">
                  {data.reasoning}
                </p>
              </div>
            </div>
          </div>

          {/* Accessories */}
          <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6">
            <h4 className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#101010] mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#101010]" />
              Recommended Accessories
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {Object.entries(data.accessories).map(([key, value]) => (
                <div key={key} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-3">
                  <span className="block text-[10px] text-[#8A8781] uppercase tracking-[0.18em] mb-1">{key}</span>
                  <span className="text-sm font-medium text-[#101010]">{value as string}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </m.div>
  );
}
