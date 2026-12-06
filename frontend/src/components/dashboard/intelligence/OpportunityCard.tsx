import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { WardrobeOpportunity } from "@/types/intelligence";
import { Target, Check, X } from "lucide-react";
import { useUpdateOpportunity } from "@/hooks/use-intelligence";

interface Props {
  opportunities: WardrobeOpportunity[];
}

export function OpportunityCard({ opportunities }: Props) {
  const updateMutation = useUpdateOpportunity();

  if (opportunities.length === 0) return null;

  const handleUpdate = (id: string, status: string) => {
    updateMutation.mutate({ id, status });
  };

  return (
    <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 sm:p-6 h-full flex flex-col min-w-0">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-heading text-sm font-bold uppercase tracking-[0.14em] text-[#101010] flex items-center gap-2">
          <Target className="w-4 h-4 text-[#101010]" />
          High-ROI Opportunities
        </h3>
      </div>

      <div className="flex flex-col gap-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {opportunities.map((opp) => (
          <div key={opp.id} className="group relative p-4 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#E4E1DC] hover:border-[#101010] transition-colors">
            <h4 className="font-heading text-sm font-bold uppercase tracking-[0.06em] text-[#101010] mb-1">{opp.title}</h4>
            <p className="text-xs text-[#4A4741] mb-3 leading-relaxed">{opp.description}</p>
            
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#101010] font-medium uppercase tracking-[0.18em] bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] px-2 py-0.5 rounded-none">
                Impact: {opp.impact_score.toFixed(0)}
              </span>
              
              <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => handleUpdate(opp.id, "dismissed")}
                  disabled={updateMutation.isPending}
                  className="w-7 h-7 rounded-none bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] text-[#4A4741] hover:text-[#101010] flex items-center justify-center transition-colors"
                  title="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={() => handleUpdate(opp.id, "completed")}
                  disabled={updateMutation.isPending}
                  className="w-7 h-7 rounded-none bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] flex items-center justify-center transition-colors"
                  title="Mark Completed"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </m.div>
  );
}
