"use client";

import { Lock, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAiKeyStatus } from "@/hooks/use-ai-key-status";

interface AIFeatureLockProps {
  children: React.ReactNode;
}

export default function AIFeatureLock({ children }: AIFeatureLockProps) {
  const router = useRouter();
  const { data, isLoading: loading } = useAiKeyStatus();
  const hasAccess = Boolean(data?.gemini?.connected && !data.gemini.last_error);

  if (loading) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#101010] border-t-transparent rounded-none animate-spin" />
      </div>
    );
  }

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="relative w-full rounded-none overflow-hidden border border-[rgba(16,16,16,0.14)] bg-[#EFEDE8] p-5 sm:p-8 text-center flex flex-col items-center justify-center min-h-[360px] sm:min-h-[400px]">
      <div className="w-16 h-16 bg-[#E4E1DC] rounded-none flex items-center justify-center mb-6 border border-[rgba(16,16,16,0.14)]">
        <Lock className="w-7 h-7 text-[#101010]" />
      </div>
      
      <h2 className="text-xl font-extrabold uppercase tracking-[0.14em] text-[#101010] mb-3">Gemini API Key Required</h2>
      <p className="text-sm text-[#4A4741] max-w-md mb-8 leading-relaxed">
        This feature uses Gemini AI. Add your Gemini API key to continue.
      </p>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
        <button
          onClick={() => router.push("/settings/ai-access")}
          className="px-6 py-3 bg-[#101010] hover:bg-[#2E2E2E] text-[#EFEDE8] text-[11px] font-medium uppercase tracking-[0.18em] rounded-none transition-colors flex items-center justify-center gap-2 group"
        >
          Add Gemini Key
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
        <button
          onClick={() => router.back()}
          className="px-6 py-3 bg-[#E4E1DC] hover:bg-[#DCD9D3] border border-[rgba(16,16,16,0.14)] text-[#101010] text-[11px] font-medium uppercase tracking-[0.18em] rounded-none transition-colors flex items-center justify-center"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
