const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const BASE = "https://api.github.com";

function headers() {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (GITHUB_TOKEN) h.Authorization = `Bearer ${GITHUB_TOKEN}`;
  return h;
}

async function ghFetch<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      headers: headers(),
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export interface Commit {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
}

export interface PullRequest {
  number: number;
  title: string;
  state: string;
  author: string;
  createdAt: string;
  updatedAt: string;
  url: string;
  draft: boolean;
}

export interface Branch {
  name: string;
  isDefault: boolean;
  lastCommitDate: string;
}

export interface RepoInfo {
  name: string;
  fullName: string;
  defaultBranch: string;
  language: string | null;
  updatedAt: string;
  pushedAt: string;
  openIssues: number;
  isPrivate: boolean;
  url: string;
}

export interface RepoData {
  repo: RepoInfo | null;
  commits: Commit[];
  pullRequests: PullRequest[];
  branches: Branch[];
  error?: string;
}

export async function getRepoInfo(fullName: string): Promise<RepoInfo | null> {
  const data = await ghFetch<Record<string, unknown>>(`/repos/${fullName}`);
  if (!data) return null;
  return {
    name: data.name as string,
    fullName: data.full_name as string,
    defaultBranch: data.default_branch as string,
    language: data.language as string | null,
    updatedAt: data.updated_at as string,
    pushedAt: data.pushed_at as string,
    openIssues: data.open_issues_count as number,
    isPrivate: data.private as boolean,
    url: data.html_url as string,
  };
}

export async function getCommits(
  fullName: string,
  count = 5
): Promise<Commit[]> {
  const data = await ghFetch<Record<string, unknown>[]>(
    `/repos/${fullName}/commits?per_page=${count}`
  );
  if (!data) return [];
  return data.map((c) => {
    const commit = c.commit as Record<string, unknown>;
    const author = commit.author as Record<string, unknown>;
    return {
      sha: (c.sha as string).slice(0, 7),
      message: ((commit.message as string) || "").split("\n")[0],
      author: (author?.name as string) || "unknown",
      date: author?.date as string,
      url: c.html_url as string,
    };
  });
}

export async function getPullRequests(
  fullName: string
): Promise<PullRequest[]> {
  const data = await ghFetch<Record<string, unknown>[]>(
    `/repos/${fullName}/pulls?state=open&per_page=10&sort=updated&direction=desc`
  );
  if (!data) return [];
  return data.map((pr) => {
    const user = pr.user as Record<string, unknown>;
    return {
      number: pr.number as number,
      title: pr.title as string,
      state: pr.state as string,
      author: (user?.login as string) || "unknown",
      createdAt: pr.created_at as string,
      updatedAt: pr.updated_at as string,
      url: pr.html_url as string,
      draft: pr.draft as boolean,
    };
  });
}

export async function getBranches(fullName: string): Promise<Branch[]> {
  const [branches, repo] = await Promise.all([
    ghFetch<Record<string, unknown>[]>(
      `/repos/${fullName}/branches?per_page=20`
    ),
    getRepoInfo(fullName),
  ]);
  if (!branches) return [];
  return branches.map((b) => {
    const commit = b.commit as Record<string, unknown>;
    return {
      name: b.name as string,
      isDefault: b.name === repo?.defaultBranch,
      lastCommitDate: (commit?.sha as string) || "",
    };
  });
}

export async function getRepoData(fullName: string): Promise<RepoData> {
  try {
    const [repo, commits, pullRequests, branches] = await Promise.all([
      getRepoInfo(fullName),
      getCommits(fullName),
      getPullRequests(fullName),
      getBranches(fullName),
    ]);
    return { repo, commits, pullRequests, branches };
  } catch {
    return {
      repo: null,
      commits: [],
      pullRequests: [],
      branches: [],
      error: `Failed to fetch data for ${fullName}`,
    };
  }
}
