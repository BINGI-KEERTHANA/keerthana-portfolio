import { expect, test } from '@playwright/test'

test.describe('Phase 6.4.2 targeted corrections', () => {
  test('homepage professional journey is left-aligned and has one common action', async ({ page }) => {
    await page.goto('/')
    const heading = page.getByRole('heading', { name: 'Professional Journey' })
    await expect(heading).toBeVisible()

    const align = await heading.evaluate((el) => getComputedStyle(el).textAlign)
    expect(['left', 'start']).toContain(align)

    // Eyebrow above it should also be left-aligned
    const eyebrow = page.locator('text=Experience').first()
    const eyebrowAlign = await eyebrow.evaluate((el) => getComputedStyle(el).textAlign)
    expect(['left', 'start', '-webkit-auto']).toContain(eyebrowAlign)

    // Exactly one View Full Experience action on the whole home page
    const actions = page.getByRole('link', { name: /View Full Experience/i })
    await expect(actions).toHaveCount(1)
    await expect(actions).toHaveAttribute('href', '/experience')

    // Org names and logos visible
    await expect(page.getByText('Swecha Telangana', { exact: true })).toBeVisible()
    await expect(page.getByText('Infosys Springboard', { exact: true })).toBeVisible()
    const swecha = page.locator('img[alt="Swecha Telangana logo"]')
    const infosys = page.locator('img[alt="Infosys Springboard logo"]')
    await swecha.scrollIntoViewIfNeeded()
    await expect(swecha).toBeVisible()
    await expect(infosys).toBeVisible()
    expect(await swecha.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(10)
    expect(await infosys.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(10)

    // Relevant tech logos present (spot check)
    await expect(page.locator('img[alt="Python"]').first()).toBeVisible()
    await expect(page.locator('img[alt="React"]').first()).toBeVisible()
  })

  test('homepage contact preview shows one illustration state and one Get in Touch arrow', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: "Let's create something meaningful." })).toBeVisible()

    // No placeholder labels
    await expect(page.locator('text=Contact Illustration')).toHaveCount(0)
    await expect(page.locator('text=WebGL Illustration')).toHaveCount(0)

    // Exactly one Get in Touch action
    const ctas = page.getByRole('link', { name: /Get in Touch/i })
    await expect(ctas).toHaveCount(1)
    await expect(ctas).toHaveAttribute('href', '/contact')

    // One visual state: either the 3D canvas OR the static fallback SVG envelope is present, not a generic icon placeholder
    const contactSection = page.locator('section').filter({ has: page.getByRole('heading', { name: "Let's create something meaningful." }) })
    const contactCanvas = contactSection.locator('canvas')
    const fallbackEnvelope = contactSection.locator('svg[aria-hidden="true"]').filter({ has: page.locator('path[d="M22 58 L120 128 L218 58 L120 18 Z"]') })
    // Wait for one of them to appear (lazy 3D can take a moment)
    await expect(contactCanvas.or(fallbackEnvelope)).toBeVisible({ timeout: 15000 })
    const contactCanvasCount = await contactCanvas.count()
    const fallbackCount = await fallbackEnvelope.count()
    // Exactly one visual state in the contact section
    expect(contactCanvasCount + fallbackCount).toBe(1)
    // No generic "small icon in empty box" placeholder (the old SVG circle+path icon)
    await expect(page.locator('svg circle[cx="12"][cy="12"][r="10"] path[d="M8 12l4 4L20 8M8 12l4-4L20 16"]')).toHaveCount(0)

    // No duplicate social icon row in contact preview: hero has 4 social links, footer has 4, total 8 on home
    const githubLinks = page.locator('a[aria-label="GitHub"]')
    const count = await githubLinks.count()
    expect(count).toBe(2) // hero + footer only
  })

  test('about page shows 3 cert cards with working View Certificate links and real logos', async ({ page }) => {
    await page.goto('/about')
    await expect(page.getByRole('heading', { name: 'Professional Certifications' })).toBeVisible()

    // Three View Certificate actions
    const viewCerts = page.getByRole('link', { name: /View Certificate/i })
    await expect(viewCerts).toHaveCount(3)

    const hrefs = await viewCerts.evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).getAttribute('href')))
    expect(hrefs).toContain('/certificates/BINGI_KEERTHANA_MICROSOFT_AI900.pdf')
    expect(hrefs).toContain('/certificates/BINGI_KEERTHANA_INFOSYS_ML.pdf')
    expect(hrefs).toContain('/certificates/BINGI_KEERTHANA_NPTEL_DBMS.pdf')
    for (const href of hrefs) {
      expect(href).not.toBe('#')
      expect(href).not.toBe('')
      expect(href).not.toBeNull()
    }

    // Logos load
    const ms = page.locator('img[alt="Microsoft logo"]')
    const nptel = page.locator('img[alt="NPTEL logo"]')
    const infosys = page.locator('img[alt="Infosys logo"]')
    await expect(ms).toBeVisible()
    await expect(nptel).toBeVisible()
    await expect(infosys).toBeVisible()
    expect(await ms.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(5)
    expect(await nptel.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(10)
    expect(await infosys.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(10)

    // Verification portals are meaningful (not placeholder)
    const certiport = page.getByRole('link', { name: /Verification Portal/i }).filter({ hasText: 'Verification Portal' })
    const count = await certiport.count()
    expect(count).toBeGreaterThanOrEqual(1)
    const portalHrefs = await page.getByRole('link', { name: /Verification Portal/i }).evaluateAll((els) =>
      els.map((e) => (e as HTMLAnchorElement).href),
    )
    for (const h of portalHrefs) {
      expect(h).toMatch(/^https:\/\//)
      expect(h).not.toContain('/about#')
    }

    // No placeholder anchors anywhere on about
    const allHrefs = await page.locator('a[href]').evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).getAttribute('href')))
    expect(allHrefs).not.toContain('#')
  })

  test('milestone actions point to correct destinations', async ({ page }) => {
    await page.goto('/about')
    await expect(page.getByRole('heading', { name: 'Professional Milestones' })).toBeVisible()

    const project = page.getByRole('link', { name: /View Project/i })
    await expect(project).toHaveAttribute('href', '/projects/exohabitai')

    const contribution = page.getByRole('link', { name: /View Contribution/i })
    await expect(contribution).toHaveAttribute('href', 'https://code.swecha.org/PublicDesign/graphics/-/merge_requests/49')
    await expect(contribution).toHaveAttribute('target', '_blank')

    const release = page.getByRole('link', { name: /View Release/i })
    await expect(release).toHaveAttribute('href', 'https://code.swecha.org/BINGI-KEERTHANA/opentv-hub/-/releases/v1.0.0')
    await expect(release).toHaveAttribute('target', '_blank')
  })

  test('certificate PDFs are served in local preview', async ({ request }) => {
    for (const name of [
      'BINGI_KEERTHANA_MICROSOFT_AI900.pdf',
      'BINGI_KEERTHANA_INFOSYS_ML.pdf',
      'BINGI_KEERTHANA_NPTEL_DBMS.pdf',
    ]) {
      const res = await request.get(`/certificates/${name}`)
      expect(res.status()).toBe(200)
      expect(res.headers()['content-type']).toContain('pdf')
      const body = await res.body()
      expect(body.subarray(0, 4).toString()).toBe('%PDF')
      expect(body.length).toBeGreaterThan(1000)
    }
  })
})
