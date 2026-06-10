"use client";

import { useEffect, useState, useCallback } from "react";
import { projects, categories } from "@/config/projects";
import type { RepoData } from "@/lib/github";
import { MetricCard } from "./MetricCard";
import { ProjectCard } from "./ProjectCard";

type AllData = Record<string, RepoData>;

export function Dashboard() {
  const [data, setData] = useState<AllData>({});
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch("/api/github");
      if (!res.ok) throw new Error("Failed to fetch");
      const results = await res.json();
      const mapped: AllData = {};
      for (const r of results) {
        mapped[r.projectId] = r;
      }
      setData(mapped);
      setLastRefresh(new Date());
    } catch {
      console.error("Failed to fetch GitHub data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const totalCommits = Object.values(data).reduce(
    (sum, d) => sum + (d.commits?.length || 0),
    0
  );
  const totalPRs = Object.values(data).reduce(
    (sum, d) => sum + (d.pullRequests?.length || 0),
    0
  );
  const liveCount = projects.filter((p) => p.status === "live").length;
  const devCount = projects.filter((p) => p.status !== "live").length;

  const grouped = Object.entries(categories).map(([key, cat]) => ({
    key,
    ...cat,
    projects: projects.filter(
      (p) => p.category === key && (filter === "all" || p.status === filter)
    ),
  }));

  return (
    <div className="text-zinc-100">
      {/* Refresh bar */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-zinc-500">
          {projects.length} applications &middot; full observability
        </p>
        <div className="flex items-center gap-4">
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

      <div>
        {/* Metrics */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          <MetricCard label="Total apps" value={projects.length} detail={`${liveCount} live, ${devCount} in progress`} />
          <MetricCard label="Open PRs" value={totalPRs} detail="Across all repos" />
          <MetricCard label="Recent commits" value={totalCommits} detail="Last 5 per repo" />
          <MetricCard label="GCP projects" value={projects.filter((p) => p.gcp).length} detail="Cloud Run + Cloud SQL" />
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          {[
            { key: "all", label: "All" },
            { key: "live", label: "Live" },
            { key: "development", label: "In development" },
            { key: "migrating", label: "Migrating" },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                filter === f.key
                  ? "bg-zinc-800 border-zinc-700 text-zinc-200"
                  : "border-zinc-800/50 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Project groups */}
        {grouped
          .filter((g) => g.projects.length > 0)
          .map((group) => (
            <section key={group.key} className="mb-8">
              <h2 className="text-xs text-zinc-500 uppercase tracking-wider flex items-center gap-2 mb-3">
                <i className={`ti ti-${group.icon} text-sm`} />
                {group.label}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {group.projects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    data={data[project.id] || null}
                  />
                ))}
              </div>
            </section>
          ))}

        {/* Loading state */}
        {loading && Object.keys(data).length === 0 && (
          <div className="flex items-center justify-center py-20">
            <div className="flex items-center gap-3 text-zinc-500">
              <i className="ti ti-loader-2 text-xl animate-spin" />
              <span className="text-sm">Fetching data from GitHub...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
