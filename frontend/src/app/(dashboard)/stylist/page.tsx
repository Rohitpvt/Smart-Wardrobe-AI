import StylistClient from "./stylist-client";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import AIFeatureLock from "@/components/ui/AIFeatureLock";

export const metadata = {
  title: "AI Stylist | Wardrobe AI",
};

export default async function StylistPage() {
  const queryClient = new QueryClient();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AIFeatureLock>
        <StylistClient />
      </AIFeatureLock>
    </HydrationBoundary>
  );
}
