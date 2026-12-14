// Gera docs/screenshots/*.png e public/og.png a partir de `npm run preview` (porta 4173).
import { chromium, devices } from '@playwright/test'

const BASE = process.env.BASE_URL ?? 'http://localhost:4173'
// Flags para renderizar WebGL por GPU também no Chromium headless.
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=default'],
})

async function shot(file, { path = '/', theme = 'dark', options = {}, section } = {}) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'pt-BR',
    colorScheme: theme,
    ...options,
  })
  const page = await context.newPage()
  await page.route('https://api.github.com/**', (route) => route.abort())
  await page.goto(BASE + path, { waitUntil: 'networkidle' })
  await page.mouse.move(5, 300) // primeiro gesto: libera animações e o 3D em telas de toque
  await page.locator('html').dispatchEvent('pointerleave') // esconde o cursor customizado
  await page.waitForTimeout(2500)
  if (section) {
    await page.locator(section).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await page.waitForTimeout(1500)
  }
  console.log(file, 'canvas:', await page.locator('#top canvas').count())
  await page.screenshot({ path: file })
  await context.close()
}

await shot('public/og.png', { options: { viewport: { width: 1200, height: 630 } } })
await shot('docs/screenshots/hero-dark.png')
await shot('docs/screenshots/hero-light.png', { theme: 'light' })
await shot('docs/screenshots/projects.png', { section: '#projects' })
await shot('docs/screenshots/skills.png', { section: '#skills' })
await shot('docs/screenshots/activity.png', { section: '#activity' })
await shot('docs/screenshots/contact.png', { section: '#contact', theme: 'light' })
await shot('docs/screenshots/project.png', { path: '/projects/mataviva' })
await shot('docs/screenshots/mobile.png', { options: devices['Pixel 7'] })
await browser.close()
