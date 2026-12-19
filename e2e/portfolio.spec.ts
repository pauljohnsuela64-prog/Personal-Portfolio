import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => { await page.goto('/') })

test('coordinates motion, saved preferences and live reduced motion changes', async ({ page }) => {
  const motion = page.getByRole('button', { name: 'Motion' })
  const field = page.locator('.cosmos-field')
  await expect(motion).toBeDisabled()
  await expect(field.locator('canvas')).toHaveCount(0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(field.locator('canvas')).toHaveCount(1)
  await motion.press('Space')
  await page.reload()
  await expect(motion).toHaveAttribute('aria-pressed', 'false')
  await expect(field.locator('canvas')).toHaveCount(0)
  await motion.click()
  await page.goto('/#projects')
  await expect(field).toHaveAttribute('data-scene', 'projects')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(field.locator('canvas')).toHaveCount(0)
  await expect(page.locator('#project-results article')).toHaveCount(8)
})

test('keyboard skip link and desktop section navigation', async ({ page }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: /skip to content/i })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  const link = page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Projects' })
  await link.click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(link.locator('span')).toHaveCSS('transition-duration', '0s')
  await expect(link.locator('span')).toHaveCSS('background-size', '100% 2px')
  await expect(link).toHaveAttribute('aria-current', 'location')
})

test('dark palette before React under a light OS preference and strict CSP', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.route('**/assets/*.js', route => route.abort())
  const response = await page.reload()
  expect(response?.headers()['content-security-policy']).toMatch(/script-src 'self';/)
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.locator('html')).toHaveCSS('background-color', 'rgb(3, 4, 10)')
  await expect(page.locator('script:not([src])')).toHaveCount(0)
  await expect(page.locator('#home-heading')).toBeVisible()
  await expect(page.locator('.hero-description')).toContainText('Exploring software development')
  await expect(page.locator('#home a[href="#projects"]')).toBeVisible()
})

test('project filtering updates cards and count', async ({ page }) => {
  await page.getByRole('combobox').selectOption('Games')
  await expect(page.getByRole('status')).toHaveText('01 / 02 Fortress Defense')
  await expect(page.locator('#project-results article')).toHaveCount(2)
  await page.getByRole('combobox').selectOption('All')
  await expect(page.locator('#project-results article')).toHaveCount(8)
})

test('narrow mobile layout and keyboard menu', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  const menu = page.getByRole('button', { name: /^Menu/ })
  await menu.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Contact' }).click()
  await expect(page.locator('#contact')).toBeFocused()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})

test('public contact and private project boundaries', async ({ page, request }) => {
  await expect(page.locator('#contact a')).toHaveAttribute('href', 'https://github.com/pauljohnsuela64-prog')
  await page.getByRole('button', { name: 'Show PolPol AI' }).click()
  await expect(page.getByRole('article', { name: 'PolPol AI' })).toBeVisible()
  await expect(page.getByRole('article', { name: 'PolPol AI' }).getByRole('link')).toHaveCount(0)
  await expect(page.locator('a[download], a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0)
  for (const path of ['/.private/resume.pdf', '/documents/resume.pdf']) {
    const response = await request.get(path)
    expect([403, 404].includes(response.status()) || (response.headers()['content-type']?.includes('text/html') && (await response.text()).includes('<div id="root">'))).toBeTruthy()
  }
})

for (const width of [1280, 375]) {
  test(`axe accessibility at ${width}px in the dark palette`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    if (width === 375) await page.getByRole('button', { name: /^Menu/ }).click()
    const result = await new AxeBuilder({ page }).analyze()
    expect(result.violations.map(({ id, nodes }) => [id, nodes.map(n => n.target)])).toEqual([])
  })
}

test('direct project navigation, keyboard wrapping and image fallback', async ({ page }) => {
  await page.goto('/?project=monster-hatchery#projects')
  const current = page.locator('#project-results article:visible')
  await expect(current).toHaveCount(1)
  await expect(current.getByRole('heading')).toHaveText('Monster Hatchery')
  const next = page.getByRole('button', { name: 'Next project' })
  await next.press('ArrowRight')
  await expect(next).toBeFocused()
  await expect(current.getByRole('heading')).toHaveText('Company Operations ERP')
  await expect(page).toHaveURL(/project=company-erp#projects$/)
  await current.locator('img').dispatchEvent('error')
  await expect(current.getByText('Preview unavailable')).toBeVisible()
  await expect(current).toHaveCSS('animation-name', 'none')
})

test('swipe changes projects and vertical gestures do not', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 })
  await page.goto('/#projects')
  const stage = page.locator('#project-results')
  for (const [x, y, name] of [[180, 40, 'Company Operations ERP'], [30, 190, 'Driver Audit Management System']] as const) {
    await stage.dispatchEvent('touchstart', { touches: [{ identifier: 0, clientX: 200, clientY: 200 }] })
    await stage.dispatchEvent('touchend', { changedTouches: [{ identifier: 0, clientX: x, clientY: y }] })
    await expect(stage.getByRole('heading')).toHaveText(name)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('static markup keeps every case study readable', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  await page.goto('/#projects')
  await expect(page.locator('#project-results article:visible')).toHaveCount(8)
  await expect(page.locator('.project-controls')).toBeHidden()
  await page.close()
})

test('arrow navigation from a case study link preserves visible keyboard focus', async ({ page }) => {
  await page.goto('/#projects')
  const slide = page.locator('#project-results article:visible')
  const first = await slide.getByRole('heading').innerText()
  await slide.getByRole('link').first().press('ArrowRight')
  await expect(slide.getByRole('heading')).not.toHaveText(first)
  await expect(slide.getByRole('heading')).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(slide.getByRole('heading')).toHaveText(first)
  await expect(slide.getByRole('heading')).toBeFocused()
})
