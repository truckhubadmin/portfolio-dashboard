import { NextResponse } from "next/server";
import { websites } from "@/config/websites";

export interface AhrefsMetrics {
  domainRating: number | null;
  urlRating: number | null;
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

async function fetchDomainRating(
  domain: string,
  token: string
): Promise<Partial<AhrefsMetrics>> {
  const res = await fetch(
    `${AHREFS_API}/site-explorer/domain-rating?target=${encodeURIComponent(domain)}&output=json`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) return {};
  const data = await res.json();
  return {
    domainRating: data.domain_rating ?? null,
  };
}

async function fetchOverview(
  domain: string,
  token: string
): Promise<Partial<AhrefsMetrics>> {
  const res = await fetch(
    `${AHREFS_API}/site-explorer/overview?target=${encodeURIComponent(domain)}&output=json&mode=subdomains`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) return {};
  const data = await res.json();
  return {
    urlRating: data.url_rating ?? null,
    organicTraffic: data.organic?.traffic ?? data.org_traffic ?? null,
    organicKeywords: data.organic?.keywords ?? data.org_keywords ?? null,
    backlinks: data.backlinks ?? data.live ?? null,
    referringDomains: data.referring_domains ?? data.refdomains ?? null,
  };
}

async function getSeoForSite(
  site: { id: string; name: string; url: string },
  token: string
): Promise<SeoResult> {
  const domain = new URL(site.url).hostname;
  try {
    const [dr, overview] = await Promise.all([
      fetchDomainRating(domain, token),
      fetchOverview(domain, token),
    ]);
    return {
      id: site.id,
      name: site.name,
      url: site.url,
      metrics: {
        domainRating: dr.domainRating ?? null,
        urlRating: overview.urlRating ?? null,
        organicTraffic: overview.organicTraffic ?? null,
        organicKeywords: overview.organicKeywords ?? null,
        backlinks: overview.backlinks ?? null,
        referringDomains: overview.referringDomains ?? null,
      },
    };
  } catch {
    return {
      id: site.id,
      name: site.name,
      url: site.url,
      metrics: {
        domainRating: null,
        urlRating: null,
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
