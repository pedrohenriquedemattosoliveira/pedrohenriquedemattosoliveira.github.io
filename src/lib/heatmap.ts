import type { ContributionDay } from '@/types/github'

export interface Cell extends ContributionDay {
  week: number
  weekday: number
}

/** Coloca cada dia na grade semana × dia da semana (domingo no topo). */
export function toCells(days: ContributionDay[]): Cell[] {
  if (!days.length) return []
  const offset = new Date(`${days[0]!.date}T00:00:00Z`).getUTCDay()
  return days.map((day, i) => ({
    ...day,
    week: Math.floor((i + offset) / 7),
    weekday: (i + offset) % 7,
  }))
}
