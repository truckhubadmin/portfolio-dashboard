import { NextResponse } from "next/server";
import { websites } from "@/config/websites";
import { checkSiteStatus } from "@/lib/monitor";

export async function GET() {
  const results = await Promise.all(
    websites.map(async (site) => {
      const status = await checkSiteStatus(site.url);
      return {
        ...site,
        status,
      };
    })
  );
  return NextResponse.json(results);
}
