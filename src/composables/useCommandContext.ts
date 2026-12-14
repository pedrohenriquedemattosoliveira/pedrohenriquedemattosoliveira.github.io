import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { isFilled, profile } from '@/content/profile'
import { featuredProjects } from '@/content/projects'
import { setLocale, type Locale } from '@/i18n'
import { useGithubStore } from '@/stores/github'
import type { CommandContext, SectionId } from './useCommands'
import { scrollToTarget } from './useSmoothScroll'
import { useTheme } from './useTheme'

export function useCommandContext(): CommandContext {
  const { t, locale } = useI18n()
  const router = useRouter()
  const route = useRoute()
  const { setTheme } = useTheme()
  const github = useGithubStore()

  return {
    t: (key, params) => t(key, params ?? {}),
    goTo: (section: SectionId) => {
      if (route.name === 'home') scrollToTarget(`#${section}`)
      else void router.push({ name: 'home', hash: `#${section}` })
    },
    setTheme: (theme) => setTheme(theme),
    setLocale: (next: Locale) => setLocale(next),
    about: () => {
      const lang = locale.value as Locale
      const filled = profile.about.map((p) => p[lang]).filter(isFilled)
      const fallback = t('about.fallback', { n: github.own.length })
      return [profile.name, ...(filled.length ? filled : [fallback])]
    },
    projects: () =>
      featuredProjects.map((p) => `${p.slug.padEnd(18)}${p.stack.slice(0, 3).join(', ')}`),
    skills: () => github.languages.map((l) => `${l.name.padEnd(14)}${l.repos.length} repos`),
    contact: () => [profile.github, ...[profile.email, profile.linkedin].filter(isFilled)],
  }
}
