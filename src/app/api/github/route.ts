import { NextResponse } from "next/server";
import { getRepoData } from "@/lib/github";
import { projects } from "@/config/projects";

export async function GET() {
  const results = await Promise.all(
    projects.map(async (p) => {
      const data = await getRepoData(p.repo);
      return { projectId: p.id, ...data };
    })
  );
  return NextResponse.json(results);
}
