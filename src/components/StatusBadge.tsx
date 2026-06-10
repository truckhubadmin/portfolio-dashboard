"use client";

import { statusConfig } from "@/lib/utils";

export function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig(status);
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
      {cfg.label}
    </span>
  );
}
