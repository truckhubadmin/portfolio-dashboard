"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Projects", icon: "ti-layout-dashboard" },
  { href: "/websites", label: "Websites", icon: "ti-world" },
  { href: "/seo", label: "SEO", icon: "ti-chart-arrows-vertical" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-zinc-800/50 px-6 py-3 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-violet-600/20 flex items-center justify-center">
              <i className="ti ti-layout-dashboard text-violet-400 text-sm" />
            </div>
            <span className="text-sm font-medium text-zinc-100">Portfolio</span>
          </div>
          <nav className="flex items-center gap-1">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors ${
                    active
                      ? "bg-zinc-800 text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
                  }`}
                >
                  <i className={`ti ${link.icon} text-sm`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
