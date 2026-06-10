"use client";

import { useState } from "react";
import type { Project } from "@/config/projects";
import type { RepoData } from "@/lib/github";
import { StatusBadge } from "./StatusBadge";
import { timeAgo } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  data: RepoData | null;
}

export function ProjectCard({ project, data }: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0"
              style={{ backgroundColor: `${project.color}20`, color: project.color }}
            >
              <i className={`ti ti-${project.icon}`} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-100">{project.name}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">{project.description}</p>
            </div>
          </div>
          <StatusBadge status={project.status} />
        </div>

        {/* Quick stats row */}
        <div className="flex items-center gap-4 text-xs text-zinc-500 mt-3">
          {data?.repo && (
            <>
              <span className="flex items-center gap-1">
                <i className="ti ti-git-commit text-sm" />
                {data.commits.length > 0 ? timeAgo(data.commits[0].date) : "—"}
              </span>
              <span className="flex items-center gap-1">
                <i className="ti ti-git-pull-request text-sm" />
                {data.pullRequests.length} open PR{data.pullRequests.length !== 1 ? "s" : ""}
              </span>
              <span className="flex items-center gap-1">
                <i className="ti ti-git-branch text-sm" />
                {data.branches.length} branches
              </span>
            </>
          )}
          {!data?.repo && !data?.error && (
            <span className="text-zinc-600">Loading...</span>
          )}
          {data?.error && (
            <span className="text-red-400/70">{data.error}</span>
          )}
          {project.domain && (
            <a
              href={`https://${project.domain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto flex items-center gap-1 text-zinc-500 hover:text-zinc-300 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <i className="ti ti-external-link text-sm" />
              {project.domain}
            </a>
          )}
        </div>

        {/* Stack tags */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {project.stack.map((s) => (
            <span
              key={s}
              className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-500"
            >
              {s}
            </span>
          ))}
        </div>
      </div>

      {/* Expanded: recent commits + PRs */}
      {expanded && data && (
        <div className="border-t border-zinc-800 px-5 py-4">
          <div className="grid grid-cols-2 gap-6">
            {/* Commits */}
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
                Recent commits
              </p>
              {data.commits.length === 0 && (
                <p className="text-xs text-zinc-600">No commits found</p>
              )}
              <div className="space-y-2">
                {data.commits.slice(0, 5).map((c) => (
                  <div key={c.sha} className="flex items-start gap-2">
                    <code className="text-[10px] text-violet-400/80 bg-violet-500/10 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                      {c.sha}
                    </code>
                    <div className="min-w-0">
                      <p className="text-xs text-zinc-300 truncate">{c.message}</p>
                      <p className="text-[10px] text-zinc-600">
                        {c.author} &middot; {timeAgo(c.date)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pull Requests */}
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
                Open pull requests
              </p>
              {data.pullRequests.length === 0 && (
                <p className="text-xs text-zinc-600">No open PRs</p>
              )}
              <div className="space-y-2">
                {data.pullRequests.slice(0, 5).map((pr) => (
                  <div key={pr.number} className="flex items-start gap-2">
                    <span className="text-[10px] text-emerald-400/80 bg-emerald-500/10 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                      #{pr.number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs text-zinc-300 truncate">{pr.title}</p>
                      <p className="text-[10px] text-zinc-600">
                        {pr.author} &middot; {timeAgo(pr.createdAt)}
                        {pr.draft && (
                          <span className="ml-1 text-amber-500/70">draft</span>
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* GCP info */}
          {project.gcp && (
            <div className="mt-4 pt-3 border-t border-zinc-800/50">
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
                Infrastructure
              </p>
              <div className="flex gap-4 text-xs">
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <i className="ti ti-cloud text-sm" />
                  {project.gcp.project}
                </span>
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <i className="ti ti-map-pin text-sm" />
                  {project.gcp.region}
                </span>
                {project.gcp.services.map((s) => (
                  <span key={s.name} className="flex items-center gap-1.5 text-zinc-400">
                    <i className={`ti ti-${s.type === "cloud-run" ? "rocket" : "database"} text-sm`} />
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Link to repo */}
          <div className="mt-3 pt-3 border-t border-zinc-800/50">
            <a
              href={`https://github.com/${project.repo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <i className="ti ti-brand-github text-sm" />
              {project.repo}
              <i className="ti ti-external-link text-[10px]" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
