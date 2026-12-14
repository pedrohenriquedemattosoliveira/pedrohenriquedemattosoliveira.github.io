import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadRepos, snapshot } from '@/lib/github'

const apiRepo = {
  name: 'MataViva',
  description: 'nova',
  language: 'Python',
  fork: false,
  stargazers_count: 2,
  size: 10,
  created_at: '2026-01-01T00:00:00Z',
  pushed_at: '2026-01-02T00:00:00Z',
  homepage: '',
  has_pages: false,
  html_url: 'https://github.com/u/MataViva',
  default_branch: 'main',
}

describe('loadRepos', () => {
  beforeEach(() => localStorage.clear())

  it('usa a API, preserva linguagens do snapshot e grava cache', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [apiRepo] })
    vi.stubGlobal('fetch', fetchMock)
    const first = await loadRepos(true)
    expect(first.source).toBe('live')
    expect(first.repos[0]!.languages).toHaveProperty('Python')
    expect((await loadRepos(true)).source).toBe('cache')
    expect(fetchMock).toHaveBeenCalledOnce()
  })

  it('cai no snapshot quando a API responde rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 403 }))
    const result = await loadRepos(true)
    expect(result).toMatchObject({ source: 'snapshot', failed: true })
    expect(result.repos).toHaveLength(snapshot.repos.length)
  })

  it('prefere cache vencido ao snapshot quando a API falha', async () => {
    localStorage.setItem('gh:repos:v1', JSON.stringify({ at: 0, repos: [] }))
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
    expect(await loadRepos(true)).toMatchObject({ source: 'cache', failed: true })
  })

  it('ignora cache corrompido', async () => {
    localStorage.setItem('gh:repos:v1', '{')
    expect((await loadRepos(false)).source).toBe('snapshot')
  })
})
