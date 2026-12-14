<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRoute } from 'vue-router'
import { SECTIONS } from '@/composables/useCommands'
import { scrollToTarget } from '@/composables/useSmoothScroll'
import { useTheme } from '@/composables/useTheme'
import { setLocale } from '@/i18n'
import { useUiStore } from '@/stores/ui'

const { t, locale } = useI18n()
const { theme, toggle } = useTheme()
const ui = useUiStore()
const route = useRoute()
const menuOpen = ref(false)

/** Na home, o clique rola suavemente mesmo que o hash já seja o atual. */
function onNav(section: string) {
  menuOpen.value = false
  if (route.name === 'home') scrollToTarget(`#${section}`)
}
</script>

<template>
  <header
    class="border-line bg-bg/90 sticky top-0 z-40 border-b backdrop-blur"
    @keydown.esc="menuOpen = false"
  >
    <div class="wrap flex h-16 items-center justify-between gap-2">
      <RouterLink to="/" class="font-mono text-sm font-bold" :aria-label="`PM. ${t('nav.home')}`">
        PM<span class="text-accent">_</span>
      </RouterLink>

      <nav
        id="site-nav"
        :aria-label="t('nav.label')"
        :class="menuOpen ? 'flex' : 'hidden'"
        class="border-line bg-bg absolute inset-x-0 top-16 flex-col border-b p-4 lg:static lg:flex lg:flex-row lg:gap-6 lg:border-0 lg:p-0"
      >
        <RouterLink
          v-for="section in SECTIONS"
          :key="section"
          :to="{ name: 'home', hash: `#${section}` }"
          class="hover:text-accent py-2 font-mono text-xs tracking-widest uppercase"
          @click="onNav(section)"
        >
          {{ t(`nav.${section}`) }}
        </RouterLink>
      </nav>

      <div class="flex items-center gap-1.5">
        <button
          v-magnetic
          type="button"
          class="btn !px-3 text-xs"
          :aria-label="t('nav.palette')"
          aria-keyshortcuts="Control+K Meta+K"
          @click="ui.paletteOpen = true"
        >
          ⌘K
        </button>
        <button
          v-magnetic
          type="button"
          class="btn !px-3 uppercase"
          :aria-label="t('nav.lang')"
          @click="setLocale(locale === 'pt' ? 'en' : 'pt')"
        >
          {{ locale === 'pt' ? 'en' : 'pt' }}
        </button>
        <button
          v-magnetic
          type="button"
          class="btn !px-3"
          :aria-label="t('nav.theme')"
          :aria-pressed="theme === 'light'"
          @click="toggle({ x: $event.clientX, y: $event.clientY })"
        >
          <span aria-hidden="true">{{ theme === 'dark' ? '☀' : '☾' }}</span>
        </button>
        <button
          type="button"
          class="btn !px-3 lg:hidden"
          aria-controls="site-nav"
          :aria-expanded="menuOpen"
          :aria-label="t('nav.menu')"
          @click="menuOpen = !menuOpen"
        >
          <span aria-hidden="true">☰</span>
        </button>
      </div>
    </div>
  </header>
</template>
