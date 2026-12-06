import { useWearTracking } from "@/hooks/use-wear-tracking";
import { getImageUrl } from "@/lib/image-url";
import { History, Plus } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { format, parseISO } from "date-fns";

export function RecentOutfitHistoryWidget() {
  const { historyQuery } = useWearTracking();

  if (historyQuery.isLoading || !historyQuery.data) return null;

  const history = historyQuery.data.data;

  if (history.length === 0) return null; // Only show if they have history

  const recentEvents = history.slice(0, 3); // Top 3

  return (
    <m.div variants={fadeUp}>
      <div className="flex flex-wrap items-center justify-between gap-2 mt-4 mb-6">
        <h2 className="font-heading text-lg sm:text-xl font-extrabold text-[#101010] uppercase tracking-[0.06em]">Recent Outfit History</h2>
        <Link href="/outfit-history" className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#101010] hover:text-[#4A4741] transition-colors flex items-center gap-1">
          View Timeline <span className="text-base">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {recentEvents.map((group) => (
          <div key={group.wear_group_id} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 hover:border-[#101010] transition-colors">
            <div className="flex justify-between items-center mb-4">
              <div className="text-sm font-semibold text-[#101010]">
                {format(parseISO(group.worn_at), "MMM d, yyyy")}
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#8A8781]">
                {group.source_type}
              </div>
            </div>
            
            <div className="flex -space-x-2 overflow-hidden">
              {group.items.slice(0, 4).map((item, i) => (
                <div key={item.id} className={`w-10 h-10 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] relative overflow-hidden z-[${4-i}]`}>
                  {getImageUrl(item.image_url) ? (
            <Image 
              src={getImageUrl(item.image_url) as string} alt={item.name} fill className="object-cover" unoptimized />
                  ) : (
                    <div className="w-full h-full bg-[#DCD9D3]" />
                  )}
                </div>
              ))}
              {group.items.length > 4 && (
                <div className="w-10 h-10 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#DCD9D3] flex items-center justify-center text-xs font-bold text-[#101010] z-0">
                  +{group.items.length - 4}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </m.div>
  );
}
