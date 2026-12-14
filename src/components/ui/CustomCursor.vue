<script setup lang="ts">
import { useEventListener, useMediaQuery } from '@vueuse/core'
import { ref, watchEffect } from 'vue'

const enabled = useMediaQuery('(pointer: fine) and (prefers-reduced-motion: no-preference)')
const ring = ref<HTMLElement | null>(null)
const active = ref(false)
const visible = ref(false)

watchEffect(() => document.documentElement.classList.toggle('has-cursor', enabled.value))

useEventListener('pointermove', (e: PointerEvent) => {
  if (!ring.value) return
  visible.value = true
  ring.value.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
  const target = e.target as Element
  active.value = !!target.closest?.('a, button, [role="button"], select, [data-cursor]')
})
useEventListener(document.documentElement, 'pointerleave', () => (visible.value = false))
</script>

<template>
  <div
    v-if="enabled"
    ref="ring"
    aria-hidden="true"
    class="pointer-events-none fixed top-0 left-0 z-[80]"
    :class="visible ? 'opacity-100' : 'opacity-0'"
  >
    <span
      class="border-accent absolute block rounded-full border-2 transition-all duration-200"
      :class="active ? '-top-6 -left-6 size-12' : '-top-2.5 -left-2.5 size-5'"
    />
    <span class="bg-accent absolute -top-0.5 -left-0.5 block size-1 rounded-full" />
  </div>
</template>
