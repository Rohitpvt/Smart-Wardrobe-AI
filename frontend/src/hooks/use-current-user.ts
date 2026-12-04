import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export function useCurrentUser(enabled = true) {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async () => (await api.get("/users/me")).data,
    enabled,
  });
}
