import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export function useAiKeyStatus(enabled = true) {
  return useQuery({
    queryKey: ["user-ai-key-status"],
    queryFn: async () => (await api.get("/user-ai-keys/status")).data,
    enabled,
  });
}
