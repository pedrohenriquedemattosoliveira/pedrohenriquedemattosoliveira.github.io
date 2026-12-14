/** Inclinação 3D seguindo o ponteiro. Toque e movimento reduzido ficam planos. */
export function useTilt(max = 7) {
  const allowed = () =>
    window.matchMedia?.('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches

  function onPointerMove(e: PointerEvent) {
    if (!allowed()) return
    const el = e.currentTarget as HTMLElement
    const box = el.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - 0.5
    const y = (e.clientY - box.top) / box.height - 0.5
    el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg)`
  }
  function onPointerLeave(e: PointerEvent) {
    ;(e.currentTarget as HTMLElement).style.transform = ''
  }
  return { onPointerMove, onPointerLeave }
}
