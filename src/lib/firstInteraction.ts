const EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const
let promise: Promise<void> | undefined

/** Resolve no primeiro gesto do visitante: adia o que só importa para quem vai interagir. */
export function firstInteraction(): Promise<void> {
  promise ??= new Promise((resolve) => {
    const done = () => {
      for (const name of EVENTS) window.removeEventListener(name, done)
      resolve()
    }
    for (const name of EVENTS) window.addEventListener(name, done, { passive: true })
  })
  return promise
}
