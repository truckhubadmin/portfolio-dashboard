"use client";

import type { AhrefsMetrics } from "@/app/api/seo/route";

interface SeoCardProps {
  name: string;
  url: string;
  metrics: AhrefsMetrics;
}

function ratingColor(dr: number | null) {
  if (dr === null) return "text-zinc-600";
  if (dr >= 50) return "text-emerald-400";
  if (dr >= 30) return "text-sky-400";
  if (dr >= 15) return "text-amber-400";
  return "text-red-400";
}

function ratingBg(dr: number | null) {
  if (dr === null) return "from-zinc-800 to-zinc-800";
  if (dr >= 50) return "from-emerald-500/20 to-emerald-500/5";
  if (dr >= 30) return "from-sky-500/20 to-sky-500/5";
  if (dr >= 15) return "from-amber-500/20 to-amber-500/5";
  return "from-red-500/20 to-red-500/5";
}

function formatNumber(n: number | null) {
  if (n === null) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function SeoCard({ name, url, metrics }: SeoCardProps) {
  const hostname = new URL(url).hostname;

  return (
    <div className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors p-5">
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
        <div
          className={`flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-b ${ratingBg(metrics.domainRating)}`}
        >
          <div className="text-center">
            <p className={`text-xl font-bold ${ratingColor(metrics.domainRating)}`}>
              {metrics.domainRating ?? "—"}
            </p>
            <p className="text-[9px] text-zinc-500 uppercase">DR</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">
            URL Rating
          </p>
          <p className={`text-lg font-medium ${ratingColor(metrics.urlRating)}`}>
            {metrics.urlRating ?? "—"}
          </p>
        </div>
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">
            Organic Traffic
          </p>
          <p className="text-lg font-medium text-zinc-100">
            {formatNumber(metrics.organicTraffic)}
          </p>
        </div>
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">
            Keywords
          </p>
          <p className="text-lg font-medium text-zinc-100">
            {formatNumber(metrics.organicKeywords)}
          </p>
        </div>
        <div className="bg-zinc-800/50 rounded-lg p-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">
            Backlinks
          </p>
          <p className="text-lg font-medium text-zinc-100">
            {formatNumber(metrics.backlinks)}
          </p>
        </div>
        <div className="bg-zinc-800/50 rounded-lg p-3 col-span-2">
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">
            Referring Domains
          </p>
          <p className="text-lg font-medium text-zinc-100">
            {formatNumber(metrics.referringDomains)}
          </p>
        </div>
      </div>

      {metrics.error && (
        <div className="mt-3 px-3 py-2 bg-red-500/5 border border-red-500/10 rounded-lg">
          <p className="text-[10px] text-red-400/70 truncate">{metrics.error}</p>
        </div>
      )}
    </div>
  );
}
