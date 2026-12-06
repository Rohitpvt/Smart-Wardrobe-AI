import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { api } from "@/lib/axios";

export function useCurrentUser(enabled = true) {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();

  return useQuery({
    queryKey: ["current-user", userId ?? null],
    queryFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("No token");
      const response = await api.get("/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    },
    enabled: enabled && isLoaded && Boolean(isSignedIn) && Boolean(userId),
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
  });
}
