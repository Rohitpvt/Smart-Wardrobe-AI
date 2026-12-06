"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { ClothingItemMinimal } from "@/types/recommendations";
import { OutfitCompletionCard } from "./OutfitCompletionCard";
import { Sparkles, Loader2, Target, AlertCircle, Anchor, Search, CheckCircle2 } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { getImageUrl } from "@/lib/image-url";

const OCCASIONS = ["CASUAL", "COLLEGE", "OFFICE", "PARTY", "FORMAL"];

export function AnchorOutfitGenerator() {
  const searchParams = useSearchParams();
  const keyword = searchParams.get("keyword") || "";

  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [searchQuery, setSearchQuery] = useState(keyword);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completionData, setCompletionData] = useState<any | null>(null);

  // Fetch Wardrobe
  const { data: wardrobeResponse, isLoading: isLoadingWardrobe } = useQuery({
    queryKey: ["wardrobe-items", { page: 1, pageSize: 100 }],
    queryFn: async () => {
      const res = await api.get("/wardrobe?page=1&page_size=100");
      return res.data;
    }
  });

  const allItems: ClothingItemMinimal[] = wardrobeResponse?.data || [];
  
  // Filter items
  const filteredItems = allItems.filter(item => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return item.name.toLowerCase().includes(q) || 
           item.category.toLowerCase().includes(q) || 
           item.color.toLowerCase().includes(q);
  });

  // Auto-select if there's an exact keyword match
  useEffect(() => {
    if (keyword && filteredItems.length > 0 && !selectedItemId) {
      setSelectedItemId(filteredItems[0].id);
    }
  }, [keyword, filteredItems, selectedItemId]);

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/recommendations/build-around", {
        anchor_item_id: selectedItemId,
        occasion
      });
      return res.data;
    },
    onSuccess: (data) => {
      setCompletionData(data.data);
      setErrorMsg(null);
    },
    onError: (error: unknown) => {
      setErrorMsg(getApiErrorMessage(error, "Our AI encountered a temporary issue generating your recommendation."));
    }
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) {
      setErrorMsg("Please select an anchor item first.");
      return;
    }
    setErrorMsg(null);
    setCompletionData(null);
    mutation.mutate();
  };

  return (
    <div className="space-y-8">
      <m.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10">
          {/* Left: AI Context & Wardrobe Selection */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4 mb-6 sm:mb-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="flex items-center justify-center w-10 h-10 rounded-none bg-[#E4E1DC] text-[#101010] border border-[rgba(16,16,16,0.14)]">
                  <Anchor className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-medium text-[#8A8781] tracking-[0.22em] uppercase">Outfit Builder</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Build Around an Item</h2>
              <p className="text-sm sm:text-base md:text-lg text-[#4A4741] leading-relaxed max-w-xl">
                Select an anchor item from your wardrobe. Our AI will curate a complete, weather-appropriate outfit around it.
              </p>
            </div>

            {/* Selector */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8781]" />
                <input 
                  type="text" 
                  placeholder="Search wardrobe..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none pl-11 pr-4 py-3 text-[#101010] placeholder:text-[#8A8781] focus:outline-none focus:border-[#101010] transition-colors" 
                />
              </div>

              <div className="h-64 overflow-y-auto bg-[#E4E1DC] rounded-none border border-[rgba(16,16,16,0.14)] p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                {isLoadingWardrobe ? (
                  <div className="col-span-full flex justify-center items-center h-full text-[#8A8781]">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="col-span-full text-center text-[#8A8781] text-sm mt-8">No items found.</div>
                ) : (
                  filteredItems.map(item => (
                    <button 
                      key={item.id}
                      onClick={() => setSelectedItemId(item.id)}
                      className={`relative aspect-square rounded-none overflow-hidden border transition-all cursor-pointer ${
                        selectedItemId === item.id
                          ? 'border-2 border-[#101010]'
                          : 'border-[rgba(16,16,16,0.14)] hover:border-[#101010]'
                      }`}
                    >
                      {getImageUrl(item.image_url) ? (
                        <Image 
                          src={getImageUrl(item.image_url) as string} alt={item.name} fill className="object-cover" unoptimized />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#DCD9D3]">👕</div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-[#101010]/80 p-2 truncate text-[10px] uppercase tracking-[0.12em] text-[#EFEDE8]">
                        {item.name}
                      </div>
                      {selectedItemId === item.id && (
                        <div className="absolute top-2 right-2 bg-[#101010] text-[#EFEDE8] rounded-full p-0.5">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <form onSubmit={handleGenerate} className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none p-4 sm:p-6 space-y-6">
              <div>
                <label htmlFor="occasion" className="flex items-center gap-2 text-[10px] font-medium text-[#8A8781] uppercase tracking-[0.22em] mb-3">
                  <Target className="w-3.5 h-3.5 text-[#101010]" />
                  Target Occasion
                </label>
                <select
                  id="occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  disabled={mutation.isPending}
                  className="w-full bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] text-[#101010] rounded-none px-5 py-4 focus:outline-none focus:border-[#101010] disabled:opacity-50 appearance-none transition-colors cursor-pointer"
                >
                  {OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ.charAt(0) + occ.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>
              
              <button
                type="submit"
                disabled={mutation.isPending || !selectedItemId}
                className={`w-full py-4 text-[11px] uppercase tracking-[0.18em] font-medium rounded-none text-[#EFEDE8] transition-colors cursor-pointer ${
                  mutation.isPending || !selectedItemId 
                    ? 'bg-[#8A8781] cursor-not-allowed opacity-60' 
                    : 'bg-[#101010] hover:bg-[#2E2E2E]'
                }`}
              >
                {mutation.isPending ? (
                  <span className="flex items-center justify-center">
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Synthesizing Outfit...
                  </span>
                ) : (
                  <span className="flex items-center justify-center">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Build Outfit
                  </span>
                )}
              </button>
            </form>

            {errorMsg && (
              <m.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 p-6 bg-red-500/10 border border-red-700/30 rounded-none flex items-start gap-4"
              >
                <div className="p-2 bg-red-500/15 rounded-none text-red-800 shrink-0">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-red-800 font-bold uppercase tracking-[0.12em] text-xs mb-1">Stylist Error</h4>
                  <p className="text-red-900 text-sm leading-relaxed">{errorMsg}</p>
                </div>
              </m.div>
            )}
          </div>
        </div>
      </m.div>

      <AnimatePresence>
        {completionData && (
          <m.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center"
          >
            <OutfitCompletionCard data={completionData} />
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
