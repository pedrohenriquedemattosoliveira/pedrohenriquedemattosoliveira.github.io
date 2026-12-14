<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionShell from '@/components/ui/SectionShell.vue'
import { layoutStars } from '@/lib/constellation'
import { useGithubStore } from '@/stores/github'

const { t } = useI18n()
const github = useGithubStore()

const stars = computed(() => layoutStars(github.languages))
const selected = ref('')
const current = computed(() => stars.value.find((s) => s.name === selected.value))

const satellites = computed(() => {
  const star = current.value
  if (!star) return []
  return star.repos.slice(0, 16).map((name, i, all) => {
    const angle = (i / all.length) * Math.PI * 2
    const distance = star.r + 26 + (i % 2) * 18
    return { name, x: star.x + Math.cos(angle) * distance, y: star.y + Math.sin(angle) * distance }
  })
})

const toggle = (name: string) => (selected.value = selected.value === name ? '' : name)
</script>

<template>
  <SectionShell id="skills" index="03" :title="t('skills.title')">
    <p class="text-muted mb-8 max-w-[60ch]" data-reveal>{{ t('skills.intro') }}</p>

    <div class="grid gap-6 lg:grid-cols-[2fr_1fr]">
      <!-- A figura é reforço visual; os botões abaixo são o controle acessível. -->
      <svg viewBox="0 0 800 560" class="panel w-full" aria-hidden="true" data-reveal>
        <g stroke="var(--line)">
          <line
            v-for="(star, i) in stars"
            :key="star.name"
            :x1="star.x"
            :y1="star.y"
            :x2="stars[(i + 1) % stars.length]!.x"
            :y2="stars[(i + 1) % stars.length]!.y"
          />
          <line
            v-for="star in stars"
            :key="`c-${star.name}`"
            :x1="star.x"
            :y1="star.y"
            x2="400"
            y2="280"
            stroke-dasharray="3 7"
          />
        </g>
        <g v-for="s in satellites" :key="s.name">
          <line :x1="current!.x" :y1="current!.y" :x2="s.x" :y2="s.y" stroke="var(--ember)" />
          <circle :cx="s.x" :cy="s.y" r="4.5" fill="var(--ember)">
            <title>{{ s.name }}</title>
          </circle>
        </g>
        <g v-for="star in stars" :key="star.name" data-cursor @click="toggle(star.name)">
          <circle
            :cx="star.x"
            :cy="star.y"
            :r="star.r"
            :fill="selected === star.name ? 'var(--accent)' : 'var(--surface)'"
            stroke="var(--accent)"
            stroke-width="2"
          />
          <text
            :x="star.x"
            :y="star.y + star.r + 20"
            text-anchor="middle"
            fill="var(--text)"
            stroke="var(--surface)"
            stroke-width="5"
            paint-order="stroke"
            class="font-mono text-[18px] max-sm:text-[28px]"
          >
            {{ star.name }}
          </text>
        </g>
      </svg>

      <div>
        <ul class="flex flex-wrap gap-2">
          <li v-for="star in stars" :key="star.name">
            <button
              type="button"
              class="btn aria-pressed:!bg-accent aria-pressed:!text-on-accent"
              :aria-pressed="selected === star.name"
              @click="toggle(star.name)"
            >
              {{ star.name }} <span aria-hidden="true">{{ star.repos.length }}</span>
              <span class="sr-only">{{ t('skills.repos', star.repos.length) }}</span>
            </button>
          </li>
        </ul>
        <div class="mt-6" aria-live="polite">
          <template v-if="current">
            <p class="label mb-3">{{ t('skills.repos', current.repos.length) }}</p>
            <ul class="space-y-1 font-mono text-sm">
              <li v-for="name in current.repos" :key="name">
                <a
                  :href="github.byName(name)?.url"
                  target="_blank"
                  rel="noopener"
                  class="hover:text-accent inline-block py-1 break-all underline"
                >
                  {{ name }}
                </a>
              </li>
            </ul>
          </template>
          <p v-else class="text-muted text-sm">{{ t('skills.select') }}</p>
        </div>
      </div>
    </div>
  </SectionShell>
</template>
