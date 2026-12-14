<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import HeroSection from '@/components/sections/HeroSection.vue'

const AboutSection = defineAsyncComponent(() => import('@/components/sections/AboutSection.vue'))
const ProjectsSection = defineAsyncComponent(
  () => import('@/components/sections/ProjectsSection.vue'),
)
const SkillsSection = defineAsyncComponent(() => import('@/components/sections/SkillsSection.vue'))
const ActivitySection = defineAsyncComponent(
  () => import('@/components/sections/ActivitySection.vue'),
)
const TerminalSection = defineAsyncComponent(
  () => import('@/components/sections/TerminalSection.vue'),
)
const ContactSection = defineAsyncComponent(
  () => import('@/components/sections/ContactSection.vue'),
)

// Monta uma seção por vez para não travar a thread principal. Com #âncora, monta tudo de uma vez.
const TOTAL = 6
const shown = ref(useRoute().hash ? TOTAL : 0)
let timer: ReturnType<typeof setTimeout> | undefined
function next() {
  if (shown.value >= TOTAL) return
  shown.value++
  timer = setTimeout(next, 30)
}
onMounted(() => (timer = setTimeout(next, 60)))
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div>
    <HeroSection />
    <AboutSection v-if="shown > 0" />
    <ProjectsSection v-if="shown > 1" />
    <SkillsSection v-if="shown > 2" />
    <ActivitySection v-if="shown > 3" />
    <TerminalSection v-if="shown > 4" />
    <ContactSection v-if="shown > 5" />
  </div>
</template>
