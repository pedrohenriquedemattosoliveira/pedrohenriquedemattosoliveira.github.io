<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import FeaturedCard from '@/components/projects/FeaturedCard.vue'
import RepoCard from '@/components/projects/RepoCard.vue'
import SectionShell from '@/components/ui/SectionShell.vue'
import { featuredProjects } from '@/content/projects'
import { filterRepos } from '@/lib/filterRepos'
import { useGithubStore } from '@/stores/github'

const PAGE = 9
const { t } = useI18n()
const github = useGithubStore()

const query = ref('')
const language = ref('')
const limit = ref(PAGE)
const filtered = computed(() => filterRepos(github.own, query.value, language.value))
watch([query, language], () => (limit.value = PAGE))

function reset() {
  query.value = ''
  language.value = ''
}
</script>

<template>
  <SectionShell id="projects" index="02" :title="t('projects.title')">
    <h3 class="label mb-6">{{ t('projects.featured') }}</h3>
    <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="(project, i) in featuredProjects" :key="project.slug" data-reveal>
        <FeaturedCard :project="project" :index="i" class="h-full" />
      </li>
    </ul>

    <h3 class="label mt-20 mb-6">{{ t('projects.all') }}</h3>
    <div class="mb-6 grid gap-4 sm:grid-cols-[1fr_14rem]">
      <label class="block">
        <span class="label mb-2 block">{{ t('projects.search') }}</span>
        <input v-model="query" type="search" class="field" />
      </label>
      <label class="block">
        <span class="label mb-2 block">{{ t('projects.language') }}</span>
        <select v-model="language" class="field">
          <option value="">{{ t('projects.any') }}</option>
          <option v-for="stat in github.languages" :key="stat.name" :value="stat.name">
            {{ stat.name }}
          </option>
        </select>
      </label>
    </div>

    <p v-if="github.loading" role="status" class="label mb-4">{{ t('projects.loading') }}</p>
    <div v-else-if="github.failed" role="status" class="mb-4 flex flex-wrap items-center gap-3">
      <p class="text-ember font-mono text-sm">{{ t('projects.fallback') }}</p>
      <button type="button" class="btn" @click="github.load(true)">
        {{ t('projects.retry') }}
      </button>
    </div>

    <ul v-if="filtered.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="repos">
      <li v-for="repo in filtered.slice(0, limit)" :key="repo.name">
        <RepoCard :repo="repo" />
      </li>
    </ul>
    <div v-else class="panel p-8 text-center">
      <p class="mb-4">{{ t('projects.empty') }}</p>
      <button type="button" class="btn" @click="reset">{{ t('projects.clear') }}</button>
    </div>
    <button v-if="filtered.length > limit" type="button" class="btn mt-6" @click="limit += PAGE">
      {{ t('projects.more') }} ({{ filtered.length - limit }})
    </button>
  </SectionShell>
</template>
