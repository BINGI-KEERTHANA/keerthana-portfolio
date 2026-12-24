import { test, expect } from '@playwright/test'

const forbiddenVisibleTerms: Array<[string, RegExp]> = [
  ['verification (internal)', /\bverification\b(?!\s+portal\b)/i],
  ['evidence-backed', /evidence-backed/i],
  ['flagship', /\bflagship\b/i],
  ['merged status', /\bmerged\b/i],
  ['MR number', /MR\s*!?\d+/i],
  ['merge request label', /merge request/i],
  ['coming soon', /coming soon/i],
  ['unverified', /\bunverified\b/i],
  ['private path', /\/home\//],
  ['resume-reported', /resume-reported/i],
  ['scan filename', /scan filename/i],
  ['proof strip', /proof strip/i],
]

test('visitor-facing pages avoid internal terminology', async ({ page }) => {
  for (const path of ['/', '/about', '/skills', '/projects', '/projects/exohabitai', '/experience', '/contact']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(700)
    const text = await page.locator('body').innerText()
    for (const [label, pattern] of forbiddenVisibleTerms) {
      expect(text, `${path} contains forbidden term: ${label}`).not.toMatch(pattern)
    }
  }
})

test('theme toggles between dark and light and persists', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const bg = () =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor || getComputedStyle(document.documentElement).backgroundColor)
  const darkBg = await bg()
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(page.locator('html')).toHaveClass(/light/)
  await page.waitForTimeout(300)
  const lightBg = await bg()
  expect(lightBg).not.toBe(darkBg)
  await page.reload({ waitUntil: 'networkidle' })
  await expect(page.locator('html')).toHaveClass(/light/)
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(page.locator('html')).not.toHaveClass(/light/)

  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await page.goto('/projects', { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  await expect(page.locator('html')).toHaveClass(/light/)
  const cardBg = await page.locator('.project-card-3d').first().evaluate((el) => getComputedStyle(el).backgroundColor)
  expect(cardBg).toMatch(/rgb/)
  await page.getByRole('button', { name: 'Toggle theme' }).click()
})

test('projects page keeps a two-column grid on desktop and stacks on mobile', async ({ browser }) => {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await desktop.newPage()
  await page.goto('/projects', { waitUntil: 'networkidle' })
  const cards = page.locator('.project-card-3d')
  await expect(cards).toHaveCount(8)
  // Scroll through reveals to make sure every card becomes visible.
  for (let y = 0; y < 2600; y += 500) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await page.waitForTimeout(200)
  }
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  const gridOpacity = await page.locator('.projects-grid-cards > div').evaluateAll((els) =>
    els.map((el) => Number(getComputedStyle(el).opacity)),
  )
  expect(gridOpacity.every((o) => o > 0.9)).toBe(true)

  const box = (i: number) => cards.nth(i).boundingBox()
  const a = (await box(0))!
  const b = (await box(1))!
  const c = (await box(2))!
  expect(Math.abs(a.y - b.y)).toBeLessThan(6)
  expect(b.x).toBeGreaterThan(a.x + 200)
  expect(c.y).toBeGreaterThan(a.y + 100)

  await cards.first().hover({ position: { x: 80, y: 60 } })
  await page.mouse.move(80, 60)
  await page.waitForTimeout(450)
  const transform = await cards.first().evaluate((el) => getComputedStyle(el).transform)
  expect(transform).not.toBe('none')

  // Filter interaction
  await page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: 'Security' }).click()
  await page.waitForTimeout(500)
  const filtered = await page.locator('.project-card-3d h3').allInnerTexts()
  expect(filtered.length).toBeGreaterThan(0)
  expect(filtered.length).toBeLessThan(8)
  expect(filtered.join(' ')).toMatch(/IoT Guardian/)
  await page.getByRole('group', { name: 'Filter projects' }).getByRole('button', { name: 'All' }).click()
  await page.waitForTimeout(400)
  await expect(page.locator('.project-card-3d')).toHaveCount(8)
  await desktop.close()

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const m = await mobile.newPage()
  await m.goto('/projects', { waitUntil: 'networkidle' })
  const mCards = m.locator('.project-card-3d')
  await expect(mCards).toHaveCount(8)
  const m0 = (await mCards.nth(0).boundingBox())!
  const m1 = (await mCards.nth(1).boundingBox())!
  expect(Math.abs(m0.x - m1.x)).toBeLessThan(4)
  expect(m1.y).toBeGreaterThan(m0.y + 100)
  await mobile.close()
})

test('project detail renders repository names, tech logos, and related skills', async ({ page }) => {
  await page.goto('/projects/exohabitai', { waitUntil: 'networkidle' })
  await expect(page.locator('main h1')).toContainText('ExoHabitAI-Vision')
  const repoLinks = page.locator('main a[href*="github.com/BINGI-KEERTHANA"]')
  await expect(repoLinks.first()).toBeVisible()
  const repoTexts = await repoLinks.allInnerTexts()
  for (const text of repoTexts) {
    expect(text.trim().length).toBeGreaterThan(1)
    expect(text).not.toMatch(/undefined/i)
  }
  const techLinks = page.locator('aside a[href^="/skills?skill="]')
  expect(await techLinks.count()).toBeGreaterThan(4)
  await expect(page.locator('aside img[src^="/icons/tech/"]').first()).toBeVisible()
  await expect(page.getByText('Highlights', { exact: false })).toBeVisible()

  await page.goto('/projects/corpus-insight-hub', { waitUntil: 'networkidle' })
  const teamRepoLinks = page.locator('main a[href*="github.com/BINGI-KEERTHANA"]')
  expect(await teamRepoLinks.count()).toBeGreaterThanOrEqual(3)
  await expect(page.getByText('Team Project', { exact: false }).first()).toBeVisible()
})

test('professional experience timeline shows clean full-width roles and related project', async ({ page }) => {
  await page.goto('/experience', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('main h1')).toContainText('Professional Experience')
  await expect(page.getByText('Software Developer Intern')).toBeVisible()
  await expect(page.getByText('Machine Learning Intern')).toBeVisible()
  await expect(page.getByText('Swecha Telangana')).toBeVisible()
  await expect(page.getByText('Infosys Springboard')).toBeVisible()
  await expect(page.getByText('July 2026 – Present')).toBeVisible()
  await expect(page.getByText('December 2025 – February 2026')).toBeVisible()

  await expect(page.locator('main img[src="/icons/orgs/swecha.png"]')).toBeVisible()
  await expect(page.locator('main img[src="/icons/orgs/infosys.svg"]')).toBeVisible()
  expect(await page.locator('main .experience-card img[src^="/icons/tech/"]').count()).toBeGreaterThanOrEqual(8)

  await expect(page.getByRole('link', { name: /ExoHabitAI-Vision/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /ExoHabitAI-Vision/i })).toHaveAttribute('href', '/projects/exohabitai')

  // Visitor-facing professional timeline must not expose internal MR/contribution details.
  expect(await page.locator('main button[aria-expanded]').count()).toBe(0)
  const body = await page.locator('main').innerText()
  expect(body).not.toMatch(/merge request|\bMR\s*!?\d+/i)
  expect(body).not.toMatch(/Contribution accordion|\bMerged\b|Unpublished\/local|EHRS \(Swecha\)/i)
  await expect(page.getByRole('heading', { name: 'Open-source contributions' })).toHaveCount(0)
})

test('skills grid supports search, category filter, keyboard selection, and URL state', async ({ page }) => {
  await page.goto('/skills', { waitUntil: 'networkidle' })
  await expect(page.locator('.skills-layout')).toBeVisible()
  const skillButtons = page.locator('.skills-layout button[aria-pressed]')
  const count = await skillButtons.count()
  expect(count).toBeGreaterThanOrEqual(48)
  const labels = await skillButtons.evaluateAll((els) =>
    els.map((el) => (el.getAttribute('aria-label') || '').replace(/, selected$/, '').trim()),
  )
  expect(new Set(labels).size).toBe(48)

  const search = page.getByLabel('Search skills')
  await search.fill('python')
  await page.waitForTimeout(300)
  const visibleAfterSearch = await page.locator('.skills-layout button[aria-label]:visible').count()
  expect(visibleAfterSearch).toBeGreaterThan(0)
  expect(visibleAfterSearch).toBeLessThan(20)
  await search.fill('')

  await page.getByRole('group', { name: /Filter skills by category/i }).getByRole('button', { name: 'Security' }).click()
  await page.waitForTimeout(300)
  await expect(page.getByText('Linux', { exact: true }).first()).toBeVisible()

  await page.getByRole('group', { name: /Filter skills by category/i }).getByRole('button', { name: 'All' }).click()
  const python = page.getByRole('button', { name: /^Python(,|$)/ }).first()
  await python.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/skills\?skill=python/)
  await expect(page.getByRole('complementary', { name: 'Python details' })).toBeVisible()
  const relatedLink = page.getByRole('complementary', { name: 'Python details' }).getByRole('link', { name: /ExoHabitAI-Vision/ })
  await expect(relatedLink).toBeVisible()
  await relatedLink.click()
  await expect(page).toHaveURL(/\/projects\/exohabitai$/)
  await page.goBack()
  await expect(page).toHaveURL(/\/skills\?skill=python/)
  const panel = page.getByRole('complementary', { name: 'Python details' })
  await expect(panel).toBeVisible()
  // Selection persists across back-navigation; panel remains visible.
  await expect(panel).toBeVisible()
})

test('direct skill deep links select the skill and unknown routes render not-found', async ({ page }) => {
  await page.goto('/skills?skill=fastapi', { waitUntil: 'networkidle' })
  const panel = page.getByRole('complementary', { name: 'FastAPI details' })
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('link', { name: /OpenTV Hub/ })).toBeVisible()
  await page.goto('/does-not-exist', { waitUntil: 'networkidle' })
  await expect(page.locator('main')).toContainText(/not found/i)
  await page.getByRole('link', { name: /Go home/i }).click()
  await expect(page).toHaveURL(/\/$/)
})
