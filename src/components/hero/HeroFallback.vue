<script setup lang="ts">
// Curvas de nível estáticas, desenhadas sem JavaScript de animação.
const rings = Array.from({ length: 11 }, (_, i) => i + 1)
</script>

<template>
  <svg
    viewBox="0 0 800 600"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    class="size-full opacity-60"
  >
    <g fill="none" stroke="var(--line)" stroke-width="1.5">
      <path
        v-for="i in rings"
        :key="i"
        :d="`M ${600 - i * 34} 260 C ${590 - i * 30} ${250 - i * 40}, ${640 + i * 36} ${230 - i * 26}, ${620 + i * 30} ${270 + i * 6} S ${600 - i * 14} ${300 + i * 38}, ${600 - i * 34} 260 Z`"
        :stroke="i % 4 === 0 ? 'var(--accent)' : 'var(--line)'"
      />
    </g>
  </svg>
</template>
