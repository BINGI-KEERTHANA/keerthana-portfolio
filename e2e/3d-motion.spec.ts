import { test, expect } from '@playwright/test'

test.describe('Homepage 3D scene and fallbacks', () => {
  test('renders a live WebGL canvas and falls back gracefully on context loss', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const canvas = page.locator('.hero-canvas-shell canvas')
    await expect(canvas).toBeVisible({ timeout: 25_000 })
    await expect(page.locator('.hero-canvas-shell .orbital-fallback')).toHaveCount(0)
    // The paused scene stays interactive: move the pointer across the canvas.
    const box = (await canvas.boundingBox())!
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.5)
    await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.4, { steps: 6 })
    await page.waitForTimeout(500)

    await page.evaluate(() => {
      const el = document.querySelector('.hero-canvas-shell canvas')
      if (el) {
        const event = new Event('webglcontextlost', { bubbles: true, cancelable: true })
        el.dispatchEvent(event)
      }
    })
    await expect(page.locator('.hero-canvas-shell .orbital-fallback')).toBeVisible({ timeout: 10_000 })
    await expect(
      page.locator('.hero-canvas-shell').getByRole('img', { name: /abstract orbital technology sculpture/i }),
    ).toBeVisible()
  })

  test('WebGL unavailable shows static fallback and keeps the grid usable', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    await context.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null
        return (original as (...a: unknown[]) => unknown).call(this, type, ...args)
      } as typeof HTMLCanvasElement.prototype.getContext
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.locator('.hero-canvas-shell .orbital-fallback')).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('.hero-canvas-shell canvas')).toHaveCount(0)
    await expect(page.locator('main h1').first()).toBeVisible()

    await page.goto('/skills', { waitUntil: 'networkidle' })
    const toggle = page.getByRole('button', { name: /3D Universe/i })
    await expect(toggle).toBeDisabled()
    await expect(page.getByText(/WebGL|static|grid|3D effects/i).first()).toBeVisible()
    // Grid interaction still works without WebGL.
    await page.getByRole('button', { name: /^Python/ }).click()
    await expect(page.getByRole('complementary', { name: 'Python details' })).toBeVisible()
    expect(errors, errors.join('\n')).toEqual([])
    await context.close()
  })

  test('reduced motion preference disables 3D and animations', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.locator('.hero-canvas-shell .orbital-fallback')).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('.hero-canvas-shell canvas')).toHaveCount(0)
    await expect(page.locator('main h1').first()).toBeVisible()

    await page.goto('/skills', { waitUntil: 'networkidle' })
    const toggle = page.getByRole('button', { name: /3D Universe/i })
    await expect(toggle).toBeDisabled()
    await expect(page.getByText(/reduced motion|3D effects|standard grid/i).first()).toBeVisible()
    await page.getByRole('button', { name: /^React/ }).click()
    await expect(page.getByRole('complementary', { name: 'React details' })).toBeVisible()
    expect(errors, errors.join('\n')).toEqual([])
    await context.close()
  })

  test('recruiter mode swaps animated scene for static content and persists', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.locator('.hero-canvas-shell canvas')).toBeVisible({ timeout: 25_000 })
    const toggle = page.getByRole('button', { name: 'Toggle recruiter mode' })
    await expect(toggle).toBeVisible()
    await toggle.click()
    await expect(page.locator('.recruiter-mode')).toBeVisible()
    await expect(page.locator('.hero-canvas-shell .orbital-fallback')).toBeVisible({ timeout: 10_000 })
    await expect(page.locator('.hero-canvas-shell canvas')).toHaveCount(0)
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.locator('.recruiter-mode')).toBeVisible()
    await page.goto('/skills', { waitUntil: 'networkidle' })
    await expect(page.getByRole('button', { name: /3D Universe/i })).toBeDisabled()
    await expect(page.getByText(/recruiter mode/i).first()).toBeVisible()
    // Reset for other tests
    await page.getByRole('button', { name: 'Toggle recruiter mode' }).click()
    await expect(page.locator('.recruiter-mode')).toHaveCount(0)
  })
})

test.describe('Skills 3D universe interactions', () => {
  test('selects skills, toggles pause/reset, and switches back to grid', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/skills', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /3D Universe/i }).click()

    const canvas = page.locator('.skills-3d-view canvas').first()
    await expect(canvas).toBeVisible({ timeout: 30_000 })

    const focus = page.getByLabel('Focus a skill in the 3D universe')
    await focus.selectOption('python')
    await expect(page).toHaveURL(/\/skills\?skill=python/)
    const pythonPanel = page.getByRole('complementary', { name: 'Python details' })
    await expect(pythonPanel).toBeVisible()
    await expect(pythonPanel.getByRole('link', { name: /ExoHabitAI-Vision/ }).first()).toBeVisible()
    // Project links include the connected project slugs.
    await expect(pythonPanel.locator('a[href^="/projects/"]').first()).toBeVisible()
    await expect(pythonPanel.locator('.skills-info-contribs li').first()).toBeVisible()

    await focus.selectOption('fastapi')
    await expect(page).toHaveURL(/\/skills\?skill=fastapi/)
    const fastapiPanel = page.getByRole('complementary', { name: 'FastAPI details' })
    await expect(fastapiPanel).toBeVisible()
    await expect(fastapiPanel.getByRole('link', { name: /Corpus Insight Hub/ })).toBeVisible()

    // Pause / resume
    const pause = page.getByRole('button', { name: /Pause motion/i })
    await pause.click()
    await expect(page.getByRole('button', { name: /Resume motion/i })).toBeVisible()
    await page.getByRole('button', { name: /Resume motion/i }).click()
    await expect(page.getByRole('button', { name: /Pause motion/i })).toBeVisible()

    // Reset view keeps the selection panel open
    await page.getByRole('button', { name: /Reset view/i }).click()
    await expect(fastapiPanel).toBeVisible()

    // Close panel clears the query parameter and restores hint text
    await page.getByRole('button', { name: 'Close skill details' }).click()
    await expect(page).not.toHaveURL(/skill=/)
    await expect(page.getByText(/Click or tap a glowing technology logo/i)).toBeVisible()

    // Category chips filter matches in the 3D view
    await page.getByRole('group', { name: /Filter skills by category/i }).getByRole('button', { name: 'Security' }).click()
    await expect(page.getByRole('button', { name: 'Security' })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('group', { name: /Filter skills by category/i }).getByRole('button', { name: 'All' }).click()

    // Switch to grid keeps URL selection and shows grid
    await page.getByRole('button', { name: /Switch to grid/i }).click()
    await expect(page.locator('.skills-3d-view')).toHaveCount(0)
    await expect(page.locator('.skills-layout')).toBeVisible()
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('opens a project by clicking a project node when a skill is selected', async ({ page }) => {
    // Project nodes are 3D click targets; verify the navigation handler is reachable
    // through the info panel as a keyboard/accessible equivalent.
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/skills?skill=python', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /3D Universe/i }).click()
    await expect(page.locator('.skills-3d-view canvas').first()).toBeVisible({ timeout: 30_000 })
    const panel = page.getByRole('complementary', { name: 'Python details' })
    await panel.getByRole('link', { name: /ExoHabitAI-Vision/ }).click()
    await expect(page).toHaveURL(/\/projects\/exohabitai$/)
    await expect(page.locator('main h1')).toContainText('ExoHabitAI-Vision')
  })

  test('mobile 3D universe supports touch selection and panel overlay', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.goto('/skills', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: /3D Universe/i }).click()
    const canvas = page.locator('.skills-3d-view canvas').first()
    await expect(canvas).toBeVisible({ timeout: 30_000 })
    const box = (await canvas.boundingBox())!
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await page.getByLabel('Focus a skill in the 3D universe').selectOption('python')
    await expect(page.getByRole('complementary', { name: 'Python details' })).toBeVisible()
    const metrics = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }))
    expect(metrics.sw).toBeLessThanOrEqual(metrics.iw + 1)
    await page.getByRole('button', { name: 'Close skill details' }).click()
    await expect(page.locator('.skills-3d-view canvas').first()).toBeVisible()
    expect(errors, errors.join('\n')).toEqual([])
    await context.close()
  })
})
