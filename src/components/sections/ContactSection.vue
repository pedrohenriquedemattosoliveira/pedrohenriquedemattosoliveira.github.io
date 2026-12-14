<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useI18n } from 'vue-i18n'
import SectionShell from '@/components/ui/SectionShell.vue'
import { isFilled, profile } from '@/content/profile'

const ContactForm = defineAsyncComponent(() => import('./ContactForm.vue'))
const { t } = useI18n()

const links = computed(() =>
  [
    { label: 'GitHub', href: profile.github },
    isFilled(profile.linkedin) && { label: 'LinkedIn', href: profile.linkedin },
    isFilled(profile.email) && { label: t('contact.email'), href: `mailto:${profile.email}` },
  ].filter((l): l is { label: string; href: string } => !!l),
)
</script>

<template>
  <SectionShell id="contact" index="06" :title="t('contact.title')">
    <div class="grid gap-12 lg:grid-cols-[3fr_2fr]">
      <div class="min-h-[34rem]">
        <ContactForm />
      </div>
      <div data-reveal>
        <p class="text-lead mb-8">{{ t('contact.intro') }}</p>
        <h3 class="label mb-4">{{ t('contact.links') }}</h3>
        <ul class="flex flex-wrap gap-3">
          <li v-for="link in links" :key="link.label">
            <a v-magnetic :href="link.href" target="_blank" rel="noopener me" class="btn">
              {{ link.label }} <span aria-hidden="true">↗</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </SectionShell>
</template>
