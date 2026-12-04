import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import {
  IntelligenceDashboardData,
  WardrobeHealth,
  StyleDNA,
  UsageIntelligence,
  SeasonalReadiness,
  FashionEvolution,
  OutfitSuccessPrediction,
} from "@/types/intelligence";

export function useIntelligenceDashboard() {
  return useQuery({
    queryKey: ["intelligence-dashboard"],
    queryFn: async (): Promise<IntelligenceDashboardData> => {
      const response = await api.get<IntelligenceDashboardData>("/intelligence/dashboard");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useWardrobeHealth() {
  return useQuery({
    queryKey: ["intelligence", "wardrobe-health"],
    queryFn: async (): Promise<WardrobeHealth> => {
      const response = await api.get<WardrobeHealth>("/intelligence/wardrobe-health");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateOpportunity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await api.patch(`/intelligence/opportunities/${id}/status`, { status });
      return { id, status };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["intelligence-dashboard"] });
    },
  });
}

export const useStyleDNA = () => {
  return useQuery({
    queryKey: ["intelligence", "style-dna"],
    queryFn: async () => {
      const response = await api.get<StyleDNA>("/intelligence/style-dna");
      return response.data;
    },
  });
};

export const useUsageIntelligence = () => {
  return useQuery({
    queryKey: ["intelligence", "usage"],
    queryFn: async () => {
      const response = await api.get<UsageIntelligence>("/intelligence/usage");
      return response.data;
    },
  });
};

export const useSeasonalReadiness = () => {
  return useQuery({
    queryKey: ["intelligence", "seasonal"],
    queryFn: async () => {
      const response = await api.get<SeasonalReadiness>("/intelligence/seasonal");
      return response.data;
    },
  });
};

export const useFashionEvolution = () => {
  return useQuery({
    queryKey: ["intelligence", "evolution"],
    queryFn: async () => {
      const response = await api.get<FashionEvolution>("/intelligence/evolution");
      return response.data;
    },
  });
};

export const useOutfitSuccessPrediction = () => {
  return useQuery({
    queryKey: ["intelligence", "outfit-prediction"],
    queryFn: async () => {
      const response = await api.get<OutfitSuccessPrediction>("/intelligence/outfit-prediction");
      return response.data;
    },
  });
};
