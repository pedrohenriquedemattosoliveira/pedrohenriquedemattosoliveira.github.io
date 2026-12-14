/**
 * ÚNICO lugar para o conteúdo pessoal. Tudo que começa com "TODO" fica oculto no site
 * (ou é substituído por um texto neutro) até ser preenchido.
 */
export type Localized = { pt: string; en: string }

export interface Experience {
  role: Localized
  organization: string
  period: string
  description: Localized
}

export const profile = {
  name: 'Pedro Henrique de Mattos Oliveira',
  github: 'https://github.com/pedrohenriquedemattosoliveira',
  siteUrl: 'https://pedrohenriquedemattosoliveira.github.io/',
  // TODO: e-mail público de contato
  email: 'TODO',
  // TODO: URL completa do LinkedIn
  linkedin: 'TODO',
  // TODO: cidade/estado
  location: 'TODO',
  // TODO: uma frase curta sobre você (aparece no hero)
  headline: { pt: 'TODO', en: 'TODO' } as Localized,
  // TODO: parágrafos da seção "Sobre"
  about: [{ pt: 'TODO', en: 'TODO' }] as Localized[],
  // TODO: experiências e formação reais. Deixe vazio para ocultar o bloco.
  experience: [] as Experience[],
}

export const isFilled = (value: string): boolean => value.trim() !== '' && !value.startsWith('TODO')
