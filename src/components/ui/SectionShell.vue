<script setup lang="ts">
import { ref } from 'vue'
import { useReveal } from '@/composables/useReveal'

defineProps<{ id: string; index: string; title: string }>()
const root = ref<HTMLElement | null>(null)
useReveal(root)
</script>

<template>
  <section :id="id" ref="root" class="section" :aria-labelledby="`${id}-title`">
    <div class="wrap">
      <header class="mb-10 flex items-baseline gap-4" data-reveal>
        <span class="label !text-accent" aria-hidden="true">{{ index }}</span>
        <h2 :id="`${id}-title`" class="text-title leading-none font-extrabold tracking-tight">
          {{ title }}
        </h2>
      </header>
      <slot />
    </div>
  </section>
</template>
