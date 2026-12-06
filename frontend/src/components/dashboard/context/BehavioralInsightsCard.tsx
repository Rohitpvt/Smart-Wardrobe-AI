import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { IntelligenceFeedItem } from "@/types/intelligence";
import { Activity, Zap, TrendingUp } from "lucide-react";

interface Props {
  items: IntelligenceFeedItem[];
}

export function BehavioralInsightsCard({ items }: Props) {
  return (
    <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 sm:p-6 h-full flex flex-col relative overflow-hidden min-w-0">
      <div className="flex items-center justify-between mb-6 relative z-10">
        <h3 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-[#101010] flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#101010]" />
          Behavioral Insights
        </h3>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar flex-1 pr-2 relative z-10">
        {items.map((item) => (
          <div key={item.id} className="group relative p-4 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] hover:border-[#101010] transition-colors">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-none bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] text-[#101010] flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[#101010] leading-relaxed mb-3">{item.content}</p>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-[#4A4741]" />
                    <span className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#8A8781]">
                      Impact: {item.impact_score.toFixed(0)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-none bg-[#101010]" />
                    <span className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#4A4741]">
                      Conf: {item.confidence_score.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </m.div>
  );
}
