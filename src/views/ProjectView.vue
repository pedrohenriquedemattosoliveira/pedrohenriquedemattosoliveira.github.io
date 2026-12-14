<script setup lang="ts">
import { useSwipe } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import NotFoundView from './NotFoundView.vue'
import { featuredProjects } from '@/content/projects'
import type { Locale } from '@/i18n'
import { renderReadme } from '@/lib/markdown'
import { useGithubStore } from '@/stores/github'

const props = defineProps<{ slug: string }>()
const { t, locale } = useI18n()
const router = useRouter()
const github = useGithubStore()

const bundled = import.meta.glob<string>('../content/readmes/*.md', {
  query: '?raw',
  import: 'default',
})

const index = computed(() => featuredProjects.findIndex((p) => p.slug === props.slug))
const project = computed(() => featuredProjects[index.value])
const repos = computed(() =>
  (project.value?.repos ?? []).map((n) => github.byName(n)).filter((r) => r !== undefined),
)
const neighbour = (step: number) =>
  featuredProjects[(index.value + step + featuredProjects.length) % featuredProjects.length]!

const html = ref('')
const state = ref<'loading' | 'ready' | 'empty' | 'error'>('loading')

async function loadReadme() {
  const name = project.value?.readme
  const main = repos.value[0]
  if (!name || !main) return void (state.value = 'empty')
  state.value = 'loading'
  try {
    const repo = github.byName(name) ?? main
    const local = bundled[`../content/readmes/${name}.md`]
    let source: string
    if (local) source = await local()
    else {
      const raw = repo.url.replace('github.com', 'raw.githubusercontent.com')
      const res = await fetch(`${raw}/${repo.defaultBranch}/README.md`)
      if (!res.ok) throw new Error(String(res.status))
      source = await res.text()
    }
    html.value = renderReadme(source, repo.url, repo.defaultBranch)
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
watch(() => props.slug, loadReadme, { immediate: true })

// Arrastar para os lados troca de projeto no toque.
const page = ref<HTMLElement | null>(null)
useSwipe(page, {
  threshold: 90,
  onSwipeEnd(e, direction) {
    if ((e.target as Element).closest('pre, table')) return
    const step = direction === 'left' ? 1 : direction === 'right' ? -1 : 0
    if (step) void router.push({ name: 'project', params: { slug: neighbour(step).slug } })
  },
})
</script>

<template>
  <NotFoundView v-if="!project" />
  <article v-else ref="page" class="wrap py-12">
    <RouterLink :to="{ name: 'home', hash: '#projects' }" class="label hover:text-accent">
      ← {{ t('projects.back') }}
    </RouterLink>
    <h1 class="text-title mt-6 mb-4 leading-none font-extrabold break-words">
      {{ project.title }}
    </h1>
    <p class="text-lead mb-6 max-w-[60ch]">{{ project.summary[locale as Locale] }}</p>
    <ul class="mb-8 flex flex-wrap gap-1.5">
      <li v-for="tech in project.stack" :key="tech" class="tag">{{ tech }}</li>
    </ul>

    <div class="mb-12 flex flex-wrap gap-3">
      <a
        v-if="repos[0]"
        v-magnetic
        :href="repos[0].url"
        target="_blank"
        rel="noopener"
        class="btn btn-primary"
      >
        {{ t('projects.repo') }} <span aria-hidden="true">↗</span>
      </a>
      <a
        v-if="repos[0]?.homepage"
        :href="repos[0].homepage"
        target="_blank"
        rel="noopener"
        class="btn"
      >
        {{ t('projects.demo') }} <span aria-hidden="true">↗</span>
      </a>
    </div>

    <div v-if="repos.length > 1" class="mb-12">
      <h2 class="label mb-3">{{ t('projects.related') }}</h2>
      <ul class="flex flex-wrap gap-3">
        <li v-for="repo in repos" :key="repo.name">
          <a :href="repo.url" target="_blank" rel="noopener" class="btn">{{ repo.name }}</a>
        </li>
      </ul>
    </div>

    <section
      class="panel min-h-64 p-5 sm:p-10"
      aria-label="README"
      :aria-busy="state === 'loading'"
    >
      <p v-if="state === 'loading'" role="status" class="label">
        {{ t('projects.readmeLoading') }}
      </p>
      <p v-else-if="state === 'empty'">{{ t('projects.readmeEmpty') }}</p>
      <div v-else-if="state === 'error'" role="alert">
        <p class="mb-4">{{ t('projects.readmeError') }}</p>
        <button type="button" class="btn" @click="loadReadme">{{ t('projects.retry') }}</button>
      </div>
      <!-- markdown-it com html:false; o conteúdo vem dos READMEs do próprio autor -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div v-else class="prose max-w-[75ch]" lang="pt-BR" v-html="html" />
    </section>

    <nav class="mt-10 flex flex-wrap justify-between gap-4" :aria-label="t('projects.title')">
      <RouterLink :to="{ name: 'project', params: { slug: neighbour(-1).slug } }" class="btn">
        ← {{ neighbour(-1).title }}
      </RouterLink>
      <RouterLink :to="{ name: 'project', params: { slug: neighbour(1).slug } }" class="btn">
        {{ neighbour(1).title }} →
      </RouterLink>
    </nav>
  </article>
</template>
