import type { LanguageStat } from './languages'

export interface Star {
  name: string
  x: number
  y: number
  r: number
  repos: string[]
}

/** Layout determinístico em elipse; área do nó proporcional aos bytes (com piso visível). */
export function layoutStars(stats: LanguageStat[], width = 800, height = 560): Star[] {
  const max = Math.max(...stats.map((s) => s.bytes), 1)
  return stats.map((s, i) => {
    const angle = (i / stats.length) * Math.PI * 2 - Math.PI / 2
    const pull = i % 2 ? 0.66 : 1
    return {
      name: s.name,
      repos: s.repos,
      x: width / 2 + Math.cos(angle) * width * 0.38 * pull,
      y: height / 2 + Math.sin(angle) * height * 0.38 * pull,
      r: 9 + Math.sqrt(s.bytes / max) * 38,
    }
  })
}
