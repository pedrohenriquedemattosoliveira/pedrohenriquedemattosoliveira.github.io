import { useColorMode } from '@vueuse/core'
import { computed, nextTick } from 'vue'

export type Theme = 'dark' | 'light'

const create = () =>
  useColorMode({ attribute: 'data-theme', storageKey: 'theme', initialValue: 'auto' })

let shared: ReturnType<typeof create> | undefined

export function useTheme() {
  shared ??= create()
  const color = shared
  const theme = computed<Theme>(() => (color.state.value === 'light' ? 'light' : 'dark'))

  /** Troca com revelação circular (View Transitions), quando o navegador e o usuário permitem. */
  function setTheme(next: Theme, origin?: { x: number; y: number }) {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const apply = async () => {
      color.value = next
      await nextTick()
    }
    if (reduced || !document.startViewTransition) return void apply()
    const root = document.documentElement
    root.style.setProperty('--vt-x', `${origin?.x ?? window.innerWidth / 2}px`)
    root.style.setProperty('--vt-y', `${origin?.y ?? 0}px`)
    document.startViewTransition(apply)
  }

  const toggle = (origin?: { x: number; y: number }) =>
    setTheme(theme.value === 'dark' ? 'light' : 'dark', origin)

  return { theme, setTheme, toggle }
}
