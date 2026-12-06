"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { ArrowLeft, Key, Activity, AlertTriangle, CheckCircle2, XCircle, Clock, ExternalLink } from "lucide-react";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { AIUsageSkeleton } from "@/components/ui/skeleton-loaders";

interface GeminiKeyInfo {
  connected: boolean;
  key_fingerprint: string | null;
  last_verified_at: string | null;
  last_used_at: string | null;
  last_error: string | null;
  is_active: boolean;
}

interface ActivityEvent {
  id: string;
  time: string;
  feature: string;
  credential_source: string;
  status: string;
  tokens: number | null;
  latency_ms: number | null;
  error: string | null;
}

interface ByokActivity {
  ai_access_mode: string;
  gemini_key: GeminiKeyInfo;
  activity: ActivityEvent[];
}

function getKeyState(key: GeminiKeyInfo): "connected" | "not_connected" | "invalid" | "quota" {
  if (!key.connected && !key.key_fingerprint) return "not_connected";
  if (!key.is_active && key.last_error) {
    const err = key.last_error.toLowerCase();
    if (err.includes("quota") || err.includes("rate") || err.includes("429") || err.includes("resource_exhausted")) {
      return "quota";
    }
    return "invalid";
  }
  if (key.connected) return "connected";
  return "not_connected";
}

function formatCredentialSource(src: string): string {
  if (src === "user_gemini") return "User Gemini Key";
  if (src?.startsWith("platform_")) return "Platform Fallback";
  return "Not available";
}

function formatFeatureName(name: string): string {
  return name
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getStatusColor(status: string): string {
  if (status.includes("success")) return "bg-[#DCD9D3] text-[#101010] border border-[rgba(16,16,16,0.14)]";
  if (status === "started") return "bg-[#E4E1DC] text-[#4A4741] border border-[rgba(16,16,16,0.14)]";
  if (status.includes("quota")) return "bg-[#E4E1DC] text-[#101010] border border-[#101010]";
  return "bg-[#101010] text-[#EFEDE8] border border-[#101010]";
}

function formatStatusLabel(status: string): string {
  const map: Record<string, string> = {
    "success": "Success",
    "user_key_success": "Success",
    "fallback_success": "Fallback Success",
    "user_ai_quota_exceeded": "Quota Exceeded",
    "user_ai_key_invalid": "Key Invalid",
    "gemini_temporarily_unavailable": "Gemini Busy",
    "started": "In Progress",
    "failed": "Failed",
    "user_key_failed": "Key Failed",
    "fallback_failed": "Fallback Failed",
  };
  return map[status] || status.replace(/_/g, " ");
}

export default function AiActivityPage() {
  const { data, isLoading, isError } = useQuery<ByokActivity>({
    queryKey: ["byok-activity"],
    queryFn: async () => {
      const res = await api.get("/ai-usage/byok-activity");
      return res.data;
    },
  });

  if (isLoading) {
    return <AIUsageSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-[#E4E1DC] border border-[#101010] text-[#101010] p-4 rounded-none flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
          <p className="text-sm">Failed to load AI activity. Please try again later.</p>
        </div>
      </div>
    );
  }

  const keyState = getKeyState(data.gemini_key);

  const stateConfig = {
    connected: {
      badge: "Connected",
      badgeClass: "bg-[#DCD9D3] text-[#101010] border border-[rgba(16,16,16,0.14)]",
      icon: CheckCircle2,
      iconClass: "text-[#101010]",
      borderClass: "border-[rgba(16,16,16,0.14)]",
      text: "AI features are using your own Gemini API key. Your Gemini quota is managed by Google AI Studio, not by Smart Wardrobe AI.",
      buttonText: "Manage Gemini Key",
    },
    not_connected: {
      badge: "Not Connected",
      badgeClass: "bg-[#E4E1DC] text-[#8A8781] border border-[rgba(16,16,16,0.14)]",
      icon: XCircle,
      iconClass: "text-[#8A8781]",
      borderClass: "border-[rgba(16,16,16,0.14)]",
      text: "Add your Gemini API key to unlock AI Stylist, outfit recommendations, and clothing analysis.",
      buttonText: "Add Gemini Key",
    },
    invalid: {
      badge: "Needs Attention",
      badgeClass: "bg-[#101010] text-[#EFEDE8] border border-[#101010]",
      icon: XCircle,
      iconClass: "text-[#101010]",
      borderClass: "border-[#101010]",
      text: "Your Gemini API key is invalid or no longer has permission. Please replace it to continue using AI features.",
      buttonText: "Replace Gemini Key",
    },
    quota: {
      badge: "Gemini quota reached",
      badgeClass: "bg-[#E4E1DC] text-[#101010] border border-[#101010]",
      icon: AlertTriangle,
      iconClass: "text-[#101010]",
      borderClass: "border-[#101010]",
      text: "Your Gemini API key reached its Google quota or rate limit. Please wait, check Google AI Studio, or add another key.",
      buttonText: "Manage Gemini Key",
    },
  };

  const cfg = stateConfig[keyState];
  const StateIcon = cfg.icon;

  return (
    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-[rgba(16,16,16,0.14)]">
        <Link
          href="/settings"
          className="inline-flex items-center text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A4741] hover:text-[#101010] mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back to Settings
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010]">
          AI Access &amp; Activity
        </h1>
        <p className="text-sm text-[#4A4741] mt-2">
          Monitor your Gemini key connection, AI activity, and recent errors.
        </p>
      </div>

      {/* Info Banner */}
      <div className="bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none px-5 py-4">
        <p className="text-sm text-[#4A4741] leading-relaxed">
          AI features are powered by your connected Gemini API key. Your actual Gemini quota is managed by Google AI Studio.
          Smart Wardrobe AI only shows local activity and key health.
        </p>
      </div>

      {/* Gemini Key Status Card */}
      <div className={`bg-[#EFEDE8] border ${cfg.borderClass} rounded-none p-5 sm:p-8`}>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="flex-shrink-0 w-12 h-12 rounded-none bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] flex items-center justify-center">
              <Key className="w-5 h-5 text-[#101010]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h2 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010]">
                  Gemini API Key
                </h2>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-none text-[10px] font-bold uppercase tracking-[0.18em] ${cfg.badgeClass}`}>
                  <StateIcon className={`w-3.5 h-3.5 ${cfg.iconClass}`} />
                  {cfg.badge}
                </span>
              </div>
              <p className="text-sm text-[#4A4741] max-w-lg leading-relaxed">
                {cfg.text}
              </p>

              {/* Key Details (only when connected or has data) */}
              {data.gemini_key.key_fingerprint && (
                <div className="mt-4 space-y-1.5 text-sm">
                  <div className="flex items-center gap-2 text-[#101010]">
                    <Key className="w-3.5 h-3.5 text-[#8A8781]" />
                    <span className="font-mono">{data.gemini_key.key_fingerprint}</span>
                  </div>
                  {data.gemini_key.last_verified_at && (
                    <div className="flex items-center gap-2 text-[#4A4741] tabular-nums">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#101010]" />
                      Last verified: {formatDistanceToNow(new Date(data.gemini_key.last_verified_at), { addSuffix: true })}
                    </div>
                  )}
                  {data.gemini_key.last_used_at && (
                    <div className="flex items-center gap-2 text-[#4A4741] tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#8A8781]" />
                      Last used: {formatDistanceToNow(new Date(data.gemini_key.last_used_at), { addSuffix: true })}
                    </div>
                  )}
                  {data.gemini_key.last_error && (
                    <div className="flex items-center gap-2 text-[#101010] font-medium text-xs">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {data.gemini_key.last_error.slice(0, 120)}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Action Button */}
          <Link
            href="/settings/ai-access"
            className="ds-btn-primary w-full sm:w-auto flex-shrink-0 inline-flex items-center justify-center gap-2 self-start"
          >
            {cfg.buttonText}
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div>
        <h3 className="text-lg font-extrabold uppercase tracking-[-0.02em] text-[#101010] mb-1 flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#101010]" />
          Recent Activity
        </h3>
        <p className="text-sm text-[#4A4741] mb-4">
          Local AI activity log. This does not reflect your full Google AI Studio usage.
        </p>

        {data.activity.length === 0 ? (
          <div className="text-center py-12 bg-[#E4E1DC] rounded-none border border-[rgba(16,16,16,0.14)]">
            <p className="text-sm text-[#4A4741]">No AI activity recorded yet.</p>
          </div>
        ) : (
          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-sm text-left">
                <thead className="bg-[#E4E1DC] text-[#8A8781] text-[10px] font-medium uppercase tracking-[0.18em] border-b border-[rgba(16,16,16,0.14)]">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Feature</th>
                    <th className="px-4 py-3">Credential</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Tokens</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Latency</th>
                    <th className="px-4 py-3 hidden md:table-cell">Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(16,16,16,0.14)]">
                  {data.activity.map((event) => (
                    <tr key={event.id} className="hover:bg-[#E4E1DC]/60 transition-colors">
                      <td className="px-4 py-3 text-[#101010] whitespace-nowrap tabular-nums">
                        {format(new Date(event.time), "MMM d, h:mm a")}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-[#101010]">
                          {formatFeatureName(event.feature)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${
                          event.credential_source === "user_gemini"
                            ? "text-[#101010]"
                            : event.credential_source?.startsWith("platform_")
                            ? "text-[#4A4741]"
                            : "text-[#8A8781]"
                        }`}>
                          {formatCredentialSource(event.credential_source)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase tracking-[0.14em] ${getStatusColor(event.status)}`}>
                          {formatStatusLabel(event.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#4A4741] tabular-nums">
                        {event.tokens ? event.tokens.toLocaleString() : <span className="text-[#8A8781] italic text-xs">Not reported</span>}
                      </td>
                      <td className="px-4 py-3 text-[#4A4741] tabular-nums hidden sm:table-cell">
                        {event.latency_ms ? `${(event.latency_ms / 1000).toFixed(1)}s` : <span className="text-[#8A8781]">—</span>}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        {event.error ? (
                          <span className="text-[#101010] text-xs">{event.error}</span>
                        ) : (
                          <span className="text-[#8A8781]">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
