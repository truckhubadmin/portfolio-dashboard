"use client";

import { useEffect, useState, useCallback } from "react";
import { websites } from "@/config/websites";
import type { SiteStatus } from "@/lib/monitor";
import { WebsiteCard } from "./WebsiteCard";

type MonitorResult = {
  id: string;
  name: string;
  url: string;
  status: SiteStatus;
};

export function WebsitesDashboard() {
  const [data, setData] = useState<MonitorResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/monitor");
      if (!res.ok) throw new Error("Failed to fetch");
      const results = await res.json();
      setData(results);
      setLastRefresh(new Date());
    } catch {
      console.error("Failed to fetch monitor data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const upCount = data.filter((d) => d.status?.status === "up").length;
  const downCount = data.filter((d) => d.status?.status === "down").length;
  const degradedCount = data.filter((d) => d.status?.status === "degraded").length;
  const avgResponse = data.length > 0
    ? Math.round(
        data.reduce((sum, d) => sum + (d.status?.responseTime ?? 0), 0) / data.length
      )
    : 0;

  return (
    <div>
      {/* Summary metrics */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Total sites</p>
          <p className="text-2xl font-semibold text-zinc-100">{websites.length}</p>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Online</p>
          <p className="text-2xl font-semibold text-emerald-400">{upCount}</p>
          {downCount > 0 && <p className="text-xs text-red-400 mt-0.5">{downCount} down</p>}
          {degradedCount > 0 && <p className="text-xs text-amber-400 mt-0.5">{degradedCount} degraded</p>}
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Avg response</p>
          <p className={`text-2xl font-semibold ${avgResponse < 500 ? "text-emerald-400" : avgResponse < 2000 ? "text-amber-400" : "text-red-400"}`}>
            {loading ? "—" : `${avgResponse}ms`}
          </p>
        </div>
        <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-4">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Uptime</p>
          <p className="text-2xl font-semibold text-zinc-100">
            {data.length > 0 ? `${Math.round((upCount / data.length) * 100)}%` : "—"}
          </p>
        </div>
      </div>

      {/* Refresh bar */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs text-zinc-500 uppercase tracking-wider flex items-center gap-2">
          <i className="ti ti-world text-sm" />
          All monitored sites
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
            <i className={`ti ti-refresh text-sm ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Site cards grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {loading && data.length === 0
          ? websites.map((site) => (
              <WebsiteCard key={site.id} name={site.name} url={site.url} status={null} />
            ))
          : data.map((site) => (
              <WebsiteCard key={site.id} name={site.name} url={site.url} status={site.status} />
            ))}
      </div>
    </div>
  );
}
