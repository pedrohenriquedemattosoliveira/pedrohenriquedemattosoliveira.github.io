# Portfólio de Pedro Henrique de Mattos Oliveira

## Stack

Vue 3 (`<script setup>`) · TypeScript estrito · Vite 7 · Vue Router · Pinia · Tailwind v4 (tokens em
`src/assets/main.css`) · GSAP + ScrollTrigger + SplitText · Lenis · three (puro) com GLSL ·
motion (`motion/mini`) · VueUse · vue-i18n (PT/EN) · vee-validate + zod · markdown-it ·
Vitest + Vue Test Utils · Playwright · ESLint + Prettier + Husky.

## Comandos

| Comando                           | O que faz                                                                     |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`                     | servidor local (usa o snapshot; `VITE_GITHUB_LIVE=true` consulta a API)       |
| `npm run data`                    | atualiza `src/content/github-snapshot.json` e os READMEs                      |
| `npm run build`                   | type-check, build e pós-build (casca da home, HTML por projeto, 404, sitemap) |
| `npm run preview`                 | serve `dist/`                                                                 |
| `npm test` / `npm run test:e2e`   | unitários / E2E (o E2E exige `build` antes)                                   |
| `npm run lint` / `npm run format` | checa / corrige                                                               |

## Convenções

- Conteúdo pessoal só em `src/content/profile.ts`. Valores `TODO` nunca aparecem como fato.
- Não inventar cargos, empresas, métricas, depoimentos nem percentuais de habilidade.
- Todo texto de interface em `src/i18n/{pt,en}.ts` (o teste garante as mesmas chaves).
  `|` é separador de plural no vue-i18n: escreva `{'|'}`.
- Cores só via tokens (`--bg`, `--accent`…), com contraste AA nos dois temas.
- Animação respeita `prefers-reduced-motion` e não usa opacidade para revelar texto.
- Commits curtos no formato `tipo: descrição`.

## Arquitetura

- **Visual:** "carta técnica noturna": grade topográfica, lima ácido + brasa, Bricolage Grotesque e
  JetBrains Mono.
- **Dados:** cache (1 h) → API do GitHub → cache vencido → snapshot do build. Em runtime só a lista de
  repositórios é consultada; linguagens vêm do snapshot.
- **Heatmap:** gerado no build (GraphQL com `GITHUB_TOKEN` no CI; HTML público sem token). O navegador
  não consegue buscá-lo sem expor um segredo.
- **Linguagens:** forks fora; Hack e Blade → PHP; HTML + CSS → HTML/CSS; Dockerfile, Procfile, Shell e
  Mermaid ignorados. O tamanho no gráfico é bytes de código, não domínio.
- **Destaques:** curadoria em `src/content/projects.ts` (relevância, atividade, README). Baratex
  agrupa três repositórios.
- **Performance:** `main.ts` deixa pintar a casca estática antes de carregar `boot.ts`; seções montam
  em etapas; GSAP e Lenis só no primeiro gesto; three só com GPU, sem movimento reduzido e, em telas
  de toque, após o primeiro gesto.
- **Terminal e Ctrl/Cmd+K** compartilham `useCommandContext`.
- **GitHub Pages:** `base: '/'`; `scripts/postbuild.mjs` gera os HTMLs das rotas. A casca estática do
  nome está nesse script: se mudar o nome ou o hero, atualize lá.
