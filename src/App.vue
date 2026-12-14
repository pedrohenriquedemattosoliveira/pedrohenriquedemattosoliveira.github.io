<script setup lang="ts">
import { useEventListener, useTitle } from '@vueuse/core'
import { computed, defineAsyncComponent, onMounted, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterView, useRoute } from 'vue-router'
import AppFooter from '@/components/ui/AppFooter.vue'
import AppHeader from '@/components/ui/AppHeader.vue'
import CustomCursor from '@/components/ui/CustomCursor.vue'
import { firstInteraction } from '@/lib/firstInteraction'
import { useKonami } from '@/composables/useKonami'
import { initSmoothScroll, scrollToTarget } from '@/composables/useSmoothScroll'
import { featuredProjects } from '@/content/projects'
import { useGithubStore } from '@/stores/github'
import { useUiStore } from '@/stores/ui'

const CommandPalette = defineAsyncComponent(() => import('@/components/ui/CommandPalette.vue'))

const { t, locale } = useI18n()
const route = useRoute()
const ui = useUiStore()
const github = useGithubStore()

const project = computed(() => featuredProjects.find((p) => p.slug === route.params.slug))
useTitle(
  computed(() => (project.value ? `${project.value.title} — Pedro Mattos` : t('meta.title'))),
)
watchEffect(() => {
  void locale.value
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
  document
    .querySelector('link[rel="canonical"]')
    ?.setAttribute('href', `https://pedrohenriquedemattosoliveira.github.io${route.path}`)
})

useEventListener('keydown', (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    ui.paletteOpen = !ui.paletteOpen
  }
})
useKonami(() => (ui.aurora = !ui.aurora))

/** Rola depois da transição, quando a nova página já está no DOM. */
function afterEnter() {
  if (route.hash) scrollToTarget(route.hash, true)
  else scrollToTarget(0, true)
}

onMounted(() => {
  void github.load()
  if (route.hash) requestAnimationFrame(() => scrollToTarget(route.hash, true))
  void firstInteraction().then(initSmoothScroll)
})
</script>

<template>
  <div :class="{ aurora: ui.aurora }">
    <a
      href="#main"
      class="btn btn-primary fixed top-2 left-2 z-[70] -translate-y-24 focus:translate-y-0"
    >
      {{ t('nav.skip') }}
    </a>
    <AppHeader />
    <main id="main" tabindex="-1">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in" @after-enter="afterEnter">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
    <AppFooter />
  </div>
  <CommandPalette v-if="ui.paletteOpen" />
  <CustomCursor />
</template>
