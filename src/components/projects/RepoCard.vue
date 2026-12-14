<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { repoLanguages } from '@/lib/languages'
import type { Repo } from '@/types/github'

const props = defineProps<{ repo: Repo }>()
const { t, d } = useI18n()
const languages = computed(() => repoLanguages(props.repo))
const updated = computed(() => d(new Date(props.repo.pushedAt)))
</script>

<template>
  <article class="panel flex h-full flex-col gap-3 p-4">
    <h4 class="font-mono text-sm font-semibold break-all">{{ repo.name }}</h4>
    <p class="text-muted text-sm">{{ repo.description ?? t('projects.noDescription') }}</p>
    <ul class="flex flex-wrap gap-1.5">
      <li v-for="name in languages" :key="name" class="tag">{{ name }}</li>
    </ul>
    <p class="label !text-[0.65rem]">{{ t('projects.updated', { date: updated }) }}</p>
    <p class="mt-auto flex gap-4 font-mono text-sm">
      <a :href="repo.url" target="_blank" rel="noopener" class="text-accent py-1 underline">
        {{ t('projects.repo') }}<span class="sr-only"> {{ repo.name }}</span>
      </a>
      <a
        v-if="repo.homepage"
        :href="repo.homepage"
        target="_blank"
        rel="noopener"
        class="text-accent py-1 underline"
      >
        {{ t('projects.demo') }}<span class="sr-only"> {{ repo.name }}</span>
      </a>
    </p>
  </article>
</template>
