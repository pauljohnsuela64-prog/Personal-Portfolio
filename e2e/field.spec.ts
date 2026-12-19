import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'no-preference' })

test('keeps the same field across navigation and suspends when hidden', async ({ page }) => {
  await page.goto('/')
  const field = page.locator('.cosmos-field')
  await expect(field).toHaveAttribute('data-particles', /[1-9]/)
  const canvas = await field.locator('canvas').elementHandle()
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await expect(field).toHaveAttribute('data-scene', 'contact')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  await page.waitForTimeout(150)
  await expect(field).toHaveAttribute('data-scene', 'contact')
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(field).toHaveAttribute('data-scene', 'home')
  expect(await canvas?.evaluate(node => node.isConnected)).toBe(true)
})

test('retains a working field after WebGL loss or unavailability', async ({ page }) => {
  await page.goto('/')
  const field = page.locator('.cosmos-field')
  await expect(field).toHaveAttribute('data-renderer', /webgl2|canvas2d/)
  await field.locator('canvas').evaluate(canvas => {
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
  })
  await expect(field).toHaveAttribute('data-renderer', 'canvas2d')
  await expect(field.locator('canvas')).toHaveCount(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(field.locator('canvas')).toHaveCount(0)
  await expect(field).not.toHaveAttribute('data-particles')
})

test('steers the hero, reverses the scroll and clears transforms on pause', async ({ page }) => {
  await page.goto('/')
  const heading = page.locator('#home-heading')
  const surname = heading.locator('em')
  await expect(heading).toHaveAttribute('style', /scale\(1\)/)
  await page.mouse.move(1200, 250)
  await expect(surname).toHaveAttribute('style', /translateX\([23]\./)
  await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }))
  await expect(heading).toHaveAttribute('style', /scale\(0\.9/)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(heading).toHaveAttribute('style', /scale\(1\)/)
  await page.getByRole('button', { name: 'Motion' }).click()
  await expect(heading).toHaveCSS('transform', 'none')
  await expect(surname).toHaveCSS('transform', 'none')
  await expect(page.locator('.grazing-light')).toBeVisible()
})

for (const width of [390, 1440]) {
  test(`keeps restored anchors in place across motion changes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('/#projects')
    const field = page.locator('.cosmos-field')
    const projects = page.locator('#projects')
    const anchored = async () => {
      await expect(field).toHaveAttribute('data-scene', 'projects')
      await expect.poll(() => projects.evaluate(node =>
        Math.abs(node.getBoundingClientRect().top - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))
      )).toBeLessThan(2)
    }
    await anchored()
    await page.reload()
    await anchored()
    const motion = page.getByRole('button', { name: 'Motion' })
    for (const pressed of ['false', 'true']) {
      // Click in place so Playwright does not scroll the sticky header into view.
      const box = (await motion.boundingBox())!
      await page.mouse.click(box.x + 15, box.y + 15)
      await expect(motion).toHaveAttribute('aria-pressed', pressed)
      await anchored()
    }
  })
}

test.describe('mobile disclosure during Grazing', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test('opens on the first tap, stays usable during scroll and closes on navigation', async ({ page }) => {
    await page.goto('/')
    const field = page.locator('.cosmos-field')
    await expect(field).toHaveAttribute('data-particles', /[1-9]/)
    const button = page.getByRole('button', { name: 'Menu', exact: true })
    const links = page.getByRole('navigation', { name: 'Mobile' })
    const panel = page.locator('#mobile-navigation')
    await expect(links).toHaveCount(0)
    await expect(panel).toHaveAttribute('inert', '')
    await expect(panel).toHaveCSS('opacity', '0')
    const closedHeight = await panel.evaluate(node => node.offsetHeight)
    expect(closedHeight).toBeGreaterThan(0)
    await button.tap()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(links).toBeVisible()
    await expect(panel).toHaveCSS('opacity', '1')
    expect(await panel.evaluate(node => node.offsetHeight)).toBe(closedHeight)
    await page.evaluate(() => document.getElementById('about')?.scrollIntoView({ behavior: 'instant' }))
    await expect(field).toHaveAttribute('data-scene', 'about')
    await expect(links.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'location')
    await links.getByRole('link', { name: 'Home' }).tap()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(links).toHaveCount(0)
    await expect(panel.locator('a[href="#home"]')).toHaveAttribute('aria-current', 'location')
    await expect(page.locator('#home')).toBeFocused()
    await expect(field).toHaveAttribute('data-scene', 'home')
  })
})

test('keeps the selected underline through intermediate scenes and follows manual scroll after arrival', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Primary' })
  const field = page.locator('.cosmos-field')
  await expect(field).toHaveAttribute('data-scene', 'home')
  const contact = nav.getByRole('link', { name: 'Contact' })
  await nav.evaluate(node => {
    const history: string[] = []
    new MutationObserver(() => {
      // Sample at the actual underline change. Under load a later Playwright
      // round trip can arrive after smooth scrolling has already finished.
      const selected = node.querySelector('[aria-current]')
      const scene = document.querySelector('.cosmos-field')?.getAttribute('data-scene')
      if (selected && scene) selected.setAttribute('data-scene-at-selection', scene)
      history.push(selected?.getAttribute('href') ?? '')
      node.dataset.changes = history.join(',')
    }).observe(node, { subtree: true, attributes: true, attributeFilter: ['aria-current'] })
  })
  await contact.click()
  await expect(contact).toHaveAttribute('aria-current', 'location')
  await expect(contact).toHaveAttribute('data-scene-at-selection', /^(?!contact$)[a-z]+$/)
  await expect(field).toHaveAttribute('data-scene', 'contact')
  await expect(nav).toHaveAttribute('data-changes', '#contact')
  await page.mouse.wheel(0, -650)
  await expect(contact).not.toHaveAttribute('aria-current')

  const home = nav.getByRole('link', { name: 'Home' })
  await home.press('Enter')
  await expect(home).toHaveAttribute('aria-current', 'location')
  await expect(home).toHaveAttribute('data-scene-at-selection', /^(?!home$)[a-z]+$/)
  await expect(field).toHaveAttribute('data-scene', 'home')
  await expect(page.locator('#home')).toBeFocused()
})

test('static artwork and navigation survive unavailable graphics APIs', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'Worker', { value: undefined })
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.goto('/')
  const field = page.locator('.cosmos-field')
  await expect(field).toHaveAttribute('data-renderer', 'static')
  await expect(page.locator('.grazing-light')).toBeVisible()
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Projects' }).press('Enter')
  await expect(field).toHaveAttribute('data-scene', 'projects')
  await expect(page.locator('#projects')).toBeFocused()
  await expect(page.locator('#project-results article:visible')).toHaveCount(1)
})

test('turning motion off cancels outstanding graphics preparation', async ({ page }) => {
  await page.addInitScript(() => {
    class PendingWorker {
      constructor() { document.documentElement.dataset.preparing = 'yes' }
      terminate() { document.documentElement.dataset.preparing = 'no' }
    }
    Object.defineProperty(window, 'Worker', { value: PendingWorker })
  })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-preparing', 'yes')
  await page.getByRole('button', { name: 'Motion' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-preparing', 'no')
  await expect(page.locator('.cosmos-field canvas')).toHaveCount(0)
})
