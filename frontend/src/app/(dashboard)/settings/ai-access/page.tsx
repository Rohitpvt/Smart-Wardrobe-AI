"use client";

import { useState } from "react";
import { api } from "@/lib/axios";
import { getApiErrorMessage } from "@/lib/api-error";
import { useAiKeyStatus } from "@/hooks/use-ai-key-status";
import { toast } from "sonner";
import { KeyRound, CheckCircle2, XCircle, AlertTriangle, ShieldCheck, Loader2 } from "lucide-react";
import { AIAccessSkeleton } from "@/components/ui/skeleton-loaders";

interface KeyStatus {
  connected: boolean;
  key_fingerprint: string | null;
  last_verified_at: string | null;
  last_error: string | null;
}

export default function AIAccessSettingsPage() {
  const { data, isLoading: loading, refetch } = useAiKeyStatus();
  const status: KeyStatus | null = data?.gemini ?? null;
  const [apiKey, setApiKey] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey || apiKey.length < 10) {
      toast.error("Please enter a valid API key");
      return;
    }
    
    setIsSubmitting(true);
    try {
      await api.post("/user-ai-keys/gemini", { api_key: apiKey });
      toast.success("Gemini key saved and verified successfully!");
      setApiKey("");
      await refetch();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Failed to verify or save key."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTest = async () => {
    setIsSubmitting(true);
    try {
      await api.post("/user-ai-keys/gemini/test");
      toast.success("Connection tested successfully!");
      await refetch();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Key test failed."));
      await refetch();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async () => {
    if (!confirm("Are you sure you want to remove your Gemini API key? AI features will be disabled until you add a new one.")) return;
    
    setIsSubmitting(true);
    try {
      await api.delete("/user-ai-keys/gemini");
      toast.success("Gemini key removed.");
      await refetch();
    } catch (error) {
      toast.error("Failed to remove key.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <AIAccessSkeleton />;
  }

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-6 sm:mb-8 pb-6 border-b border-[rgba(16,16,16,0.14)]">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8A8781] mb-2">Credentials</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">AI Provider Access</h1>
        <p className="text-sm text-[#4A4741]">Manage your connected AI providers to power Smart Wardrobe AI.</p>
      </div>

      <div className="grid gap-6">
        
        {/* Gemini Provider Card */}
        <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 sm:p-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#E4E1DC] rounded-none border border-[rgba(16,16,16,0.14)] flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-[#101010]" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Google Gemini</h2>
                <div className="flex items-center gap-2 mt-1">
                  {status?.connected && !status.last_error ? (
                    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#101010] bg-[#DCD9D3] px-2.5 py-1 rounded-none border border-[rgba(16,16,16,0.14)]">
                      <CheckCircle2 className="w-3 h-3" /> Connected
                    </span>
                  ) : status?.connected && status.last_error ? (
                    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#101010] bg-[#E4E1DC] px-2.5 py-1 rounded-none border border-[#101010]">
                      <AlertTriangle className="w-3 h-3" /> Key Invalid
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A8781] bg-[#E4E1DC] px-2.5 py-1 rounded-none border border-[rgba(16,16,16,0.14)]">
                      <XCircle className="w-3 h-3" /> Not Connected
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {status?.connected ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#E4E1DC] rounded-none border border-[rgba(16,16,16,0.14)]">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-[#8A8781] mb-1 font-medium uppercase tracking-[0.18em]">Key Fingerprint</p>
                    <p className="text-sm font-mono text-[#101010] break-all">{status.key_fingerprint}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#8A8781] mb-1 font-medium uppercase tracking-[0.18em]">Last Verified</p>
                    <p className="text-sm text-[#101010] tabular-nums">
                      {status.last_verified_at ? new Date(status.last_verified_at).toLocaleString() : 'Never'}
                    </p>
                  </div>
                </div>
                {status.last_error && (
                  <div className="mt-4 p-3 bg-[#DCD9D3] border border-[#101010] rounded-none flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-[#101010] shrink-0" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#101010] mb-1">Key Validation Failed</p>
                      <p className="text-xs text-[#4A4741]">{status.last_error}</p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <button
                  onClick={handleTest}
                  disabled={isSubmitting}
                  className="ds-btn-secondary w-full sm:w-auto flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Test Connection
                </button>
                <button
                  onClick={handleRemove}
                  disabled={isSubmitting}
                  className="ds-btn-ghost w-full sm:w-auto justify-center border border-[rgba(16,16,16,0.14)] hover:border-[#101010] text-[#101010] disabled:opacity-50"
                >
                  Remove Key
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label htmlFor="apiKey" className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#8A8781] mb-2">
                  Gemini API Key
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A8781]" />
                  <input
                    id="apiKey"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full pl-10 pr-4 py-3 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none text-sm text-[#101010] placeholder:text-[#8A8781] focus:outline-none focus:border-[#101010] transition-colors"
                  />
                </div>
                <p className="text-xs text-[#8A8781] mt-2">
                  Your key is securely encrypted before being stored. It will only be used to process your AI requests.
                </p>
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting || !apiKey}
                className="ds-btn-primary w-full sm:w-auto disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Save &amp; Verify
              </button>
            </form>
          )}
        </div>

        {/* Instructions Card */}
        <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5 sm:p-6">
          <h3 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-4">How to get your Gemini API key</h3>
          <ol className="list-decimal list-inside space-y-3 text-sm text-[#4A4741]">
            <li>Go to <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-[#101010] underline font-bold">Google AI Studio</a>.</li>
            <li>Sign in with your Google account.</li>
            <li>Open the API key section.</li>
            <li>Click <span className="text-[#101010] font-bold bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] px-1.5 py-0.5 rounded-none text-xs">Create API key</span>.</li>
            <li>Copy the generated key.</li>
            <li>Paste it into Smart Wardrobe AI above.</li>
            <li>Click <span className="text-[#101010] font-bold bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] px-1.5 py-0.5 rounded-none text-xs">Save &amp; Verify</span>.</li>
          </ol>
          <div className="mt-6 p-4 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none">
            <p className="text-xs text-[#101010] font-medium">
              Warning: Keep your API key private. Do not share it publicly. You can delete it from Smart Wardrobe AI anytime.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
