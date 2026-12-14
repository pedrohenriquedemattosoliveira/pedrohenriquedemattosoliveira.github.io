export interface Repo {
  name: string
  description: string | null
  language: string | null
  languages: Record<string, number>
  fork: boolean
  stars: number
  size: number
  createdAt: string
  pushedAt: string
  homepage: string | null
  hasPages: boolean
  url: string
  defaultBranch: string
}

export interface ContributionDay {
  date: string
  level: number
  count: number
}

export interface Snapshot {
  fetchedAt: string
  user: { login: string; url: string; avatarUrl: string; createdAt: string; publicRepos: number }
  repos: Repo[]
  contributions: { total: number; days: ContributionDay[] } | null
}
