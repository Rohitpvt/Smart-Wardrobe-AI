import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { IntelligenceFeedItem } from "@/types/intelligence";
import { CloudRain, AlertTriangle, Wind, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  items: IntelligenceFeedItem[];
}

export function WeatherIntelligenceCard({ items }: Props) {
  return (
    <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 sm:p-6 h-full flex flex-col relative overflow-hidden min-w-0">
      <div className="flex items-center justify-between mb-6 relative z-10">
        <h3 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-[#101010] flex items-center gap-2">
          <CloudRain className="w-4 h-4 text-[#101010]" />
          Weather Alerts
        </h3>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto custom-scrollbar flex-1 pr-2 relative z-10">
        {items.map((item) => {
          let severityClass = "text-[#4A4741] bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]";
          let Icon = CloudRain;
          
          // Determine visual severity from confidence
          if (item.confidence_score >= 95) {
            severityClass = "text-[#EFEDE8] bg-[#101010] border border-[#101010]";
            Icon = AlertTriangle;
          } else if (item.confidence_score >= 80) {
            severityClass = "text-[#101010] bg-[#DCD9D3] border border-[rgba(16,16,16,0.22)]";
            Icon = Sun;
          } else {
            Icon = Wind;
          }

          return (
            <div key={item.id} className="bg-[#E4E1DC] rounded-none p-4 border border-[rgba(16,16,16,0.14)]">
              <div className="flex items-start gap-3">
                <div className={cn("w-8 h-8 rounded-none flex items-center justify-center mt-0.5 shrink-0", severityClass)}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#101010] leading-relaxed">{item.content}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <span className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#8A8781]">
                      Impact: {item.impact_score.toFixed(0)}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#4A4741] flex items-center gap-1">
                      Conf: {item.confidence_score.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </m.div>
  );
}
