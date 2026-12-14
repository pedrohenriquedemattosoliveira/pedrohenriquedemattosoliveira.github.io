# Portfólio — Pedro Henrique de Mattos Oliveira

Portfólio interativo com dados reais do GitHub: hero 3D em GLSL, constelação de linguagens, heatmap de
contribuições, terminal, paleta de comandos (Ctrl/Cmd+K), PT/EN e tema claro/escuro.

| Escuro                                                 | Claro                                                  |
| ------------------------------------------------------ | ------------------------------------------------------ |
| ![Hero no tema escuro](docs/screenshots/hero-dark.png) | ![Hero no tema claro](docs/screenshots/hero-light.png) |
| ![Projetos](docs/screenshots/projects.png)             | ![Skills](docs/screenshots/skills.png)                 |
| ![Atividade](docs/screenshots/activity.png)            | ![Detalhe de projeto](docs/screenshots/project.png)    |

## Como rodar

Requer Node 20.19 ou mais novo.

```bash
npm install
npm run dev
```

Verificação completa:

```bash
npm run lint && npm test && npm run build
npx playwright install chromium   # só na primeira vez
npm run test:e2e
```

## Como editar o conteúdo

| O quê                                        | Onde                       |
| -------------------------------------------- | -------------------------- |
| Sobre, e-mail, LinkedIn, cidade, experiência | `src/content/profile.ts`   |
| Projetos em destaque                         | `src/content/projects.ts`  |
| Textos da interface                          | `src/i18n/pt.ts` e `en.ts` |
| Cores e fontes                               | `src/assets/main.css`      |
| Dados do GitHub                              | `npm run data`             |

## Formulário de contato

Copie `.env.example` para `.env` e preencha o Formspree **ou** o EmailJS. Sem isso o botão fica
desativado e o site avisa. No GitHub Actions, cadastre os mesmos nomes em
_Settings → Secrets and variables → Actions → Variables_.

## Deploy no GitHub Pages

> **Atenção:** o repositório `pedrohenriquedemattosoliveira.github.io` hoje publica uma calculadora de
> IMC. Enviar este projeto para lá substitui aquele site; guarde-o antes, se quiser mantê-lo.

1. No repositório, em _Settings → Pages → Source_, escolha **GitHub Actions**.
2. Envie a branch `main`. O workflow testa, gera e publica; também roda uma vez por dia para
   atualizar os dados.

Se o envio for para outro nome de repositório, ajuste `base` em `vite.config.ts` e as URLs em
`index.html`, `scripts/postbuild.mjs` e `public/robots.txt`.

## Screenshots

Com `npm run preview` rodando na porta 4173: `node scripts/screenshots.mjs`.
