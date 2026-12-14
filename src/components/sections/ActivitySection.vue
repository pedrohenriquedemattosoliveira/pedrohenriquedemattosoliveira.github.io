<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionShell from '@/components/ui/SectionShell.vue'
import { toCells } from '@/lib/heatmap'
import { snapshot } from '@/lib/github'
import { useGithubStore } from '@/stores/github'

const { t, locale } = useI18n()
const github = useGithubStore()

const contributions = snapshot.contributions
const cells = computed(() => toCells(contributions?.days ?? []))
const width = computed(() => (Math.max(0, ...cells.value.map((c) => c.week)) + 1) * 14)
const fill = (level: number) =>
  level
    ? `color-mix(in srgb, var(--accent) ${level * 25}%, var(--surface))`
    : 'color-mix(in srgb, var(--line) 60%, var(--surface))'
// Um único formatador e textos memorizados: são 366 células.
const titles = computed(() => {
  const format = new Intl.DateTimeFormat(locale.value)
  return new Map(
    cells.value.map((c) => [
      c.date,
      t('activity.day', { count: c.count, date: format.format(new Date(`${c.date}T12:00:00`)) }),
    ]),
  )
})

const years = computed(() => {
  const groups = new Map<number, typeof github.own>()
  for (const repo of [...github.own].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const year = new Date(repo.createdAt).getFullYear()
    groups.set(year, [...(groups.get(year) ?? []), repo])
  }
  return [...groups]
})

// Em telas estreitas, começa mostrando os meses mais recentes.
const scroller = ref<HTMLElement | null>(null)
onMounted(async () => {
  await nextTick()
  if (scroller.value) scroller.value.scrollLeft = scroller.value.scrollWidth
})
</script>

<template>
  <SectionShell id="activity" index="04" :title="t('activity.title')">
    <figure v-if="contributions" class="panel p-4 sm:p-6" data-reveal>
      <figcaption class="mb-4 font-mono text-sm">
        {{ t('activity.contributions', { n: contributions.total }) }}
      </figcaption>
      <div
        ref="scroller"
        class="overflow-x-auto pb-2"
        tabindex="0"
        role="group"
        :aria-label="t('activity.heatmap')"
        data-lenis-prevent-touch
      >
        <svg
          :viewBox="`0 0 ${width} 98`"
          class="h-auto w-full min-w-[44rem]"
          role="img"
          :aria-label="`${t('activity.heatmap')}: ${t('activity.contributions', { n: contributions.total })}`"
        >
          <rect
            v-for="cell in cells"
            :key="cell.date"
            :x="cell.week * 14"
            :y="cell.weekday * 14"
            width="11"
            height="11"
            rx="2"
            :style="{ fill: fill(cell.level) }"
          >
            <title>{{ titles.get(cell.date) }}</title>
          </rect>
        </svg>
      </div>
      <p class="label mt-3 flex items-center justify-end gap-1.5" aria-hidden="true">
        {{ t('activity.less') }}
        <span
          v-for="level in [0, 1, 2, 3, 4]"
          :key="level"
          class="size-3 rounded-xs"
          :style="{ background: fill(level) }"
        />
        {{ t('activity.more') }}
      </p>
    </figure>
    <p v-else class="panel p-6">{{ t('activity.unavailable') }}</p>

    <h3 class="label mt-16 mb-6">{{ t('activity.timeline') }}</h3>
    <ol class="border-line space-y-8 border-l">
      <li v-for="[year, repos] in years" :key="year" class="relative pl-6" data-reveal>
        <span class="bg-accent absolute top-2 -left-[5px] size-2.5" aria-hidden="true" />
        <p class="mb-3 flex items-baseline gap-3">
          <span class="text-2xl font-extrabold">{{ year }}</span>
          <span class="label">{{ t('skills.repos', repos.length) }}</span>
        </p>
        <ul class="flex flex-wrap gap-1.5">
          <li v-for="repo in repos" :key="repo.name">
            <a
              :href="repo.url"
              target="_blank"
              rel="noopener"
              class="tag hover:border-accent hover:text-text inline-block !py-1 break-all"
            >
              {{ repo.name }}
            </a>
          </li>
        </ul>
      </li>
    </ol>
  </SectionShell>
</template>
