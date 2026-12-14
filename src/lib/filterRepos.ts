import type { Repo } from '@/types/github'
import { repoLanguages } from './languages'

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export function filterRepos(repos: Repo[], query: string, language: string): Repo[] {
  const q = fold(query.trim())
  return repos.filter(
    (repo) =>
      (!language || repoLanguages(repo).includes(language)) &&
      (!q || fold(`${repo.name} ${repo.description ?? ''}`).includes(q)),
  )
}
