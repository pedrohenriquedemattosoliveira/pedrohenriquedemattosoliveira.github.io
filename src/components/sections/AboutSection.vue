<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionShell from '@/components/ui/SectionShell.vue'
import { isFilled, profile } from '@/content/profile'
import type { Locale } from '@/i18n'
import { useGithubStore } from '@/stores/github'

const { t, locale } = useI18n()
const github = useGithubStore()
const dev = import.meta.env.DEV

const lang = computed(() => locale.value as Locale)
const paragraphs = computed(() => profile.about.map((p) => p[lang.value]).filter(isFilled))
</script>

<template>
  <SectionShell id="about" index="01" :title="t('nav.about')">
    <div class="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <div class="space-y-6" data-reveal>
        <template v-if="paragraphs.length">
          <p v-for="(p, i) in paragraphs" :key="i" :class="i === 0 ? 'text-lead' : 'text-muted'">
            {{ p }}
          </p>
        </template>
        <p v-else class="text-lead max-w-[48ch]">
          {{ t('about.fallback', { n: github.own.length }) }}
        </p>
        <p v-if="dev && !paragraphs.length" class="tag text-ember inline-block">
          {{ t('about.todo') }}
        </p>
      </div>
      <dl class="panel h-fit divide-y divide-(--line) font-mono text-sm" data-reveal>
        <div v-if="isFilled(profile.location)" class="flex justify-between gap-4 p-4">
          <dt class="text-muted">⌖</dt>
          <dd>{{ profile.location }}</dd>
        </div>
        <div
          v-for="stat in github.languages.slice(0, 5)"
          :key="stat.name"
          class="flex justify-between gap-4 p-4"
        >
          <dt>{{ stat.name }}</dt>
          <dd class="text-muted">{{ t('skills.repos', stat.repos.length) }}</dd>
        </div>
      </dl>
    </div>

    <template v-if="profile.experience.length">
      <h3 class="label mt-16 mb-6">{{ t('about.experience') }}</h3>
      <ol class="border-line space-y-8 border-l pl-6">
        <li v-for="item in profile.experience" :key="item.period + item.organization" data-reveal>
          <p class="label">{{ item.period }}</p>
          <p class="text-lead font-bold">{{ item.role[lang] }} · {{ item.organization }}</p>
          <p class="text-muted">{{ item.description[lang] }}</p>
        </li>
      </ol>
    </template>
  </SectionShell>
</template>
