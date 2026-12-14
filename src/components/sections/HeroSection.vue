<script setup lang="ts">
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import HeroFallback from '@/components/hero/HeroFallback.vue'
import { firstInteraction } from '@/lib/firstInteraction'
import { canRun3d, readDeviceSignals } from '@/composables/useDeviceTier'
import { scrollToTarget } from '@/composables/useSmoothScroll'
import { isFilled, profile } from '@/content/profile'
import type { Locale } from '@/i18n'
import { useGithubStore } from '@/stores/github'

const HeroScene = defineAsyncComponent(() => import('@/components/hero/HeroScene.vue'))

const { t, locale } = useI18n()
const github = useGithubStore()
const scene = shallowRef(false)
const title = ref<HTMLElement | null>(null)
const [first = '', ...rest] = profile.name.split(' ')

const headline = computed(() => {
  const value = profile.headline[locale.value as Locale]
  return isFilled(value) ? value : t('hero.headline')
})
const stats = computed(() =>
  t('hero.stats', {
    repos: github.own.length,
    languages: github.languages.length,
    year: github.own.reduce((y, r) => Math.min(y, new Date(r.createdAt).getFullYear()), 9999),
  }),
)

let revert: (() => void) | undefined
let timer: ReturnType<typeof setTimeout> | undefined
let alive = true

async function kinetic() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  await firstInteraction()
  const { gsap, SplitText } = await import('@/lib/gsap')
  if (!alive || !title.value) return
  const split = SplitText.create(title.value, { type: 'words,chars' })
  const ctx = gsap.context(() => {
    gsap.to(split.chars, {
      yPercent: (i: number) => (i % 2 ? -35 : 20),
      ease: 'none',
      scrollTrigger: {
        trigger: title.value,
        start: 'top 20%',
        end: 'bottom top',
        scrub: true,
      },
    })
  })
  revert = () => {
    ctx.revert()
    split.revert()
  }
}

onMounted(() => {
  // A cena 3D só é baixada depois que a página terminou de carregar.
  // Em telas de toque, espera o primeiro gesto (economiza bateria e dados).
  const start = async () => {
    if (window.matchMedia('(pointer: coarse)').matches) await firstInteraction()
    timer = setTimeout(() => {
      if (alive) scene.value = canRun3d(readDeviceSignals())
    }, 600)
  }
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
  void kinetic()
})
onBeforeUnmount(() => {
  alive = false
  clearTimeout(timer)
  revert?.()
})
</script>

<template>
  <section id="top" class="relative isolate flex min-h-[calc(100svh-4rem)] items-center">
    <div class="absolute inset-0 -z-10 overflow-hidden">
      <HeroScene v-if="scene" @failed="scene = false" />
      <HeroFallback v-else />
      <div class="from-bg absolute inset-0 bg-linear-to-r via-transparent to-transparent" />
    </div>

    <div class="wrap py-16">
      <p class="label mb-6">{{ t('hero.kicker') }}</p>
      <h1
        ref="title"
        class="text-hero max-w-[14ch] leading-[0.92] font-extrabold tracking-tight text-balance"
      >
        <span class="text-accent">{{ first }}</span> {{ rest.join(' ') }}
      </h1>
      <p class="text-lead mt-8 max-w-xl text-balance">{{ headline }}</p>
      <p class="label mt-3">{{ stats }}</p>
      <div class="mt-10 flex flex-wrap gap-4">
        <a
          v-magnetic
          href="#projects"
          class="btn btn-primary"
          @click.prevent="scrollToTarget('#projects')"
        >
          {{ t('hero.cta') }} <span aria-hidden="true">↓</span>
        </a>
        <a v-magnetic href="#contact" class="btn" @click.prevent="scrollToTarget('#contact')">
          {{ t('hero.secondary') }}
        </a>
      </div>
    </div>
  </section>
</template>
