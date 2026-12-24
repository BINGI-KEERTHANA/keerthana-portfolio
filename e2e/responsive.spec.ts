import { test, expect, type Browser } from '@playwright/test'

const pages = ['/', '/about', '/skills', '/projects', '/experience', '/contact']

const viewports = [
  { name: '360x800', width: 360, height: 800, mobile: true },
  { name: '390x844', width: 390, height: 844, mobile: true },
  { name: '768x1024', width: 768, height: 1024, mobile: true },
  { name: '1280x720', width: 1280, height: 720, mobile: false },
  { name: '1366x768', width: 1366, height: 768, mobile: false },
  { name: '1440x900', width: 1440, height: 900, mobile: false },
  { name: '1920x1080', width: 1920, height: 1080, mobile: false },
]

async function openPage(browser: Browser, width: number, height: number, mobile: boolean) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    deviceScaleFactor: 1,
  })
  const page = await context.newPage()
  const errors: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  return { context, page, errors }
}

for (const vp of viewports) {
  test.describe(`responsive ${vp.name}`, () => {
    test('all pages render without horizontal overflow or console errors', async ({ browser }) => {
      const { context, page, errors } = await openPage(browser, vp.width, vp.height, vp.mobile)
      for (const path of pages) {
        await page.goto(path, { waitUntil: 'domcontentloaded' })
        await expect(page.locator('main')).toBeVisible()
        await expect(page.locator('main h1').first()).toBeVisible()
        // Let lazy route chunks and entrance transitions settle.
        await page.waitForTimeout(path === '/' ? 900 : 350)
        const metrics = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          iw: window.innerWidth,
          h1: document.querySelectorAll('h1').length,
        }))
        expect(metrics.sw, `${vp.name} ${path} horizontal overflow`).toBeLessThanOrEqual(metrics.iw + 1)
        expect(metrics.h1, `${vp.name} ${path} heading`).toBeGreaterThanOrEqual(1)
      }
      expect(errors, errors.join('\n')).toEqual([])
      await context.close()
    })

    test('primary navigation works and header is reachable', async ({ browser }) => {
      const { context, page, errors } = await openPage(browser, vp.width, vp.height, vp.mobile)
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      await expect(page.getByRole('link', { name: 'KEERTHANA BINGI' })).toBeVisible()

      if (vp.mobile) {
        const menuButton = page.getByRole('button', { name: /Open menu/i })
        await expect(menuButton).toBeVisible()
        await menuButton.click()
        await expect(page.getByRole('button', { name: /Close menu/i })).toBeVisible()
        await page.locator('.mobile-menu').getByRole('link', { name: 'Projects' }).click()
      } else {
        await page.locator('nav[aria-label="Primary"]').getByRole('link', { name: 'Projects' }).click()
      }
      await expect(page).toHaveURL(/\/projects$/)
      await expect(page.locator('main h1')).toContainText('Projects')
      expect(errors, errors.join('\n')).toEqual([])
      await context.close()
    })
  })
}

test('mobile homepage stays readable and interactive at 360px', async ({ browser }) => {
  const { context, page, errors } = await openPage(browser, 360, 800, true)
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(1500)
  const hero = page.locator('main section').first()
  await expect(hero.getByRole('heading', { name: /Keerthana Bingi/i })).toBeVisible()
  const ctas = hero.getByRole('link')
  const ctaCount = await ctas.count()
  expect(ctaCount).toBeGreaterThanOrEqual(2)
  for (let i = 0; i < Math.min(ctaCount, 4); i++) {
    const box = await ctas.nth(i).boundingBox()
    if (box) {
      expect(box.width).toBeGreaterThan(20)
      expect(box.height).toBeGreaterThan(20)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(361)
    }
  }
  // Hero 3D canvas or static fallback must be present on mobile too.
  const sceneCount = await page.locator('.hero-canvas-shell canvas, .hero-canvas-shell .orbital-fallback').count()
  expect(sceneCount).toBeGreaterThanOrEqual(1)
  expect(errors, errors.join('\n')).toEqual([])
  await context.close()
})
