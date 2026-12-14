import type { Repo } from '@/types/github'

/** Marcações/ferramentas que o GitHub conta como linguagem, mas não são habilidades. */
const IGNORED = new Set(['Dockerfile', 'Procfile', 'Shell', 'Mermaid', 'Roff', 'Batchfile'])

/** "Hack" é detecção errada de arquivos .php; Blade é template PHP. */
const ALIASES: Record<string, string> = {
  Hack: 'PHP',
  Blade: 'PHP',
  HTML: 'HTML/CSS',
  CSS: 'HTML/CSS',
}

export const normalizeLanguage = (name: string): string | null =>
  IGNORED.has(name) ? null : (ALIASES[name] ?? name)

export function repoLanguages(repo: Repo): string[] {
  const names = Object.keys(repo.languages)
  if (!names.length && repo.language) names.push(repo.language)
  return [...new Set(names.map(normalizeLanguage).filter((n): n is string => n !== null))]
}

export interface LanguageStat {
  name: string
  bytes: number
  repos: string[]
}

export function aggregateLanguages(repos: Repo[]): LanguageStat[] {
  const stats = new Map<string, LanguageStat>()
  for (const repo of repos.filter((r) => !r.fork)) {
    for (const [raw, bytes] of Object.entries(repo.languages)) {
      const name = normalizeLanguage(raw)
      if (!name) continue
      const stat = stats.get(name) ?? { name, bytes: 0, repos: [] }
      stat.bytes += bytes
      if (!stat.repos.includes(repo.name)) stat.repos.push(repo.name)
      stats.set(name, stat)
    }
  }
  return [...stats.values()].sort((a, b) => b.bytes - a.bytes)
}
