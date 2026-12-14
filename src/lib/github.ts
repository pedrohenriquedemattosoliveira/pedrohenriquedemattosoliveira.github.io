import snapshotJson from '@/content/github-snapshot.json'
import type { Repo, Snapshot } from '@/types/github'

export const snapshot = snapshotJson as unknown as Snapshot

const CACHE_KEY = 'gh:repos:v1'
const TTL = 60 * 60 * 1000

interface ApiRepo {
  name: string
  description: string | null
  language: string | null
  fork: boolean
  stargazers_count: number
  size: number
  created_at: string
  pushed_at: string
  homepage: string | null
  has_pages: boolean
  html_url: string
  default_branch: string
}

function merge(api: ApiRepo[]): Repo[] {
  const known = new Map(snapshot.repos.map((r) => [r.name, r]))
  return api.map((r) => ({
    name: r.name,
    description: r.description,
    language: r.language,
    languages: known.get(r.name)?.languages ?? {},
    fork: r.fork,
    stars: r.stargazers_count,
    size: r.size,
    createdAt: r.created_at,
    pushedAt: r.pushed_at,
    homepage: r.homepage || null,
    hasPages: r.has_pages,
    url: r.html_url,
    defaultBranch: r.default_branch,
  }))
}

export type RepoSource = 'live' | 'cache' | 'snapshot'

function readCache(): { at: number; repos: Repo[] } | null {
  try {
    const value = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null')
    return value && Array.isArray(value.repos) ? value : null
  } catch {
    return null
  }
}

/** Cache válido → API → cache vencido → snapshot do build. Nunca lança. */
export async function loadRepos(
  live: boolean,
): Promise<{ repos: Repo[]; source: RepoSource; failed: boolean }> {
  const cached = readCache()
  if (cached && Date.now() - cached.at < TTL) {
    return { repos: cached.repos, source: 'cache', failed: false }
  }
  if (!live) return { repos: snapshot.repos, source: 'snapshot', failed: false }
  try {
    const res = await fetch(
      `https://api.github.com/users/${snapshot.user.login}/repos?per_page=100&sort=updated`,
      { signal: AbortSignal.timeout(8000) },
    )
    if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`)
    const repos = merge((await res.json()) as ApiRepo[])
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), repos }))
    } catch {
      /* armazenamento cheio ou bloqueado */
    }
    return { repos, source: 'live', failed: false }
  } catch {
    return cached
      ? { repos: cached.repos, source: 'cache', failed: true }
      : { repos: snapshot.repos, source: 'snapshot', failed: true }
  }
}
