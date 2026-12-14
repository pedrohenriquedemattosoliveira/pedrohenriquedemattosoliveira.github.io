/** Registro único usado pelo terminal e pela paleta (Ctrl/Cmd+K). */
export const SECTIONS = ['about', 'projects', 'skills', 'activity', 'terminal', 'contact'] as const
export type SectionId = (typeof SECTIONS)[number]

export interface CommandContext {
  t: (key: string, params?: Record<string, unknown>) => string
  goTo: (section: SectionId) => void
  setTheme: (theme: 'dark' | 'light') => void
  setLocale: (locale: 'pt' | 'en') => void
  about: () => string[]
  projects: () => string[]
  skills: () => string[]
  contact: () => string[]
}

export interface CommandResult {
  lines: string[]
  clear?: boolean
}

const HELP = ['about', 'projects', 'skills', 'contact', 'theme', 'lang', 'goto', 'clear']
const CUP = ['   ( (', '    ) )', '  ........', '  |      |]', '  \\      /', "   `----'"]

export function runCommand(input: string, ctx: CommandContext): CommandResult {
  const [name = '', arg = ''] = input.trim().toLowerCase().split(/\s+/)
  const lines = (...l: string[]) => ({ lines: l })

  switch (name) {
    case '':
      return lines()
    case 'help':
      return lines(...HELP.map((c) => `${c.padEnd(10)}${ctx.t(`terminal.help.${c}`)}`))
    case 'about':
      return lines(...ctx.about())
    case 'projects':
      return lines(...ctx.projects())
    case 'skills':
      return lines(...ctx.skills())
    case 'contact':
      return lines(...ctx.contact())
    case 'theme':
      if (arg !== 'dark' && arg !== 'light') return lines(ctx.t('terminal.usageTheme'))
      ctx.setTheme(arg)
      return lines(`theme → ${arg}`)
    case 'lang':
      if (arg !== 'pt' && arg !== 'en') return lines('lang pt|en')
      ctx.setLocale(arg)
      return lines(`lang → ${arg}`)
    case 'goto': {
      const section = SECTIONS.find((s) => s === arg)
      if (!section) return lines(`goto ${SECTIONS.join('|')}`)
      ctx.goTo(section)
      return lines(`→ #${section}`)
    }
    case 'clear':
      return { lines: [], clear: true }
    case 'sudo':
    case 'coffee':
      return lines(...CUP, ctx.t('terminal.coffee'))
    default:
      return lines(ctx.t('terminal.unknown', { name }))
  }
}
