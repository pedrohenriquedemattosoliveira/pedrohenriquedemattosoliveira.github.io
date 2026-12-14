import type { Directive } from 'vue'

type El = HTMLElement & { _magnetic?: AbortController }

/** Puxa o elemento levemente na direção do ponteiro (só mouse, sem movimento reduzido). */
export const vMagnetic: Directive<El> = {
  mounted(el) {
    if (!window.matchMedia?.('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches)
      return
    const controller = new AbortController()
    const { signal } = controller
    el._magnetic = controller
    el.addEventListener(
      'pointermove',
      (e) => {
        const box = el.getBoundingClientRect()
        const x = (e.clientX - box.left - box.width / 2) * 0.25
        const y = (e.clientY - box.top - box.height / 2) * 0.35
        el.style.translate = `${x}px ${y}px`
      },
      { signal },
    )
    el.addEventListener('pointerleave', () => (el.style.translate = ''), { signal })
  },
  unmounted: (el) => el._magnetic?.abort(),
}
