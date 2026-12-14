import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Sem depender da rede nem do limite da API do GitHub.
  await page.route('https://api.github.com/**', (route) => route.fulfill({ status: 403 }))
})

test('fluxo principal: hero → projetos → detalhe → terminal → paleta', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pedro')

  await page.getByRole('link', { name: 'Ver projetos' }).click()
  await expect(page.getByRole('heading', { name: 'Projetos', exact: true })).toBeInViewport()
  await expect(page.getByText('A API do GitHub não respondeu')).toBeVisible()

  await page.getByLabel('Buscar repositório').fill('music')
  await expect(page.getByTestId('repos').getByRole('heading').first()).toContainText(/music/i)

  await page.getByRole('link', { name: 'MataViva', exact: true }).first().click()
  await expect(page).toHaveURL(/\/projects\/mataviva$/)
  await expect(page.locator('.prose').getByRole('heading').first()).toBeVisible()

  await page.getByRole('link', { name: 'Voltar aos projetos' }).click()
  const command = page.getByLabel('Comando', { exact: true })
  await command.fill('theme light')
  await command.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

  await page.keyboard.press('Control+k')
  await page.getByRole('combobox', { name: 'Buscar ação…' }).fill('english')
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeAttached()
  expect(errors).toEqual([])
})

test('link direto, 404 e largura de 320px sem rolagem horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  for (const path of ['/', '/projects/baratex', '/projects/mataviva', '/nao-existe']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    expect(overflow, path).toBeLessThanOrEqual(0)
  }
})
