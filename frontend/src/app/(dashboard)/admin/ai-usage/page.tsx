"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { ShieldAlert, Zap, Clock, TrendingUp, AlertTriangle, Users, Filter, BarChart2 } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function AdminAiUsagePage() {
  const [range, setRange] = useState<"today" | "7d" | "30d" | "all">("30d");
  const [eventsPage, setEventsPage] = useState(1);

  // Queries
  const { data: summary, isLoading: isLoadingSummary, isError: isErrorSummary, error } = useQuery({
    queryKey: ["admin-ai-summary"],
    queryFn: async () => {
      const res = await api.get("/admin/ai-usage/summary");
      return res.data;
    },
    retry: false
  });

  const { data: users, isLoading: isLoadingUsers } = useQuery({
    queryKey: ["admin-ai-users", range],
    queryFn: async () => {
      const res = await api.get(`/admin/ai-usage/users?range=${range}&limit=50`);
      return res.data;
    },
    retry: false
  });

  const { data: features, isLoading: isLoadingFeatures } = useQuery({
    queryKey: ["admin-ai-features"],
    queryFn: async () => {
      const res = await api.get("/admin/ai-usage/features");
      return res.data;
    },
    retry: false
  });

  const { data: plans, isLoading: isLoadingPlans } = useQuery({
    queryKey: ["admin-ai-plans"],
    queryFn: async () => {
      const res = await api.get("/admin/ai-usage/plans");
      return res.data;
    },
    retry: false
  });

  const { data: events, isLoading: isLoadingEvents } = useQuery({
    queryKey: ["admin-ai-events", eventsPage],
    queryFn: async () => {
      const res = await api.get(`/admin/ai-usage/events?page=${eventsPage}&limit=20`);
      return res.data;
    },
    retry: false
  });

  // Access Denied State
  if (error && (error as any)?.response?.status === 403) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#EFEDE8] p-4">
        <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] rounded-none flex items-center justify-center mx-auto mb-6">
            <ShieldAlert className="w-8 h-8 text-[#101010]" />
          </div>
          <h1 className="text-2xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] mb-2">Access Denied</h1>
          <p className="text-sm text-[#4A4741] mb-8">
            You do not have permission to view the Admin AI Usage dashboard. This area is restricted to administrators.
          </p>
          <Link 
            href="/dashboard"
            className="ds-btn-primary w-full"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (isLoadingSummary) {
    return <div className="p-8 animate-pulse text-center text-[11px] uppercase tracking-[0.18em] text-[#8A8781]">Loading admin dashboard...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-[rgba(16,16,16,0.14)]">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#8A8781] mb-2">Administration</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#101010] flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-[#101010]" />
          Admin AI Usage Monitor
        </h1>
        <p className="text-sm text-[#4A4741] mt-2">
          Global platform AI consumption, fallback patterns, and estimated costs.
        </p>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5">
            <div className="flex items-center text-[#8A8781] mb-2">
              <Zap className="w-4 h-4 mr-2 text-[#101010]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.18em]">Requests Today</span>
            </div>
            <div className="text-2xl font-extrabold text-[#101010] tabular-nums">{summary.total_requests_today}</div>
          </div>
          
          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5">
            <div className="flex items-center text-[#8A8781] mb-2">
              <AlertTriangle className="w-4 h-4 mr-2 text-[#101010]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.18em]">Quota Blocked</span>
            </div>
            <div className="text-2xl font-extrabold text-[#101010] tabular-nums">{summary.quota_blocked_count}</div>
          </div>

          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5">
            <div className="flex items-center text-[#8A8781] mb-2">
              <TrendingUp className="w-4 h-4 mr-2 text-[#101010]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.18em]">Total Tokens</span>
            </div>
            <div className="text-2xl font-extrabold text-[#101010] tabular-nums">
              {summary.total_reported_tokens ? summary.total_reported_tokens.toLocaleString() : "Not reported"}
            </div>
          </div>

          <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none p-5">
            <div className="flex items-center text-[#8A8781] mb-2">
              <BarChart2 className="w-4 h-4 mr-2 text-[#101010]" />
              <span className="text-[10px] font-medium uppercase tracking-[0.18em]">Est. Cost</span>
            </div>
            <div className="text-2xl font-extrabold text-[#101010] tabular-nums">
              {summary.estimated_cost !== null ? `$${summary.estimated_cost.toFixed(4)}` : "Not available"}
            </div>
          </div>
        </div>
      )}

      {/* Feature Breakdown */}
      <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden">
        <div className="p-5 border-b border-[rgba(16,16,16,0.14)]">
          <h2 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Feature Analytics</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm text-left">
            <thead className="bg-[#E4E1DC] text-[#8A8781] text-[10px] font-medium uppercase tracking-[0.18em] border-b border-[rgba(16,16,16,0.14)]">
              <tr>
                <th className="px-5 py-3">Feature</th>
                <th className="px-5 py-3">Requests</th>
                <th className="px-5 py-3">Success Rate</th>
                <th className="px-5 py-3">Tokens</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(16,16,16,0.14)]">
              {features?.map((f: any) => (
                <tr key={f.feature_name} className="hover:bg-[#E4E1DC]/60 transition-colors">
                  <td className="px-5 py-4 font-bold text-[#101010]">{f.feature_name}</td>
                  <td className="px-5 py-4 text-[#4A4741] tabular-nums">{f.total_requests}</td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase tracking-[0.14em] tabular-nums border ${f.success_rate > 90 ? 'bg-[#DCD9D3] text-[#101010] border-[rgba(16,16,16,0.14)]' : 'bg-[#101010] text-[#EFEDE8] border-[#101010]'}`}>
                      {f.success_rate.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#4A4741] tabular-nums">
                    {f.total_reported_tokens ? f.total_reported_tokens.toLocaleString() : <span className="text-[#8A8781] italic">Not reported</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Usage by Plan */}
      <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden">
        <div className="p-5 border-b border-[rgba(16,16,16,0.14)]">
          <h2 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010]">Usage by Plan</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm text-left">
            <thead className="bg-[#E4E1DC] text-[#8A8781] text-[10px] font-medium uppercase tracking-[0.18em] border-b border-[rgba(16,16,16,0.14)]">
              <tr>
                <th className="px-5 py-3">Plan</th>
                <th className="px-5 py-3">Users</th>
                <th className="px-5 py-3">Requests</th>
                <th className="px-5 py-3">Blocked</th>
                <th className="px-5 py-3">Avg/User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(16,16,16,0.14)]">
              {plans?.map((p: any) => (
                <tr key={p.plan_name} className="hover:bg-[#E4E1DC]/60 transition-colors">
                  <td className="px-5 py-4 font-bold text-[#101010] capitalize">{p.plan_name}</td>
                  <td className="px-5 py-4 text-[#4A4741] tabular-nums">{p.total_users}</td>
                  <td className="px-5 py-4 text-[#4A4741] tabular-nums">{p.total_requests}</td>
                  <td className="px-5 py-4 tabular-nums">
                    {p.quota_blocked_count > 0 ? (
                      <span className="text-[#101010] font-bold">{p.quota_blocked_count}</span>
                    ) : (
                      <span className="text-[#8A8781]">0</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-[#4A4741] tabular-nums">{p.average_requests_per_user.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Users */}
      <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden">
        <div className="p-5 border-b border-[rgba(16,16,16,0.14)] flex flex-wrap gap-3 justify-between items-center">
          <h2 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#101010]" />
            Top Users by AI Activity
          </h2>
          <div className="flex flex-wrap bg-[#E4E1DC] border border-[rgba(16,16,16,0.14)] p-1 rounded-none w-full sm:w-auto">
            {["today", "7d", "30d", "all"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r as any)}
                className={`flex-1 sm:flex-initial px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] rounded-none transition-colors cursor-pointer ${range === r ? "bg-[#101010] text-[#EFEDE8]" : "text-[#4A4741] hover:text-[#101010]"}`}
              >
                {r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm text-left">
            <thead className="bg-[#E4E1DC] text-[#8A8781] text-[10px] font-medium uppercase tracking-[0.18em] border-b border-[rgba(16,16,16,0.14)]">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Plan</th>
                <th className="px-5 py-3">Requests</th>
                <th className="px-5 py-3">Blocked</th>
                <th className="px-5 py-3">Est. Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(16,16,16,0.14)]">
              {users?.map((u: any) => (
                <tr key={u.user_id} className="hover:bg-[#E4E1DC]/60 transition-colors">
                  <td className="px-5 py-4 font-bold text-[#101010] truncate max-w-[200px]">{u.email}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase tracking-[0.14em] bg-[#DCD9D3] text-[#101010] border border-[rgba(16,16,16,0.14)]">
                      {u.effective_plan}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-[#4A4741] tabular-nums">{u.total_requests}</td>
                  <td className="px-5 py-4 tabular-nums">
                    {u.blocked_requests > 0 ? (
                      <span className="text-[#101010] font-bold">{u.blocked_requests}</span>
                    ) : (
                      <span className="text-[#8A8781]">0</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-[#4A4741] tabular-nums">
                    {u.estimated_cost !== null ? `$${u.estimated_cost.toFixed(4)}` : <span className="text-[#8A8781] italic">Not available</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Events Log */}
      <div className="bg-[#EFEDE8] border border-[rgba(16,16,16,0.14)] rounded-none overflow-hidden">
        <div className="p-5 border-b border-[rgba(16,16,16,0.14)] flex justify-between items-center">
          <h2 className="text-base font-extrabold uppercase tracking-[-0.02em] text-[#101010] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#101010]" />
            Raw Event Logs
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm text-left">
            <thead className="bg-[#E4E1DC] text-[#8A8781] text-[10px] font-medium uppercase tracking-[0.18em] border-b border-[rgba(16,16,16,0.14)]">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Feature</th>
                <th className="px-5 py-3">Provider</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(16,16,16,0.14)]">
              {events?.items?.map((evt: any) => (
                <tr key={evt.id} className="hover:bg-[#E4E1DC]/60 transition-colors">
                  <td className="px-5 py-3 text-[#4A4741] whitespace-nowrap tabular-nums">
                    {format(new Date(evt.created_at), "MMM d, HH:mm:ss")}
                  </td>
                  <td className="px-5 py-3 text-[#101010] truncate max-w-[150px]">{evt.user_email}</td>
                  <td className="px-5 py-3 font-bold text-[#101010]">{evt.feature_name}</td>
                  <td className="px-5 py-3 text-[#4A4741] capitalize">{evt.provider}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-none text-[10px] font-bold uppercase tracking-[0.14em] border ${evt.status.includes('success') ? 'bg-[#DCD9D3] text-[#101010] border-[rgba(16,16,16,0.14)]' : evt.status === 'started' ? 'bg-[#E4E1DC] text-[#4A4741] border-[rgba(16,16,16,0.14)]' : 'bg-[#101010] text-[#EFEDE8] border-[#101010]'}`}>
                      {evt.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-[rgba(16,16,16,0.14)] flex flex-wrap justify-between items-center gap-3 text-xs text-[#4A4741] tabular-nums">
          <span>Showing page {events?.page} of {events?.pages}</span>
          <div className="flex gap-2">
            <button 
              disabled={eventsPage <= 1}
              onClick={() => setEventsPage(p => p - 1)}
              className="ds-btn-secondary py-1.5 px-3 text-[10px] disabled:opacity-50"
            >
              Prev
            </button>
            <button 
              disabled={eventsPage >= (events?.pages || 1)}
              onClick={() => setEventsPage(p => p + 1)}
              className="ds-btn-secondary py-1.5 px-3 text-[10px] disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
