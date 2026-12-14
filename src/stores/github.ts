import { defineStore } from 'pinia'
import { computed, shallowRef } from 'vue'
import { loadRepos, snapshot, type RepoSource } from '@/lib/github'
import { aggregateLanguages } from '@/lib/languages'

export const useGithubStore = defineStore('github', () => {
  const repos = shallowRef(snapshot.repos)
  const source = shallowRef<RepoSource>('snapshot')
  const loading = shallowRef(false)
  const failed = shallowRef(false)
  let started = false

  async function load(force = false) {
    if (started && !force) return
    started = true
    loading.value = true
    const live = import.meta.env.PROD || import.meta.env.VITE_GITHUB_LIVE === 'true'
    const result = await loadRepos(live)
    repos.value = result.repos
    source.value = result.source
    failed.value = result.failed
    loading.value = false
  }

  const own = computed(() => repos.value.filter((r) => !r.fork && r.size > 0))
  const languages = computed(() => aggregateLanguages(repos.value))
  const byName = (name: string) => repos.value.find((r) => r.name === name)

  return { repos, own, languages, source, loading, failed, load, byName }
})
