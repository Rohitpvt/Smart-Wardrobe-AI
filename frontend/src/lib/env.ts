const DEFAULT_SERVER_API_URL = "http://127.0.0.1:8000/api/v1";

export function getApiBaseUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!rawUrl) {
    if (typeof window !== "undefined") {
      throw new Error("NEXT_PUBLIC_API_URL is not defined in the environment variables.");
    }
    return DEFAULT_SERVER_API_URL;
  }
  return rawUrl.replace(/\/+$/, "");
}
