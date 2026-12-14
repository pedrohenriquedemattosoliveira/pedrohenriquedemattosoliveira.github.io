<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { profile } from '@/content/profile'
import { useUiStore } from '@/stores/ui'

const { t } = useI18n()
const ui = useUiStore()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-line bg-surface border-t py-10">
    <div class="wrap label flex flex-wrap items-center justify-between gap-4">
      <p>© {{ year }} {{ profile.name }}</p>
      <p>{{ t('footer.built') }}</p>
      <!-- pista do easter egg -->
      <p aria-hidden="true">↑↑↓↓←→←→BA</p>
      <p role="status" class="text-accent">{{ ui.aurora ? t('footer.secret') : '' }}</p>
    </div>
  </footer>
</template>
