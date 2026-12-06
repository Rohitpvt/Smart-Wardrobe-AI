import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { ReadinessScore } from "@/types/intelligence";
import { ThermometerSun, Snowflake, Umbrella, Briefcase, Plane, AlertCircle, CheckCircle2 } from "lucide-react";

interface Props {
  readinessScores: Record<string, ReadinessScore>;
}

export function SeasonalReadinessCard({ readinessScores }: Props) {
  if (!readinessScores || Object.keys(readinessScores).length === 0) return null;

  const getIcon = (key: string) => {
    switch(key) {
      case "Summer": return ThermometerSun;
      case "Winter": return Snowflake;
      case "Monsoon": return Umbrella;
      case "Formal": return Briefcase;
      case "Travel": return Plane;
      default: return ThermometerSun;
    }
  };

  const getColor = (score: number) => {
    if (score >= 80) return "text-[#101010] bg-[#DCD9D3] border border-[rgba(16,16,16,0.22)]";
    if (score >= 50) return "text-[#4A4741] bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)]";
    return "text-[#8A8781] bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)]";
  };

  return (
    <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 sm:p-6 h-full flex flex-col xl:col-span-2 min-w-0">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-[#101010] flex items-center gap-2">
          <ThermometerSun className="w-4 h-4 text-[#101010]" />
          Wardrobe Readiness
        </h3>
      </div>

      <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
        {Object.entries(readinessScores).map(([key, data]) => {
          const Icon = getIcon(key);
          const colorClass = getColor(data.score);
          
          return (
            <div key={key} className="bg-[#E4E1DC] rounded-none p-4 border border-[rgba(16,16,16,0.14)] flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-none flex items-center justify-center ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-[0.1em] text-[#101010]">{key} Readiness</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-[#DCD9D3] rounded-none overflow-hidden">
                    <div 
                      className={`h-full rounded-none ${data.score >= 80 ? 'bg-[#101010]' : data.score >= 50 ? 'bg-[#4A4741]' : 'bg-[#8A8781]'}`} 
                      style={{ width: `${data.score}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#101010] w-8 text-right">{data.score}%</span>
                </div>
              </div>
              
              {/* Expandable or compact insights */}
              <div className="pl-0 sm:pl-11 pr-0 sm:pr-2">
                {data.gaps.length > 0 && (
                  <div className="flex items-start gap-1.5 mt-1">
                    <AlertCircle className="w-3.5 h-3.5 text-[#101010] mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-[#4A4741] leading-snug"><span className="text-[#101010] font-semibold uppercase tracking-wider text-[10px]">Gap:</span> {data.gaps[0]}</p>
                  </div>
                )}
                {data.recommendations.length > 0 && (
                  <div className="flex items-start gap-1.5 mt-1.5 border-t border-[rgba(16,16,16,0.14)] pt-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4A4741] mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-[#4A4741] leading-snug"><span className="text-[#101010] font-semibold uppercase tracking-wider text-[10px]">Rec:</span> {data.recommendations[0]}</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </m.div>
  );
}
