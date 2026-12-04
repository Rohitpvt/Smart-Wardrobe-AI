import axios from "axios";

export type AiErrorKind =
  | "quota_exceeded"
  | "key_invalid"
  | "provider_unavailable"
  | "provider_required"
  | "timeout"
  | "unknown";

export interface ClassifiedAiError {
  kind: AiErrorKind;
  message: string;
  title?: string;
}

export function getApiErrorDetail(error: unknown): any {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    return data?.detail ?? data ?? null;
  }
  if (error && typeof error === "object" && "response" in error) {
    const data = (error as any).response?.data;
    return data?.detail ?? data ?? null;
  }
  return null;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong"
): string {
  const detail = getApiErrorDetail(error);
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (detail && typeof detail === "object") {
    if (typeof detail.message === "string" && detail.message.trim()) {
      return detail.message;
    }
    if (typeof detail.error === "string" && detail.error.trim()) {
      return detail.error;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function classifyAiError(error: unknown): ClassifiedAiError {
  const detail = getApiErrorDetail(error);
  const status = detail?.status;
  const action = detail?.action;
  const errorCode = detail?.error_code;

  if (
    status === "user_ai_quota_exceeded" ||
    action === "quota_exceeded" ||
    errorCode === "quota_exceeded"
  ) {
    return {
      kind: "quota_exceeded",
      title: "Gemini quota reached",
      message: "Gemini quota reached. Please wait or check Google AI Studio.",
    };
  }

  if (status === "user_ai_key_invalid" || errorCode === "key_invalid") {
    return {
      kind: "key_invalid",
      title: "Invalid Gemini key",
      message: "Your Gemini key is invalid. Please replace it in AI Access settings.",
    };
  }

  if (status === "gemini_temporarily_unavailable") {
    return {
      kind: "provider_unavailable",
      title: "Gemini temporarily unavailable",
      message: "Gemini is temporarily busy. Please try again shortly.",
    };
  }

  if (status === "provider_required") {
    return {
      kind: "provider_required",
      title: "AI key required",
      message: getApiErrorMessage(
        error,
        "Please configure your Gemini API key in AI Access settings."
      ),
    };
  }

  const errAny = error as any;
  if (
    errAny?.code === "ECONNABORTED" ||
    (typeof errAny?.message === "string" && errAny.message.toLowerCase().includes("timeout"))
  ) {
    return {
      kind: "timeout",
      title: "Request timed out",
      message: "Request timed out. Gemini may be slow — please try again.",
    };
  }

  return {
    kind: "unknown",
    message: getApiErrorMessage(error, "Something went wrong"),
  };
}
