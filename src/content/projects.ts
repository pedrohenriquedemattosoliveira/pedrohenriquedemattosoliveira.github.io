/**
 * Curadoria dos destaques. Critério: relevância, atividade recente e qualidade do README.
 * Os textos resumem apenas o que está nos READMEs / arquivos dos repositórios.
 */
import type { Localized } from './profile'

export interface FeaturedProject {
  slug: string
  title: string
  /** O primeiro repositório é o principal (link e deploy). */
  repos: string[]
  /** README mostrado no detalhe; null quando o repositório não tem um README útil. */
  readme: string | null
  stack: string[]
  summary: Localized
}

export const featuredProjects: FeaturedProject[] = [
  {
    slug: 'mataviva',
    title: 'MataViva',
    repos: ['MataViva'],
    readme: 'MataViva',
    stack: ['Python', 'FastAPI', 'PostGIS', 'React', 'Claude'],
    summary: {
      pt: 'Apoio à resposta a incêndios em vegetação em Cotia (SP): moradores denunciam pelo celular, a IA faz a triagem e um mapa de calor prioriza os casos.',
      en: 'Support tool for vegetation fire response in Cotia (Brazil): residents report by phone, AI triages and a heat map ranks incidents.',
    },
  },
  {
    slug: 'baratex',
    title: 'Baratex',
    repos: ['baratexBackend', 'frontBaratex', 'baratexBack'],
    readme: 'baratexBackend',
    stack: ['Laravel', 'PHP', 'TypeScript', 'Expo', 'Java', 'PostGIS'],
    summary: {
      pt: 'Agendamento de serviços automotivos: app em Expo, API original em Java/Spring Boot e porte para PHP/Laravel com JWT, chat em tempo real e testes.',
      en: 'Car service booking: Expo app, original Java/Spring Boot API and a PHP/Laravel port with JWT, real-time chat and tests.',
    },
  },
  {
    slug: 'musicstore',
    title: 'MusicStore',
    repos: ['musicstore'],
    readme: 'musicstore',
    stack: ['Vue.js', 'PHP', 'MySQL', 'JWT'],
    summary: {
      pt: 'E-commerce acadêmico de instrumentos musicais: catálogo, carrinho, pedidos e painel administrativo. Pagamento simulado.',
      en: 'Academic musical instrument store: catalog, cart, orders and admin dashboard. Simulated payment.',
    },
  },
  {
    slug: 'flashcards',
    title: 'Flashcards TCC',
    repos: ['Flashcardstcc'],
    readme: null,
    stack: ['PHP', 'SQL', 'CSS'],
    summary: {
      pt: 'Aplicação de flashcards em PHP com baralhos, modo de estudo, estatísticas e importação de dados.',
      en: 'PHP flashcard application with decks, study mode, statistics and data import.',
    },
  },
  {
    slug: 'estacionamento',
    title: 'Estacionamento',
    repos: ['Estacionamento-React'],
    readme: null,
    stack: ['React', 'Python', 'SQL'],
    summary: {
      pt: 'Sistema de estacionamento com front-end em React e back-end em Python.',
      en: 'Parking management system with a React front end and a Python back end.',
    },
  },
  {
    slug: 'sala-de-leitura',
    title: 'Sala de Leitura Digital',
    repos: ['saladeleituradigital'],
    readme: 'saladeleituradigital',
    stack: ['PHP', 'MySQL'],
    summary: {
      pt: 'Gestão de sala de leitura: livros, alunos, empréstimos, devoluções e relatórios.',
      en: 'Reading room management: books, students, loans, returns and reports.',
    },
  },
]
