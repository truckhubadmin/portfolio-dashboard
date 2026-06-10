"use client";

import type { SiteStatus } from "@/lib/monitor";

interface WebsiteCardProps {
  name: string;
  url: string;
  status: SiteStatus | null;
}

function statusStyle(s: string) {
  switch (s) {
    case "up":
      return { bg: "bg-emerald-500/10", text: "text-emerald-400", dot: "bg-emerald-400", label: "Online" };
    case "down":
      return { bg: "bg-red-500/10", text: "text-red-400", dot: "bg-red-400", label: "Down" };
    case "degraded":
      return { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400", label: "Degraded" };
    default:
      return { bg: "bg-zinc-500/10", text: "text-zinc-400", dot: "bg-zinc-400", label: "Checking..." };
  }
}

function responseColor(ms: number | null) {
  if (ms === null) return "text-zinc-600";
  if (ms < 500) return "text-emerald-400";
  if (ms < 2000) return "text-amber-400";
  return "text-red-400";
}

export function WebsiteCard({ name, url, status }: WebsiteCardProps) {
  const st = statusStyle(status?.status ?? "unknown");
  const hostname = new URL(url).hostname;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors p-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-medium text-zinc-100">{name}</h3>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1 mt-0.5"
          >
            {hostname}
            <i className="ti ti-external-link text-[10px]" />
          </a>
        </div>
        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${st.bg} ${st.text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${st.dot} ${status?.status === "up" ? "animate-pulse" : ""}`} />
          {st.label}
        </span>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-3 gap-3">
        {/* Response time */}
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Response</p>
          <p className={`text-lg font-medium ${responseColor(status?.responseTime ?? null)}`}>
            {status?.responseTime !== null && status?.responseTime !== undefined
              ? `${status.responseTime}ms`
              : "—"}
          </p>
        </div>

        {/* Status code */}
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">Status</p>
          <p className={`text-lg font-medium ${
            status?.statusCode && status.statusCode < 400
              ? "text-emerald-400"
              : status?.statusCode
              ? "text-red-400"
              : "text-zinc-600"
          }`}>
            {status?.statusCode ?? "—"}
          </p>
        </div>

        {/* SSL */}
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">SSL</p>
          <p className="text-lg font-medium text-zinc-400">
            {status?.ssl
              ? status.ssl.valid
                ? <span className="text-emerald-400">{status.ssl.daysUntilExpiry}d</span>
                : <span className="text-red-400">Expired</span>
              : <span className="text-zinc-600">—</span>
            }
          </p>
        </div>
      </div>

      {/* Error message */}
      {status?.error && (
        <div className="mt-3 px-3 py-2 bg-red-500/5 border border-red-500/10 rounded-lg">
          <p className="text-[10px] text-red-400/70 truncate">{status.error}</p>
        </div>
      )}

      {/* Last checked */}
      {status?.lastChecked && (
        <p className="text-[10px] text-zinc-600 mt-3">
          Checked {new Date(status.lastChecked).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
