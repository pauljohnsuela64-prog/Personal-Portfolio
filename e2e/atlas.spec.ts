import { expect, test } from '@playwright/test'
import { skillGroups } from '../src/content/skills'

test('atlas previews, pins and traverses the verified groups', async ({ page }) => {
  await page.goto('/#skills')
  const buttons = page.locator('.sky button')
  const panel = page.locator('#skill-details')
  await expect(buttons).toHaveCount(6)
  for (const [i, group] of skillGroups.entries()) {
    const button = buttons.nth(i)
    await button.hover()
    await expect(panel.getByRole('heading')).toHaveText(group.name)
    await expect(panel.getByRole('listitem')).toHaveText(group.items)
    // A failed sprite request still leaves the text visible. Check actual geometry.
    await expect.poll(() => panel.locator('.in-view use, .in-view img').evaluateAll(marks =>
      marks.filter(mark => mark instanceof SVGUseElement ? mark.getBBox().width > 0 :
        mark instanceof HTMLImageElement && mark.naturalWidth > 0).length
    )).toBe(group.items.length)
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  }
  await page.mouse.move(0, 0)
  await page.keyboard.press('ArrowRight')
  await expect(buttons.first()).toBeFocused()
  await expect(panel.getByRole('heading')).toHaveText('Programming')
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('Enter')
  await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.sky g').first()).not.toHaveCSS('transform', 'none')
  await expect(page.locator('.sky svg').first()).toHaveCSS('transform', 'none')
})

test('framework canvases wait for the atlas and prepare before selection', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.cosmos-field')).toHaveAttribute('data-scene', 'home')
  const count = skillGroups[2].items.length
  await expect(page.locator('.framework-mark canvas[hidden]')).toHaveCount(count)
  await page.locator('#skills').evaluate(node => node.scrollIntoView({ behavior: 'instant' }))
  await expect(page.locator('.framework-mark canvas:not([hidden])')).toHaveCount(count)
  await expect(page.locator('#skill-details .in-view h3')).toHaveText(skillGroups[0].name)
})

test('previews and project controls survive rejected observation', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'IntersectionObserver', { value: class {
      observe() { throw new Error('Observation unavailable') }
      disconnect() {}
    } })
  })
  await page.goto('/#skills')
  await expect(page.locator('.framework-mark canvas:not([hidden])')).toHaveCount(skillGroups[2].items.length)
  await page.getByRole('button', { name: 'Next project' }).click()
  await expect(page.locator('.project-controls [role=status] strong')).toHaveText('02')
})

test('framework previews have pixels before first activation and retain the SVG fallback', async ({ page }) => {
  await page.goto('/#skills')
  const previews = page.locator('.framework-mark canvas')
  await expect.poll(() => previews.evaluateAll(nodes => nodes.filter(node => {
    const canvas = node as HTMLCanvasElement
    if (canvas.hidden) return false
    const pixels = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)
    return pixels.data.some((channel, index) => index % 4 === 3 && channel > 0)
  }).length)).toBe(skillGroups[2].items.length)
  await page.getByRole('button', { name: 'Frameworks' }).click()
  await expect(previews.first()).toBeVisible()

  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.reload()
  await page.getByRole('button', { name: 'Frameworks' }).click()
  await expect(page.locator('.framework-mark img').first()).toBeVisible()
  await expect(previews.first()).toBeHidden()
})

test('formation unwinds and reforms on scroll', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.waitForSelector('canvas')
  const offset = () => page.locator('.sky polyline').last().evaluate(line => parseFloat(getComputedStyle(line).strokeDashoffset))
  for (const fraction of [0, .5, 0]) {
    await page.evaluate(f => {
      document.querySelector('#skills')!.scrollIntoView({ behavior: 'instant' })
      scrollBy({ top: -innerHeight * f, behavior: 'instant' })
    }, fraction)
    if (fraction) await expect.poll(offset).toBeGreaterThan(.4)
    else await expect.poll(offset).toBeLessThan(.05)
  }
})

test.describe('short phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 568 } })
  test('first Frameworks tap selects without an intermediate focus preview', async ({ page }) => {
    await page.goto('/#skills')
    const frameworks = page.getByRole('button', { name: 'Frameworks' })
    await frameworks.evaluate(button => {
      button.addEventListener('click', () => {
        button.dataset.beforeClick = document.querySelector('#skill-details .in-view h3')?.textContent ?? ''
      }, { capture: true, once: true })
    })
    await frameworks.tap()
    await expect(frameworks).toHaveAttribute('data-before-click', 'Programming')
    await expect(frameworks).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#skill-details').getByRole('heading')).toHaveText('Frameworks')
  })

  test('tap exposes the learning disclaimer', async ({ page }) => {
    await page.goto('/#skills')
    await page.getByRole('button', { name: 'Currently Learning' }).tap()
    await expect(page.getByText(skillGroups[5].context)).toBeInViewport()
    await expect(page.locator('#skill-details').getByText('Cloud computing')).toBeVisible()
  })
})
