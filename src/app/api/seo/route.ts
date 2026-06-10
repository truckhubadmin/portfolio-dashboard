import { NextResponse } from "next/server";
import { websites } from "@/config/websites";

export interface AhrefsMetrics {
  domainRating: number | null;
  organicTraffic: number | null;
  organicKeywords: number | null;
  backlinks: number | null;
  referringDomains: number | null;
  error?: string;
}

export interface SeoResult {
  id: string;
  name: string;
  url: string;
  metrics: AhrefsMetrics;
}

const AHREFS_API = "https://api.ahrefs.com/v3";

function today() {
  return new Date().toISOString().slice(0, 10);
}

async function fetchDomainRating(
  domain: string,
  token: string
): Promise<number | null> {
  const res = await fetch(
    `${AHREFS_API}/site-explorer/domain-rating?target=${encodeURIComponent(domain)}&date=${today()}&output=json`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.domain_rating?.domain_rating ?? null;
}

async function fetchMetrics(
  domain: string,
  token: string
): Promise<{ organicTraffic: number | null; organicKeywords: number | null }> {
  const res = await fetch(
    `${AHREFS_API}/site-explorer/metrics?target=${encodeURIComponent(domain)}&date=${today()}&output=json&mode=subdomains`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) return { organicTraffic: null, organicKeywords: null };
  const data = await res.json();
  return {
    organicTraffic: data.metrics?.org_traffic ?? null,
    organicKeywords: data.metrics?.org_keywords ?? null,
  };
}

async function fetchBacklinksStats(
  domain: string,
  token: string
): Promise<{ backlinks: number | null; referringDomains: number | null }> {
  const res = await fetch(
    `${AHREFS_API}/site-explorer/backlinks-stats?target=${encodeURIComponent(domain)}&date=${today()}&output=json&mode=subdomains`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) return { backlinks: null, referringDomains: null };
  const data = await res.json();
  return {
    backlinks: data.metrics?.live ?? null,
    referringDomains: data.metrics?.live_refdomains ?? null,
  };
}

async function getSeoForSite(
  site: { id: string; name: string; url: string },
  token: string
): Promise<SeoResult> {
  const domain = new URL(site.url).hostname;
  try {
    const [dr, metrics, backlinks] = await Promise.all([
      fetchDomainRating(domain, token),
      fetchMetrics(domain, token),
      fetchBacklinksStats(domain, token),
    ]);
    return {
      id: site.id,
      name: site.name,
      url: site.url,
      metrics: {
        domainRating: dr,
        organicTraffic: metrics.organicTraffic,
        organicKeywords: metrics.organicKeywords,
        backlinks: backlinks.backlinks,
        referringDomains: backlinks.referringDomains,
      },
    };
  } catch {
    return {
      id: site.id,
      name: site.name,
      url: site.url,
      metrics: {
        domainRating: null,
        organicTraffic: null,
        organicKeywords: null,
        backlinks: null,
        referringDomains: null,
        error: "Failed to fetch",
      },
    };
  }
}

export async function GET() {
  const token = process.env.AHREFS_API_KEY;
  if (!token) {
    return NextResponse.json(
      { error: "AHREFS_API_KEY not configured" },
      { status: 500 }
    );
  }

  const results = await Promise.all(
    websites.map((site) => getSeoForSite(site, token))
  );

  results.sort(
    (a, b) => (b.metrics.domainRating ?? 0) - (a.metrics.domainRating ?? 0)
  );

  return NextResponse.json(results);
}
