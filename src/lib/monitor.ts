export interface SiteStatus {
  id: string;
  url: string;
  status: "up" | "down" | "degraded" | "unknown";
  statusCode: number | null;
  responseTime: number | null;
  ssl: {
    valid: boolean;
    daysUntilExpiry: number | null;
    issuer: string | null;
  } | null;
  lastChecked: string;
  error?: string;
}

export interface LighthouseScore {
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  seo: number | null;
}

export interface SiteMonitorData {
  status: SiteStatus;
  lighthouse: LighthouseScore | null;
}

export async function checkSiteStatus(url: string): Promise<SiteStatus> {
  const start = Date.now();
  const id = url;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
    });

    clearTimeout(timeout);
    const responseTime = Date.now() - start;
    const statusCode = res.status;

    let status: SiteStatus["status"] = "up";
    if (statusCode >= 500) status = "down";
    else if (statusCode >= 400) status = "degraded";
    else if (responseTime > 5000) status = "degraded";

    return {
      id,
      url,
      status,
      statusCode,
      responseTime,
      ssl: null,
      lastChecked: new Date().toISOString(),
    };
  } catch (err) {
    const responseTime = Date.now() - start;
    const errorMessage = err instanceof Error ? err.message : "Unknown error";

    let status: SiteStatus["status"] = "down";
    if (errorMessage.includes("abort")) status = "degraded";

    return {
      id,
      url,
      status,
      statusCode: null,
      responseTime,
      ssl: null,
      lastChecked: new Date().toISOString(),
      error: errorMessage,
    };
  }
}

export async function checkSsl(
  hostname: string
): Promise<SiteStatus["ssl"]> {
  try {
    const res = await fetch(
      `https://ssl-checker.io/api/v1/check/${hostname}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return {
      valid: data.result === "valid",
      daysUntilExpiry: data.days_left ?? null,
      issuer: data.issuer ?? null,
    };
  } catch {
    return null;
  }
}
