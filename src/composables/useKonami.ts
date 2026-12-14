import { useEventListener } from '@vueuse/core'

export const KONAMI = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
]

export function createSequenceMatcher(sequence: string[], onMatch: () => void) {
  let buffer: string[] = []
  return (key: string) => {
    buffer = [...buffer, key.toLowerCase()].slice(-sequence.length)
    if (sequence.every((k, i) => buffer[i] === k)) {
      buffer = []
      onMatch()
    }
  }
}

export function useKonami(onMatch: () => void) {
  const push = createSequenceMatcher(KONAMI, onMatch)
  useEventListener('keydown', (e: KeyboardEvent) => push(e.key))
}
