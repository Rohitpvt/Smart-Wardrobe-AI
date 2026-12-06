import { m } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/animations";
import { useIntelligenceDashboard } from "@/hooks/use-intelligence";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { WidgetSkeleton } from "@/components/ui/skeleton-loaders";
import { Bell, Sparkles, CloudSun, Activity, RefreshCw, BrainCircuit, ArrowUpRight, UploadCloud, LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface InfoCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  color: { bg: string; text: string };
  status: string;
  cta: string;
  href: string;
}

function InfoCard({ title, description, icon: Icon, color, status, cta, href }: InfoCardProps) {
  return (
    <m.div variants={fadeUp} className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] hover:border-[#101010] hover:bg-[#E4E1DC] transition-colors duration-300 rounded-none p-5 sm:p-6 flex flex-col h-full relative overflow-hidden group min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-5 relative z-10">
        <div className={cn("w-11 h-11 rounded-none flex items-center justify-center border border-[rgba(16,16,16,0.14)]", color.bg, color.text)}>
          <Icon className="w-5 h-5" />
        </div>
        {status && (
          <span className="text-[10px] uppercase tracking-[0.18em] font-bold px-2.5 py-1 bg-[#DCD9D3] text-[#101010] rounded-none border border-[rgba(16,16,16,0.14)] tabular-nums">
            {status}
          </span>
        )}
      </div>
      <h3 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-2 relative z-10">{title}</h3>
      <p className="text-sm text-[#4A4741] mb-8 flex-1 leading-relaxed relative z-10">{description}</p>
      
      <Link href={href} className="relative z-10 inline-block w-fit">
        <div className="flex items-center text-[11px] font-bold uppercase tracking-[0.18em] text-[#4A4741] group-hover:text-[#101010] transition-colors">
          {cta} <ArrowUpRight className="w-4 h-4 ml-1 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
        </div>
      </Link>
    </m.div>
  );
}

export function WardrobeIntelligenceCenter() {
  const { data, isLoading, isError } = useIntelligenceDashboard();

  if (isLoading) {
    return (
      <GlassPanel className="p-8 relative overflow-hidden group">
        <div className="flex items-center justify-center py-6">
          <WidgetSkeleton />
        </div>
      </GlassPanel>
    );
  }

  if (isError || !data) {
    return null;
  }

  const feed = data.feed ?? [];
  const opportunities = data.opportunities ?? [];
  const weekly_report = data.weekly_report ?? null;

  const hasContent = feed.length > 0 || opportunities.length > 0 || !!weekly_report;

  if (!hasContent) {
    return (
      <div className="mb-12">
        <div className="mb-6">
          <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-1">Wardrobe Intelligence Center</h2>
          <p className="text-sm text-[#4A4741]">Proactive insights, opportunities, and AI coaching based on your wardrobe activity.</p>
        </div>
        <GlassPanel className="p-6 sm:p-12 md:p-16 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none flex items-center justify-center mb-6">
            <BrainCircuit className="w-10 h-10 text-[#101010]" />
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-3">Your intelligence feed is warming up</h3>
          <p className="text-[#4A4741] max-w-md mx-auto mb-8 text-sm">Add more wardrobe items and use AI Stylist to unlock deeper wardrobe insights.</p>
          <Link href="/wardrobe" className="w-full sm:w-auto">
            <button className="ds-btn-primary w-full sm:w-auto flex items-center justify-center gap-2">
              <UploadCloud className="w-4 h-4" />
              Upload Clothing
            </button>
          </Link>
        </GlassPanel>
      </div>
    );
  }

  const alerts = feed.filter(f => f.item_type === "alert");
  const alertCount = alerts.length;
  const oppCount = opportunities.length;

  const cards = [
    {
      title: "Risk Alerts",
      description: "High-priority wardrobe gaps, wear-and-tear, or neglected items.",
      icon: Bell,
      color: { bg: "bg-[#E4E1DC]", text: "text-[#101010]" },
      status: alertCount > 0 ? `${alertCount} Active` : "All Good",
      cta: alertCount > 0 ? "Review Alerts" : "View Details",
      href: "/intelligence"
    },
    {
      title: "Style Opportunities",
      description: "AI-identified outfit upgrades and pairing suggestions.",
      icon: Sparkles,
      color: { bg: "bg-[#E4E1DC]", text: "text-[#101010]" },
      status: oppCount > 0 ? `${oppCount} Found` : "Scanning...",
      cta: oppCount > 0 ? "Explore Opportunities" : "View Details",
      href: "/shopping-intelligence"
    },
    {
      title: "Seasonal Readiness",
      description: "How prepared your current closet is for upcoming weather changes.",
      icon: CloudSun,
      color: { bg: "bg-[#E4E1DC]", text: "text-[#101010]" },
      status: "Analyzing",
      cta: "Improve",
      href: "/wardrobe"
    },
    {
      title: "Wardrobe Health",
      description: "Overall quality, versatility, and diversity score of your closet.",
      icon: Activity,
      color: { bg: "bg-[#E4E1DC]", text: "text-[#101010]" },
      status: "Optimizing",
      cta: "Review Health",
      href: "/intelligence"
    },
    {
      title: "Rotation Insights",
      description: "Frequency of item wear and average cost-per-wear metrics.",
      icon: RefreshCw,
      color: { bg: "bg-[#E4E1DC]", text: "text-[#101010]" },
      status: weekly_report?.snapshot_json?.rotation_score ? `${weekly_report.snapshot_json.rotation_score}/100` : "Needs Data",
      cta: "View Insights",
      href: "/intelligence"
    },
    {
      title: "AI Coaching",
      description: "Personalized styling advice and progression milestones.",
      icon: BrainCircuit,
      color: { bg: "bg-[#E4E1DC]", text: "text-[#101010]" },
      status: weekly_report?.coaching_advice ? "Advice Ready" : "Awaiting Data",
      cta: "Read Coaching",
      href: "/daily-stylist"
    }
  ];

  return (
    <div className="mb-12">
      <div className="mb-8">
        <h2 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-1">Wardrobe Intelligence Center</h2>
        <p className="text-sm text-[#4A4741]">Proactive insights, opportunities, and AI coaching based on your wardrobe activity.</p>
      </div>

      <m.div 
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {cards.map((card, idx) => (
          <InfoCard key={idx} {...card} />
        ))}
      </m.div>
    </div>
  );
}
