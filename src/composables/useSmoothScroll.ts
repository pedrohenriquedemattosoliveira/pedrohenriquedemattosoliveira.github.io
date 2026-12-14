import type Lenis from 'lenis'
import { SECTIONS, type SectionId } from './useCommands'

let lenis: Lenis | undefined

export async function initSmoothScroll() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const [{ default: LenisClass }, { gsap, ScrollTrigger }] = await Promise.all([
    import('lenis'),
    import('@/lib/gsap'),
  ])
  const instance = new LenisClass({ lerp: 0.12 })
  lenis = instance
  instance.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => instance.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
}

export const lockScroll = (locked: boolean) => (locked ? lenis?.stop() : lenis?.start())

/** As seções montam aos poucos: o destino só vale quando ele e as anteriores já existem. */
function isReady(hash: string): boolean {
  const end = SECTIONS.indexOf(hash.slice(1) as SectionId)
  if (end < 0) return true
  return SECTIONS.slice(0, end + 1).every((id) => document.getElementById(id))
}

export function scrollToTarget(target: string | number, immediate = false, attempts = 120) {
  if (typeof target === 'string' && attempts > 0 && !isReady(target)) {
    requestAnimationFrame(() => scrollToTarget(target, immediate, attempts - 1))
    return
  }
  if (lenis) return lenis.scrollTo(target, { offset: -72, immediate, force: true })
  if (typeof target === 'number') return window.scrollTo(0, target)
  document.querySelector(target)?.scrollIntoView()
}
