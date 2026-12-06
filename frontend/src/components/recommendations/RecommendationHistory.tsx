"use client";
import { useState } from "react";
import { toast } from "sonner";
import { useRecommendations } from "@/hooks/use-recommendations";
import { OutfitCard } from "./OutfitCard";
import { EmptyWardrobeState } from "./EmptyWardrobeState";
import { m, AnimatePresence } from "framer-motion";
import { History, ChevronLeft, ChevronRight } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";

export function RecommendationHistory() {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { query, deleteMutation } = useRecommendations(page, pageSize);
  const { data, isLoading, error } = query;

  const handleDelete = (id: string) => {
    toast.error("Are you sure you want to delete this recommendation?", {
      action: {
        label: "Delete",
        onClick: () => deleteMutation.mutate(id),
      },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-8 mt-12">
        <div className="flex items-center gap-3 border-b border-[rgba(16,16,16,0.14)] pb-4">
          <History className="w-5 h-5 text-[#8A8781]" />
          <h3 className="text-xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Recent Recommendations</h3>
        </div>
        <div className="space-y-12">
          {[...Array(3)].map((_, i) => (
            <GlassPanel key={i} className="p-4 sm:p-8">
              <div className="flex justify-between items-start mb-6 sm:mb-8">
                <div className="space-y-3 w-full max-w-sm">
                  <div className="h-8 bg-[#DCD9D3] rounded-none w-2/3"></div>
                  <div className="h-5 bg-[#DCD9D3] rounded-none w-1/3"></div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div className="aspect-[3/4] bg-[#E4E1DC] rounded-none border border-[rgba(16,16,16,0.14)]"></div>
                <div className="aspect-[3/4] bg-[#E4E1DC] rounded-none border border-[rgba(16,16,16,0.14)]"></div>
                <div className="aspect-[3/4] bg-[#E4E1DC] rounded-none border border-[rgba(16,16,16,0.14)]"></div>
              </div>
            </GlassPanel>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 text-red-800 bg-[#EFEDE8] rounded-none border border-[rgba(16,16,16,0.14)] mt-12">
        <div className="w-16 h-16 rounded-none bg-red-500/10 border border-red-700/30 mx-auto flex items-center justify-center mb-4">
          <span className="text-2xl">⚠️</span>
        </div>
        <h3 className="text-xl font-extrabold uppercase tracking-[-0.02em] mb-2">Failed to load history</h3>
        <p className="text-[#4A4741]">Please refresh the page or try again later.</p>
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="mt-12">
        <EmptyWardrobeState message="No recommendations yet" />
      </div>
    );
  }

  return (
    <m.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 mt-12"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(16,16,16,0.14)] pb-4">
        <div className="flex items-center gap-3">
          <History className="w-5 h-5 text-[#101010]" />
          <h3 className="text-xl md:text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Your Lookbook</h3>
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] text-[#4A4741] font-medium bg-[#E4E1DC] px-3 py-1.5 rounded-none border border-[rgba(16,16,16,0.14)]">
          {data.pagination.total_items} Outfits Generated
        </span>
      </div>

      <div className="space-y-12 md:space-y-16">
        <AnimatePresence mode="popLayout">
          {data.data.map((rec, index) => (
            <m.div
              key={rec.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
              transition={{ delay: index * 0.1 }}
            >
              <OutfitCard 
                recommendation={rec} 
                onDelete={handleDelete}
                isDeleting={deleteMutation.isPending && deleteMutation.variables === rec.id}
              />
            </m.div>
          ))}
        </AnimatePresence>
      </div>

      {data.pagination.total_pages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-12">
          <button
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={page === 1}
            className="w-12 h-12 flex items-center justify-center rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#101010] disabled:opacity-30 disabled:cursor-not-allowed hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <span className="text-[11px] uppercase tracking-[0.18em] font-medium text-[#4A4741] min-w-[80px] text-center">
            {data.pagination.page} / {data.pagination.total_pages}
          </span>
          
          <button
            onClick={() => {
              setPage((p) => Math.min(data.pagination.total_pages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            disabled={page === data.pagination.total_pages}
            className="w-12 h-12 flex items-center justify-center rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] text-[#101010] disabled:opacity-30 disabled:cursor-not-allowed hover:border-[#101010] hover:bg-[#101010] hover:text-[#EFEDE8] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </m.div>
  );
}
