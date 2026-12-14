// Atualiza src/content/github-snapshot.json (fallback estático + heatmap) e os READMEs.
// Falhas (rate limit, offline) preservam o que já existe: o build nunca quebra por causa disso.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const USER = 'pedrohenriquedemattosoliveira'
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SNAPSHOT = path.join(ROOT, 'src/content/github-snapshot.json')
const READMES = path.join(ROOT, 'src/content/readmes')
const TOKEN = process.env.GITHUB_TOKEN

const headers = { 'User-Agent': 'portfolio-build', Accept: 'application/vnd.github+json' }
if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`

async function api(url) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`${res.status} em ${url}`)
  return res.json()
}

async function contributionsGraphql() {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables: { login: USER } }),
    signal: AbortSignal.timeout(15000),
  })
  const json = await res.json()
  const cal = json.data?.user?.contributionsCollection?.contributionCalendar
  if (!cal) throw new Error('GraphQL sem calendário')
  const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
  return {
    total: cal.totalContributions,
    days: cal.weeks
      .flatMap((w) => w.contributionDays)
      .map((d) => ({
        date: d.date,
        level: levels.indexOf(d.contributionLevel),
        count: d.contributionCount,
      })),
  }
}

// Sem token: lê o HTML público do calendário.
async function contributionsHtml() {
  const res = await fetch(`https://github.com/users/${USER}/contributions`, {
    headers: { 'User-Agent': 'portfolio-build' },
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw new Error(`${res.status} no calendário`)
  const html = await res.text()
  const counts = new Map()
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)</g)) {
    counts.set(id, Number.parseInt(text, 10) || 0)
  }
  const days = []
  for (const [tag] of html.matchAll(/<td[^>]*data-date="[^>]*>/g)) {
    const attr = (name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1]
    days.push({
      date: attr('data-date'),
      level: Number(attr('data-level')),
      count: counts.get(attr('id')) ?? 0,
    })
  }
  if (days.length < 300) throw new Error('Formato do calendário mudou')
  days.sort((a, b) => a.date.localeCompare(b.date))
  return { total: days.reduce((sum, d) => sum + d.count, 0), days }
}

async function main() {
  const previous = JSON.parse(fs.readFileSync(SNAPSHOT, 'utf8'))
  const next = { ...previous }
  const old = new Map(previous.repos.map((r) => [r.name, r]))

  try {
    const user = await api(`https://api.github.com/users/${USER}`)
    const repos = await api(`https://api.github.com/users/${USER}/repos?per_page=100&sort=updated`)
    next.user = {
      login: user.login,
      url: user.html_url,
      avatarUrl: user.avatar_url,
      createdAt: user.created_at,
      publicRepos: user.public_repos,
    }
    next.repos = []
    for (const r of repos) {
      const prev = old.get(r.name)
      let languages = prev?.languages ?? {}
      // Só consulta linguagens do que mudou: economiza o limite de 60 req/h.
      if (!r.fork && r.size > 0 && (!prev || prev.pushedAt !== r.pushed_at)) {
        languages = await api(r.languages_url).catch(() => languages)
      }
      next.repos.push({
        name: r.name,
        description: r.description,
        language: r.language,
        languages,
        fork: r.fork,
        stars: r.stargazers_count,
        size: r.size,
        createdAt: r.created_at,
        pushedAt: r.pushed_at,
        homepage: r.homepage || null,
        hasPages: r.has_pages,
        url: r.html_url,
        defaultBranch: r.default_branch,
      })
    }
    next.fetchedAt = new Date().toISOString()
  } catch (error) {
    console.warn(`[data] repositórios mantidos do snapshot anterior: ${error.message}`)
  }

  try {
    next.contributions = TOKEN ? await contributionsGraphql() : await contributionsHtml()
  } catch (error) {
    console.warn(`[data] contribuições mantidas: ${error.message}`)
  }

  for (const file of fs.readdirSync(READMES)) {
    const name = file.replace(/\.md$/, '')
    const url = `https://raw.githubusercontent.com/${USER}/${name}/HEAD/README.md`
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) }).catch(() => null)
    if (res?.ok) fs.writeFileSync(path.join(READMES, file), await res.text())
  }

  fs.writeFileSync(SNAPSHOT, `${JSON.stringify(next, null, 1)}\n`)
  console.log(
    `[data] ${next.repos.length} repositórios, ${next.contributions?.total ?? 0} contribuições`,
  )
}

await main()
