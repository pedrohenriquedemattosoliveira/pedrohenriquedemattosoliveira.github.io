// GitHub Pages não tem fallback de SPA: gera um HTML por rota conhecida, 404.html e sitemap.
import fs from 'node:fs'
import path from 'node:path'

const SITE = 'https://pedrohenriquedemattosoliveira.github.io'
const source = fs.readFileSync('src/content/projects.ts', 'utf8')
const slugs = [...source.matchAll(/slug: '([^']+)'/g)].map((m) => m[1])
if (!slugs.length) throw new Error('Nenhum slug encontrado em src/content/projects.ts')

const html = fs.readFileSync('dist/index.html', 'utf8')
for (const slug of slugs) {
  const dir = path.join('dist/projects', slug)
  fs.mkdirSync(dir, { recursive: true })
  const url = `${SITE}/projects/${slug}`
  fs.writeFileSync(
    path.join(dir, 'index.html'),
    html.replaceAll(`href="${SITE}/"`, `href="${url}"`),
  )
}
fs.writeFileSync('dist/404.html', html)

// Casca estática da home: o nome pinta antes do JavaScript; o Vue substitui ao montar.
const shell = `<div class="border-line h-16 border-b"></div>
<div class="flex min-h-[calc(100svh-4rem)] items-center"><div class="wrap py-16">
<p class="label mb-6">Portfólio · dados reais do GitHub</p>
<h1 class="hero-intro text-hero max-w-[14ch] leading-[0.92] font-extrabold tracking-tight text-balance"><span class="text-accent">Pedro</span> Henrique de Mattos Oliveira</h1>
</div></div>`
if (!html.includes('<div id="app"></div>')) throw new Error('#app não encontrado no HTML')
fs.writeFileSync(
  'dist/index.html',
  html.replace('<div id="app"></div>', `<div id="app">${shell}</div>`),
)

const urls = [`${SITE}/`, ...slugs.map((s) => `${SITE}/projects/${s}`)]
fs.writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
)
