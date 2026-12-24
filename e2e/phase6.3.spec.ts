import { expect, test } from '@playwright/test'
import { createHash } from 'node:crypto'

const RESUME_PATH = '/resume/BINGI_KEERTHANA_RESUME.pdf'
const RESUME_NAME = 'BINGI_KEERTHANA_RESUME.pdf'

test('homepage hero has the exact two actions and clear type hierarchy', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const hero = page.locator('section').first()
  await expect(hero.getByText("Hello, I'm")).toBeVisible()
  await expect(hero.getByRole('heading', { name: 'Keerthana Bingi', level: 1 })).toBeVisible()
  await expect(hero.getByText('Software Developer', { exact: true })).toBeVisible()
  await expect(hero.getByText('Building secure, intelligent software that solves real problems.')).toBeVisible()

  const buttons = hero.locator('a.btn-primary, a.btn-secondary')
  await expect(buttons).toHaveCount(2)
  await expect(buttons.nth(0)).toHaveAttribute('href', '/projects')
  await expect(buttons.nth(0)).toContainText('Explore Projects')
  await expect(buttons.nth(1)).toHaveAttribute('href', RESUME_PATH)
  await expect(buttons.nth(1)).toHaveAttribute('download', RESUME_NAME)
  await expect(buttons.nth(1)).toContainText('Download Resume')

  const sizes = await hero.evaluate(() => {
    const h1 = document.querySelector('h1')!
    const role = h1.nextElementSibling as HTMLElement
    const tagline = role.nextElementSibling as HTMLElement
    const intro = tagline.nextElementSibling as HTMLElement
    return [h1, role, tagline, intro].map((el) => parseFloat(getComputedStyle(el).fontSize))
  })
  expect(sizes[0]).toBeGreaterThan(sizes[1])
  expect(sizes[1]).toBeGreaterThan(sizes[2])
  expect(sizes[2]).toBeGreaterThan(sizes[3])

  for (const label of ['GitHub', 'GitLab', 'LinkedIn', 'Email']) {
    await expect(hero.getByRole('link', { name: label })).toBeVisible()
  }
  await expect(hero.getByRole('link', { name: /View Experience/i })).toHaveCount(0)
  await expect(hero.getByRole('link', { name: /Get in Touch/i })).toHaveCount(0)
})

test('navigation has no separate Resume tab', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const nav = page.getByRole('navigation', { name: 'Primary' })
  await expect(nav.getByRole('link')).toHaveCount(6)
  await expect(nav.getByRole('link', { name: /^Resume$/i })).toHaveCount(0)
})

test('contact has two columns and five full-width stacked cards with original resume actions', async ({ page, request }) => {
  await page.goto('/contact', { waitUntil: 'networkidle' })
  await expect(page.getByRole('heading', { name: 'Let’s build something useful.' })).toBeVisible()
  await expect(page.getByText('Hyderabad, Telangana, India')).toBeVisible()

  const grid = page.locator('.contact-grid')
  const gridColumns = await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
  expect(gridColumns).toBe(2)

  const cards = grid.locator('.contact-card')
  await expect(cards).toHaveCount(5)
  const labels = await cards.evaluateAll((els) => els.map((el) => el.textContent?.trim() || ''))
  expect(labels[0]).toContain('GitHub')
  expect(labels[1]).toContain('GitLab')
  expect(labels[2]).toContain('LinkedIn')
  expect(labels[3]).toContain('Email')
  expect(labels[4]).toContain('Resume')
  expect(labels[4]).toContain(RESUME_NAME)

  const boxes = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))
  for (let i = 1; i < boxes.length; i += 1) {
    expect(boxes[i].top).toBeGreaterThan(boxes[i - 1].bottom - 2)
    expect(Math.abs(boxes[i].x - boxes[0].x)).toBeLessThan(3)
    expect(Math.abs(boxes[i].width - boxes[0].width)).toBeLessThan(3)
  }

  const view = cards.nth(4).getByRole('link', { name: /View/i })
  const download = cards.nth(4).getByRole('link', { name: /Download/i })
  await expect(view).toHaveAttribute('href', RESUME_PATH)
  await expect(view).toHaveAttribute('target', '_blank')
  await expect(download).toHaveAttribute('href', RESUME_PATH)
  await expect(download).toHaveAttribute('download', RESUME_NAME)

  const response = await request.get(RESUME_PATH)
  expect(response.status()).toBe(200)
  const body = await response.body()
  expect(body.length).toBe(70895)
  expect(createHash('sha256').update(body).digest('hex')).toBe(
    '4ed7044f79611c0f82dfdab73aa7297a3bca5c6b5ceed3f0088309ce418c6507',
  )

  // Tilt / glow / keyboard focus on all five cards
  for (let i = 0; i < 5; i += 1) {
    const card = cards.nth(i)
    await card.hover({ position: { x: 40, y: 20 } })
    await page.waitForTimeout(60)
    const border = await card.evaluate((el) => getComputedStyle(el).borderColor)
    expect(border).not.toBe('')
    await page.mouse.move(0, 0)
  }
  await cards.nth(0).focus()
  await expect(cards.nth(0)).toBeFocused()
})

test('contact reduced motion disables tilt transform', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto('/contact', { waitUntil: 'networkidle' })
  const card = page.locator('.contact-card').first()
  await card.hover()
  await page.waitForTimeout(80)
  const transform = await card.evaluate((el) => getComputedStyle(el).transform)
  expect(transform).toBe('none')
  await context.close()
})

test('experience renders exactly two stacked full-width cards without internal details', async ({ page }) => {
  await page.goto('/experience', { waitUntil: 'networkidle' })
  const cards = page.locator('main .experience-card')
  await expect(cards).toHaveCount(2)
  const boxes = await cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))
  expect(boxes[1].top).toBeGreaterThan(boxes[0].bottom)
  expect(Math.abs(boxes[1].x - boxes[0].x)).toBeLessThan(3)
  expect(Math.abs(boxes[1].width - boxes[0].width)).toBeLessThan(3)
  expect(boxes[0].width).toBeGreaterThan(800)

  await expect(cards.nth(0).getByText('Swecha Telangana')).toBeVisible()
  await expect(cards.nth(0).getByText('Software Developer Intern')).toBeVisible()
  await expect(cards.nth(0).getByText('July 2026 – Present')).toBeVisible()
  await expect(cards.nth(1).getByText('Infosys Springboard')).toBeVisible()
  await expect(cards.nth(1).getByText('Machine Learning Intern')).toBeVisible()
  await expect(cards.nth(1).getByText('December 2025 – February 2026')).toBeVisible()

  const mainText = await page.locator('main').innerText()
  expect(mainText).not.toMatch(/MR\s*!?\d+|merge request|Merged|Unpublished\/local/i)
})

test('dark and light themes render hero and experience cleanly', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  await expect(page.locator('html')).not.toHaveClass(/light/)
  await expect(page.getByRole('heading', { name: 'Keerthana Bingi' })).toBeVisible()
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(page.locator('html')).toHaveClass(/light/)
  await page.goto('/experience', { waitUntil: 'networkidle' })
  await expect(page.locator('main .experience-card')).toHaveCount(2)
  await expect(page.getByText('Swecha Telangana')).toBeVisible()
  await page.getByRole('button', { name: 'Toggle theme' }).click()
})
