import { m } from "framer-motion";
import { fadeUp } from "@/lib/animations";
import { ToolInvocation } from "@/types/chat";
import { Sparkles, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { OutfitCompletionCard } from "../recommendations/OutfitCompletionCard";

interface ActionCardProps {
  action: ToolInvocation;
}

export function ActionCard({ action }: ActionCardProps) {
  let title = "Stylist Action";
  let description = "The stylist has suggested an action.";
  let href = "/dashboard";

  switch (action.type) {
    case "generate_outfit":
      title = "Generate Outfit";
      description = `Generate a new outfit for: ${action.params?.occasion || "Any Occasion"}`;
      href = "/recommendations";
      break;
    case "show_underutilized":
      title = "Rotation Insights";
      description = "View items you haven't worn recently to improve wardrobe rotation.";
      href = "/dashboard";
      break;
    case "show_purchase_recommendations":
      title = "Purchase Recommendations";
      description = "See what items the AI recommends you buy to fill gaps in your wardrobe.";
      href = "/dashboard";
      break;
    case "show_rotation_insights":
      title = "Wardrobe Health";
      description = "Review your Cost Per Wear and rotation efficiency.";
      href = "/dashboard";
      break;
    case "show_cost_per_wear":
      title = "Cost Per Wear Analytics";
      description = "Review your wardrobe economics and CPW metrics.";
      href = "/dashboard";
      break;
    case "show_taste_profile":
      title = "Taste Profile";
      description = "Review your personalized Style DNA and style evolution.";
      href = "/dashboard";
      break;
    case "build_outfit_around_item":
      title = "Outfit Builder";
      description = `Outfit successfully built around your requested item.`;
      href = `/recommendations?view=anchor&keyword=${encodeURIComponent(action.params?.item_keyword || "")}`;
      break;
    default:
      title = "Unknown Action";
      description = "This action is not recognized.";
      break;
  }

  if (action.type === "build_outfit_around_item" && action.params?.outfit_data) {
    return (
      <div className="mt-4 w-full">
        <OutfitCompletionCard data={action.params.outfit_data} />
      </div>
    );
  }

  return (
    <m.div 
      variants={fadeUp}
      className="mt-4 flex items-center justify-between gap-3 p-3 sm:p-4 rounded-none border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] w-full max-w-sm"
    >
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#101010] shrink-0" />
          <h4 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#101010] truncate">{title}</h4>
        </div>
        <p className="text-xs text-[#4A4741]">{description}</p>
      </div>
      
      <Link href={href} className="flex-shrink-0">
        <button className="flex items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] transition-colors cursor-pointer">
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </Link>
    </m.div>
  );
}
