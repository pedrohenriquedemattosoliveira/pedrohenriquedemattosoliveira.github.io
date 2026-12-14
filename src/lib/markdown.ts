import MarkdownIt from 'markdown-it'

/** Renderiza READMEs com HTML cru desativado e URLs relativas apontando para o GitHub. */
export function renderReadme(source: string, repoUrl: string, branch: string): string {
  const md = new MarkdownIt({ html: false, linkify: true })
  const raw = repoUrl.replace('https://github.com/', 'https://raw.githubusercontent.com/')
  const absolute = (url: string, base: string) =>
    /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url) ? url : `${base}/${url.replace(/^\.?\//, '')}`

  md.core.ruler.push('absolute-urls', (state) => {
    for (const block of state.tokens) {
      for (const token of block.children ?? []) {
        if (token.type === 'link_open') {
          const href = absolute(token.attrGet('href') ?? '', `${repoUrl}/blob/${branch}`)
          token.attrSet('href', href)
          if (!href.startsWith('#')) {
            token.attrSet('target', '_blank')
            token.attrSet('rel', 'noopener noreferrer')
          }
        }
        if (token.type === 'image') {
          token.attrSet('src', absolute(token.attrGet('src') ?? '', `${raw}/${branch}`))
          token.attrSet('loading', 'lazy')
        }
      }
    }
  })
  // O h1 é da página: títulos do README descem um nível.
  md.core.ruler.push('demote-headings', (state) => {
    for (const token of state.tokens) {
      if (token.type === 'heading_open' || token.type === 'heading_close')
        token.tag = `h${Math.min(Number(token.tag[1]) + 1, 6)}`
    }
  })
  return md.render(source)
}
