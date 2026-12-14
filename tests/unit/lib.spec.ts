import { describe, expect, it, vi } from 'vitest'
import { layoutStars } from '@/lib/constellation'
import { filterRepos } from '@/lib/filterRepos'
import { toCells } from '@/lib/heatmap'
import { aggregateLanguages, repoLanguages } from '@/lib/languages'
import { renderReadme } from '@/lib/markdown'
import { canRun3d } from '@/composables/useDeviceTier'
import { createSequenceMatcher, KONAMI } from '@/composables/useKonami'
import type { Repo } from '@/types/github'

const repo = (over: Partial<Repo>): Repo => ({
  name: 'x',
  description: null,
  language: null,
  languages: {},
  fork: false,
  stars: 0,
  size: 1,
  createdAt: '2025-01-01T00:00:00Z',
  pushedAt: '2025-01-01T00:00:00Z',
  homepage: null,
  hasPages: false,
  url: 'https://github.com/u/x',
  defaultBranch: 'main',
  ...over,
})

describe('linguagens', () => {
  const repos = [
    repo({ name: 'a', languages: { PHP: 10, Hack: 5, Dockerfile: 99 } }),
    repo({ name: 'b', languages: { HTML: 3, CSS: 4 } }),
    repo({ name: 'fork', fork: true, languages: { Rust: 1000 } }),
  ]

  it('unifica apelidos, ignora ferramentas e forks, e ordena por bytes', () => {
    expect(aggregateLanguages(repos)).toEqual([
      { name: 'PHP', bytes: 15, repos: ['a'] },
      { name: 'HTML/CSS', bytes: 7, repos: ['b'] },
    ])
  })

  it('usa a linguagem principal quando não há detalhamento', () => {
    expect(repoLanguages(repo({ language: 'CSS' }))).toEqual(['HTML/CSS'])
  })
})

describe('filterRepos', () => {
  const repos = [
    repo({ name: 'Estacionamento', languages: { Python: 1 } }),
    repo({ name: 'loja', description: 'Catálogo de música', languages: { PHP: 1 } }),
  ]

  it('busca sem diferenciar acentos e combina com a linguagem', () => {
    expect(filterRepos(repos, 'catalogo', '').map((r) => r.name)).toEqual(['loja'])
    expect(filterRepos(repos, '', 'Python').map((r) => r.name)).toEqual(['Estacionamento'])
    expect(filterRepos(repos, 'loja', 'Python')).toEqual([])
  })
})

describe('renderReadme', () => {
  const html = renderReadme(
    '[doc](docs/a.md) ![img](./i.png) <script>alert(1)</script>',
    'https://github.com/u/x',
    'main',
  )

  it('resolve URLs relativas para o GitHub', () => {
    expect(html).toContain('href="https://github.com/u/x/blob/main/docs/a.md"')
    expect(html).toContain('src="https://raw.githubusercontent.com/u/x/main/i.png"')
  })

  it('não executa HTML cru', () => {
    expect(html).not.toContain('<script>')
  })
})

it('toCells alinha os dias por semana começando no domingo', () => {
  // 2026-01-03 é sábado; o dia seguinte abre a semana 1.
  const cells = toCells([
    { date: '2026-01-03', level: 0, count: 0 },
    { date: '2026-01-04', level: 1, count: 2 },
  ])
  expect(cells.map((c) => [c.week, c.weekday])).toEqual([
    [0, 6],
    [1, 0],
  ])
})

it('layoutStars mantém os nós dentro da área', () => {
  const stars = layoutStars([
    { name: 'PHP', bytes: 100, repos: [] },
    { name: 'Java', bytes: 1, repos: [] },
  ])
  expect(stars[0]!.r).toBeGreaterThan(stars[1]!.r)
  for (const s of stars) {
    expect(s.x).toBeGreaterThan(0)
    expect(s.x).toBeLessThan(800)
  }
})

it('canRun3d desliga a cena em aparelho fraco ou com movimento reduzido', () => {
  const ok = { reducedMotion: false, cores: 8, memory: 8, webgl: true }
  expect(canRun3d(ok)).toBe(true)
  expect(canRun3d({ ...ok, reducedMotion: true })).toBe(false)
  expect(canRun3d({ ...ok, cores: 2 })).toBe(false)
  expect(canRun3d({ ...ok, webgl: false })).toBe(false)
  expect(canRun3d({ ...ok, saveData: true })).toBe(false)
})

it('Konami dispara só com a sequência completa', () => {
  const onMatch = vi.fn()
  const push = createSequenceMatcher(KONAMI, onMatch)
  push('x')
  KONAMI.slice(0, -1).forEach(push)
  expect(onMatch).not.toHaveBeenCalled()
  push('A')
  expect(onMatch).toHaveBeenCalledOnce()
})
