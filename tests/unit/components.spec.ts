import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import ContactForm from '@/components/sections/ContactForm.vue'
import TerminalSection from '@/components/sections/TerminalSection.vue'
import en from '@/i18n/en'
import { i18n } from '@/i18n'
import pt from '@/i18n/pt'
import { createSender } from '@/lib/contact'
import { createAppRouter } from '@/router'

const plugins = () => {
  i18n.global.locale.value = 'pt'
  return [createPinia(), i18n, createAppRouter(createMemoryHistory())]
}
const options = () => ({ plugins: plugins(), directives: { magnetic: {} } })

// vee-validate valida de forma assíncrona e com debounce.
const settle = async () => {
  await flushPromises()
  await new Promise((r) => setTimeout(r, 30))
  await flushPromises()
}

describe('ContactForm', () => {
  it('mostra erros e não envia dados inválidos', async () => {
    const sender = vi.fn()
    const form = mount(ContactForm, { props: { sender }, global: options() })
    await form.trigger('submit')
    await settle()
    expect(form.text()).toContain(pt.contact.errEmail)
    expect(form.get('#c-email').attributes('aria-invalid')).toBe('true')
    expect(sender).not.toHaveBeenCalled()
  })

  it('envia os dados válidos e confirma', async () => {
    const sender = vi.fn().mockResolvedValue(undefined)
    const form = mount(ContactForm, { props: { sender }, global: options() })
    await form.get('#c-name').setValue('Ana')
    await form.get('#c-email').setValue('ana@example.com')
    await form.get('#c-message').setValue('Uma mensagem longa o bastante.')
    await form.trigger('submit')
    await settle()
    expect(sender).toHaveBeenCalledWith({
      name: 'Ana',
      email: 'ana@example.com',
      message: 'Uma mensagem longa o bastante.',
    })
    expect(form.text()).toContain(pt.contact.success)
  })

  it('sem provedor configurado, desativa o envio e avisa', () => {
    const form = mount(ContactForm, { props: { sender: null }, global: options() })
    expect(form.get('button').attributes('disabled')).toBeDefined()
    expect(form.text()).toContain(pt.contact.notConfigured)
  })

  it('createSender escolhe o provedor pelo .env', () => {
    expect(createSender({})).toBeNull()
    expect(createSender({ VITE_FORMSPREE_ENDPOINT: 'https://formspree.io/f/x' })).toBeTypeOf(
      'function',
    )
    expect(createSender({ VITE_EMAILJS_SERVICE_ID: 'a' })).toBeNull()
  })
})

describe('Terminal', () => {
  it('executa comandos, guarda histórico e limpa', async () => {
    const wrapper = mount(TerminalSection, { global: options() })
    const input = wrapper.get('input')
    const run = async (value: string) => {
      await input.setValue(value)
      await wrapper.get('form').trigger('submit')
      await flushPromises()
    }
    await run('help')
    expect(wrapper.get('[role="log"]').text()).toContain('theme dark|light')
    await input.trigger('keydown', { key: 'ArrowUp' })
    expect((input.element as HTMLInputElement).value).toBe('help')
    await run('clear')
    expect(wrapper.get('[role="log"]').text()).not.toContain('theme dark|light')
  })
})

it('PT e EN têm as mesmas chaves', () => {
  const keys = (obj: object, prefix = ''): string[] =>
    Object.entries(obj).flatMap(([k, v]) =>
      typeof v === 'object' ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
    )
  expect(keys(en)).toEqual(keys(pt))
})
