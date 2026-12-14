<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { useTilt } from '@/composables/useTilt'
import type { FeaturedProject } from '@/content/projects'
import type { Locale } from '@/i18n'

const props = defineProps<{ project: FeaturedProject; index: number }>()
const { locale } = useI18n()
const { onPointerMove, onPointerLeave } = useTilt()
const summary = computed(() => props.project.summary[locale.value as Locale])
</script>

<template>
  <article
    class="panel hover:border-accent group relative flex min-h-72 flex-col p-6 transition-[transform,border-color] duration-150"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <p class="label mb-8" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</p>
    <h3 class="mb-3 text-2xl font-bold">
      <!-- o ::after estica a área de clique para o cartão inteiro -->
      <RouterLink
        :to="{ name: 'project', params: { slug: project.slug } }"
        class="group-hover:text-accent after:absolute after:inset-0"
      >
        {{ project.title }}
      </RouterLink>
    </h3>
    <p class="text-muted mb-6 text-sm leading-relaxed">{{ summary }}</p>
    <ul class="mt-auto flex flex-wrap gap-1.5">
      <li v-for="tech in project.stack" :key="tech" class="tag">{{ tech }}</li>
    </ul>
  </article>
</template>
