<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'

const { t } = useI18n()
</script>

<template>
  <div class="wrap flex min-h-[60vh] flex-col items-start justify-center gap-6 py-16">
    <p class="label !text-ember">404</p>
    <h1 class="text-title font-extrabold">{{ t('notFound.title') }}</h1>
    <p>{{ t('notFound.body') }}</p>
    <RouterLink to="/" class="btn btn-primary">{{ t('notFound.home') }}</RouterLink>
  </div>
</template>
