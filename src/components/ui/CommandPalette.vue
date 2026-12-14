<script setup lang="ts">
import { animate } from 'motion/mini'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useCommandContext } from '@/composables/useCommandContext'
import { SECTIONS } from '@/composables/useCommands'
import { lockScroll } from '@/composables/useSmoothScroll'
import { useTheme } from '@/composables/useTheme'
import { profile } from '@/content/profile'
import { featuredProjects } from '@/content/projects'
import { useUiStore } from '@/stores/ui'

const { t, locale } = useI18n()
const ui = useUiStore()
const router = useRouter()
const ctx = useCommandContext()
const { toggle } = useTheme()

const dialog = ref<HTMLDialogElement | null>(null)
const query = ref('')
const index = ref(0)

interface Action {
  id: string
  label: string
  run: () => void
}

const actions = computed<Action[]>(() => [
  ...SECTIONS.map((s) => ({
    id: `go-${s}`,
    label: t('palette.goto', { section: t(`nav.${s}`) }),
    run: () => ctx.goTo(s),
  })),
  ...featuredProjects.map((p) => ({
    id: p.slug,
    label: t('palette.project', { name: p.title }),
    run: () => void router.push({ name: 'project', params: { slug: p.slug } }),
  })),
  { id: 'theme', label: t('palette.theme'), run: () => toggle() },
  {
    id: 'lang',
    label: t('palette.lang'),
    run: () => ctx.setLocale(locale.value === 'pt' ? 'en' : 'pt'),
  },
  {
    id: 'github',
    label: t('palette.github'),
    run: () => void window.open(profile.github, '_blank', 'noopener'),
  },
])

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  return actions.value.filter((a) => a.label.toLowerCase().includes(q))
})
watch(query, () => (index.value = 0))

function close() {
  ui.paletteOpen = false
}

function choose(action: Action | undefined) {
  if (!action) return
  close()
  lockScroll(false)
  action.run()
}

function move(step: number) {
  const n = results.value.length
  if (!n) return
  index.value = (index.value + step + n) % n
  document.getElementById(`opt-${results.value[index.value]?.id}`)?.scrollIntoView?.({
    block: 'nearest',
  })
}

let previous: HTMLElement | null = null
onMounted(() => {
  previous = document.activeElement as HTMLElement | null
  dialog.value?.showModal()
  lockScroll(true)
  if (dialog.value && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    animate(dialog.value, { opacity: [0, 1], transform: ['scale(0.96)', 'scale(1)'] })
})
onBeforeUnmount(() => {
  lockScroll(false)
  dialog.value?.close()
  previous?.focus({ preventScroll: true })
})
</script>

<template>
  <dialog
    ref="dialog"
    class="panel text-text m-auto mt-[12vh] w-[min(36rem,calc(100%-2rem))] p-0 backdrop:bg-black/60"
    :aria-label="t('palette.title')"
    @close="close"
    @click.self="close"
  >
    <input
      v-model="query"
      autofocus
      class="field !border-x-0 !border-t-0"
      role="combobox"
      aria-controls="palette-list"
      aria-expanded="true"
      :aria-activedescendant="results[index] ? `opt-${results[index]!.id}` : undefined"
      :aria-label="t('palette.search')"
      :placeholder="t('palette.search')"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="choose(results[index])"
    />
    <ul id="palette-list" role="listbox" class="max-h-[50vh] overflow-y-auto" data-lenis-prevent>
      <li
        v-for="(action, i) in results"
        :id="`opt-${action.id}`"
        :key="action.id"
        role="option"
        :aria-selected="i === index"
        class="cursor-pointer px-4 py-3 font-mono text-sm"
        :class="i === index ? 'bg-accent text-on-accent' : ''"
        data-cursor
        @pointermove="index = i"
        @click="choose(action)"
      >
        {{ action.label }}
      </li>
    </ul>
    <p v-if="!results.length" class="text-muted p-4 font-mono text-sm">{{ t('palette.empty') }}</p>
  </dialog>
</template>
