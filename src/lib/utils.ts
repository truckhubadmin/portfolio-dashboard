export function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function statusConfig(status: string) {
  switch (status) {
    case "live":
      return { label: "Live", bg: "bg-emerald-500/10", text: "text-emerald-400", dot: "bg-emerald-400" };
    case "development":
      return { label: "In development", bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" };
    case "migrating":
      return { label: "Migrating", bg: "bg-violet-500/10", text: "text-violet-400", dot: "bg-violet-400" };
    default:
      return { label: status, bg: "bg-zinc-500/10", text: "text-zinc-400", dot: "bg-zinc-400" };
  }
}
