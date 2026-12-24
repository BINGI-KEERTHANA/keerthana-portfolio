import { test, expect, type Page } from '@playwright/test'

const routes = [
  { name: 'Home', path: '/', heading: /Keerthana Bingi/i },
  { name: 'About', path: '/about', heading: /Practical engineering\. Clear communication\./i },
  { name: 'Skills', path: '/skills', heading: /Technical Skills/i },
  { name: 'Projects', path: '/projects', heading: /Projects/i },
  { name: 'Experience', path: '/experience', heading: /Professional Experience/i },
  { name: 'Contact', path: '/contact', heading: /Let’s build something useful\./i },
] as const

async function assertRouteVisible(page: Page, heading: RegExp, path: string) {
  await expect(page).toHaveURL(new RegExp(`${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`))
  const h1 = page.locator('main h1').first()
  await expect(h1).toBeVisible()
  await expect(h1).toContainText(heading)

  const state = await page.evaluate(() => {
    const main = document.querySelector('main')
    const rect = main?.getBoundingClientRect()
    const style = main ? getComputedStyle(main) : null
    const h1el = main?.querySelector('h1')
    const h1Style = h1el ? getComputedStyle(h1el) : null
    const textLen = (main?.innerText || '').trim().length
    const children = main?.children.length ?? 0
    // detect a large stuck-invisible wrapper (the old bug) — ignore small animated reveals
    const stuck = [...(main?.querySelectorAll(':scope > div, :scope > div > div') || [])].filter((el) => {
      const s = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      return s.opacity === '0' && r.height > 200 && r.width > 200
    }).length
    return {
      mainOpacity: style?.opacity ?? '',
      mainVisibility: style?.visibility ?? '',
      h1Opacity: h1Style?.opacity ?? '',
      textLen,
      children,
      width: rect?.width ?? 0,
      height: rect?.height ?? 0,
      stuck,
    }
  })

  expect(state.mainVisibility, `main visibility on ${path}`).not.toBe('hidden')
  expect(state.mainOpacity, `main opacity on ${path}`).not.toBe('0')
  expect(state.h1Opacity, `h1 opacity on ${path}`).not.toBe('0')
  expect(state.children, `main children on ${path}`).toBeGreaterThan(0)
  expect(state.textLen, `main text length on ${path}`).toBeGreaterThan(30)
  expect(state.height, `main height on ${path}`).toBeGreaterThan(100)
  // Stuck invisible large wrappers are the regression; allow none.
  expect(state.stuck, `stuck invisible large elements on ${path}`).toBe(0)
}

function attachGuards(page: Page) {
  const errors: string[] = []
  const failed: string[] = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return
    const t = msg.text()
    if (t.includes('favicon') || t.includes('fonts.gst')) return
    errors.push(t)
  })
  page.on('requestfailed', (req) => {
    const url = req.url()
    if (url.includes('favicon')) return
    const err = req.failure()?.errorText || ''
    // Aborted navigations can happen during quick clicks; ignore.
    if (err === 'net::ERR_ABORTED') return
    if (/\.(js|css|woff2?)(\?|$)/.test(url) || url.includes('/assets/')) {
      failed.push(`${url} :: ${err}`)
    }
  })
  return { errors, failed }
}

test('desktop nav flow never produces a blank page', async ({ page }) => {
  const { errors, failed } = attachGuards(page)
  await page.goto('/', { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  await assertRouteVisible(page, routes[0].heading, '/')

  const seq = ['About', 'Skills', 'Projects', 'Experience', 'Contact', 'Home']
  for (const name of seq) {
    await page.locator('nav[aria-label="Primary"]').getByRole('link', { name, exact: true }).click()
    await page.waitForTimeout(450)
    const route = routes.find((r) => r.name === name)!
    await assertRouteVisible(page, route.heading, route.path)
  }

  // About -> Skills -> Projects specifically (reported repro)
  await page.goto('/', { waitUntil: 'networkidle' })
  for (const name of ['About', 'Skills', 'Projects']) {
    await page.locator('nav[aria-label="Primary"]').getByRole('link', { name, exact: true }).click()
    await page.waitForTimeout(500)
  }
  await assertRouteVisible(page, /Projects/i, '/projects')

  expect(failed, `failed asset requests: ${failed.join('\n')}`).toEqual([])
  const realErrors = errors.filter((e) => !/ResizeObserver|WebGL|three|GPU/i.test(e))
  expect(realErrors, `console/page errors: ${realErrors.join('\n')}`).toEqual([])
})

test('rapid repeated nav and back/forward keep content visible', async ({ page }) => {
  const { failed } = attachGuards(page)
  await page.goto('/', { waitUntil: 'networkidle' })
  const seq = ['About', 'Skills', 'Projects', 'About', 'Skills', 'Projects', 'Experience', 'Contact', 'Home', 'Projects', 'Skills']
  for (const name of seq) {
    await page.locator('nav[aria-label="Primary"]').getByRole('link', { name, exact: true }).click()
    await page.waitForTimeout(180)
  }
  await page.waitForTimeout(600)
  await assertRouteVisible(page, /Technical Skills/i, '/skills')

  await page.goBack()
  await page.waitForTimeout(400)
  await expect(page.locator('main h1').first()).toBeVisible()
  await expect(page.locator('main')).not.toBeEmpty()
  await page.goForward()
  await page.waitForTimeout(400)
  await expect(page.locator('main h1').first()).toBeVisible()
  expect(failed, `failed asset requests: ${failed.join('\n')}`).toEqual([])
})

test('projects to case study to skills keeps content visible', async ({ page }) => {
  const { failed } = attachGuards(page)
  await page.goto('/projects', { waitUntil: 'networkidle' })
  await page.waitForTimeout(700)
  await assertRouteVisible(page, /Projects/i, '/projects')
  await page.locator('a:has-text("Case Study")').first().click()
  await page.waitForTimeout(600)
  await expect(page).toHaveURL(/\/projects\/.+/)
  await expect(page.locator('main h1').first()).toBeVisible()
  const caseStudyH1 = (await page.locator('main h1').first().innerText()).trim()
  expect(caseStudyH1.length).toBeGreaterThan(2)

  await page.locator('nav[aria-label="Primary"]').getByRole('link', { name: 'Skills', exact: true }).click()
  await page.waitForTimeout(500)
  await assertRouteVisible(page, /Technical Skills/i, '/skills')
  expect(failed, `failed asset requests: ${failed.join('\n')}`).toEqual([])
})

test('direct URL load renders content', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route.path, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    await assertRouteVisible(page, route.heading, route.path)
  }
  await page.goto('/projects/exohabitai', { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  await expect(page.locator('main h1')).toContainText('ExoHabitAI-Vision')
})
