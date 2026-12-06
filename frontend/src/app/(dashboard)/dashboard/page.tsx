import DashboardClient from "./dashboard-client";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { 
  fetchDashboardSummaryServer, 
  fetchDashboardTrendServer, 
  fetchDashboardIntelligenceServer,
  fetchWearAnalyticsServer,
  fetchPurchaseRecommendationsServer,
  fetchPredictiveInsightsServer,
  fetchTasteProfileServer,
  fetchIntelligenceDashboardServer
} from "@/lib/server-api";

export const metadata = {
  title: "Dashboard | Wardrobe AI",
};

export default async function DashboardPage() {
  const queryClient = new QueryClient();

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: ["dashboard"],
      queryFn: fetchDashboardSummaryServer,
    }),
    queryClient.prefetchQuery({
      queryKey: ["dashboard-trend"],
      queryFn: fetchDashboardTrendServer,
    }),
    queryClient.prefetchQuery({
      queryKey: ["dashboard-intelligence"],
      queryFn: fetchDashboardIntelligenceServer,
    }),
    queryClient.prefetchQuery({
      queryKey: ["dashboard-analytics"],
      queryFn: fetchWearAnalyticsServer,
    }),
    queryClient.prefetchQuery({
      queryKey: ["dashboard-purchase-recs"],
      queryFn: fetchPurchaseRecommendationsServer,
    }),
    queryClient.prefetchQuery({
      queryKey: ["dashboard-predictive"],
      queryFn: fetchPredictiveInsightsServer,
    }),
    queryClient.prefetchQuery({
      queryKey: ["dashboard-taste-profile"],
      queryFn: fetchTasteProfileServer,
    }),
    queryClient.prefetchQuery({
      queryKey: ["intelligence-dashboard"],
      queryFn: fetchIntelligenceDashboardServer,
    }),
  ]);

  return (
    <>
      <header className="mb-6 sm:mb-8 pb-4 sm:pb-6 border-b border-[rgba(16,16,16,0.14)]">
        <p className="sable-lbl text-[#8A8781] mb-2">Workspace // Analytics</p>
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">Wardrobe Dashboard</h1>
        <p className="text-sm text-[#4A4741] mt-1">Your personal closet insights and analytics</p>
      </header>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <DashboardClient />
      </HydrationBoundary>
    </>
  );
}
