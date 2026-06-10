"use client";

import { useEffect, useState, useCallback } from "react";
import type { SeoResult } from "@/app/api/seo/route";
import { SeoCard } from "./SeoCard";

export function SeoDashboard() {
  const [data, setData] = useState<SeoResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/seo");
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${res.status}`);
      }
      const results = await res.json();
      setData(results);
      setLastRefresh(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch SEO data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const avgDR =
    data.length > 0
      ? Math.round(
          data.reduce((sum, d) => sum + (d.metrics.domainRating ?? 0), 0) /
            data.filter((d) => d.metrics.domainRating !== null).length || 0
        )
      : 0;

  const totalTraffic = data.reduce(
    (sum, d) => sum + (d.metrics.organicTraffic ?? 0),
    0
  );
  const totalBacklinks = data.reduce(
    (sum, d) => sum + (d.metrics.backlinks ?? 0),
    0
  );
  const totalKeywords = data.reduce(
    (sum, d) => sum + (d.metrics.organicKeywords ?? 0),
    0
  );

  if (error) {
    return (
      <div className="rounded-xl bg-zinc-900 border border-red-500/20 p-8 text-center">
        <i className="ti ti-alert-triangle text-3xl text-red-400 mb-3 block" />
        <p className="text-sm text-red-400 mb-1">{error}</p>
        <p className="text-xs text-zinc-500">
          Add your Ahrefs API key as <code className="text-zinc-400">AHREFS_API_KEY</code> environment variable.
        </p>
        <button
          onClick={fetchData}
          className="mt-4 text-xs text-zinc-400 hover:text-zinc-200 px-4 py-2 rounded-lg border border-zinc-700 hover:border-zinc-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Summary metrics */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            Avg Domain Rating
          </p>
          <p className={`text-2xl font-semibold ${avgDR >= 30 ? "text-emerald-400" : avgDR >= 15 ? "text-amber-400" : "text-zinc-100"}`}>
            {loading ? "—" : avgDR}
          </p>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            Total Traffic
          </p>
          <p className="text-2xl font-semibold text-zinc-100">
            {loading ? "—" : totalTraffic.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            Total Keywords
          </p>
          <p className="text-2xl font-semibold text-zinc-100">
            {loading ? "—" : totalKeywords.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">
            Total Backlinks
          </p>
          <p className="text-2xl font-semibold text-zinc-100">
            {loading ? "—" : totalBacklinks.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Refresh bar */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs text-zinc-500 uppercase tracking-wider flex items-center gap-2">
          <i className="ti ti-chart-arrows-vertical text-sm" />
          SEO ratings by site
        </h2>
        <div className="flex items-center gap-3">
          {lastRefresh && (
            <span className="text-xs text-zinc-600">
              Updated {lastRefresh.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={fetchData}
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700"
          >
            <i
              className={`ti ti-refresh text-sm ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* SEO cards grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {loading && data.length === 0
          ? Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl bg-zinc-900 border border-zinc-800 p-5 h-56 animate-pulse"
              />
            ))
          : data.map((site) => (
              <SeoCard
                key={site.id}
                name={site.name}
                url={site.url}
                metrics={site.metrics}
              />
            ))}
      </div>
    </div>
  );
}
