import { firstInteraction } from '@/lib/firstInteraction'
import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/** Revela elementos [data-reveal] ao rolar. Com movimento reduzido, o conteúdo já está visível. */
export function useReveal(root: Ref<HTMLElement | null>) {
  let revert: (() => void) | undefined
  let alive = true

  onMounted(async () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    await firstInteraction()
    const { gsap } = await import('@/lib/gsap')
    if (!alive || !root.value) return
    const ctx = gsap.context(() => {
      for (const el of root.value!.querySelectorAll<HTMLElement>('[data-reveal]')) {
        // Só move (sem opacidade) para não esconder texto de leitores e auditorias.
        gsap.from(el, {
          y: 48,
          duration: 0.8,
          ease: 'power3.out',
          immediateRender: el.getBoundingClientRect().top > window.innerHeight,
          scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        })
      }
    })
    revert = () => ctx.revert()
  })

  onBeforeUnmount(() => {
    alive = false
    revert?.()
  })
}
