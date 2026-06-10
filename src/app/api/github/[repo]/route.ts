import { NextRequest, NextResponse } from "next/server";
import { getRepoData } from "@/lib/github";
import { projects } from "@/config/projects";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ repo: string }> }
) {
  const { repo } = await params;
  const project = projects.find((p) => p.id === repo);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  const data = await getRepoData(project.repo);
  return NextResponse.json(data);
}
