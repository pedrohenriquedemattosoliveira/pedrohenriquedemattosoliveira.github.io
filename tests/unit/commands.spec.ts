import { describe, expect, it, vi } from 'vitest'
import { runCommand, type CommandContext } from '@/composables/useCommands'

const context = (): CommandContext => ({
  t: (key) => key,
  goTo: vi.fn(),
  setTheme: vi.fn(),
  setLocale: vi.fn(),
  about: () => ['sobre'],
  projects: () => ['p'],
  skills: () => ['s'],
  contact: () => ['c'],
})

describe('runCommand', () => {
  it('lista os comandos no help', () => {
    expect(runCommand('help', context()).lines.join('\n')).toContain('projects')
  })

  it('troca o tema só com argumento válido', () => {
    const ctx = context()
    runCommand('THEME Light', ctx)
    expect(ctx.setTheme).toHaveBeenCalledWith('light')
    expect(runCommand('theme azul', ctx).lines).toEqual(['terminal.usageTheme'])
    expect(ctx.setTheme).toHaveBeenCalledOnce()
  })

  it('navega, limpa, tem easter egg e avisa comando desconhecido', () => {
    const ctx = context()
    runCommand('goto contact', ctx)
    expect(ctx.goTo).toHaveBeenCalledWith('contact')
    expect(runCommand('clear', ctx).clear).toBe(true)
    expect(runCommand('sudo', ctx).lines.at(-1)).toBe('terminal.coffee')
    expect(runCommand('xyz', ctx).lines).toEqual(['terminal.unknown'])
  })
})
