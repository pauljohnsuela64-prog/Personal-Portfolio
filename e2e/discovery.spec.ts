import { expect, test, type Page } from '@playwright/test'

test.use({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 900 } })

async function violetLight(page: Page) {
  // The fixed field fills the 1440 × 900 viewport. Clip before PNG encoding
  // to the same (150, 22, 150, 62) region of the 300 × 150 reference image.
  const image = await page.screenshot({ clip: { x: 720, y: 132, width: 720, height: 372 } })
  return page.evaluate(async data => {
    const bytes = Uint8Array.from(atob(data), char => char.charCodeAt(0))
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(bitmap, 0, 0, 150, 62)
    const pixels = ctx.getImageData(0, 0, 150, 62).data
    let bright = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 2] > 60 && pixels[i + 2] > pixels[i] * 1.25) bright++
    }
    return bright
  }, image.toString('base64'))
}

test('About reveals luminous gas and clears it when scrolling back to Grazing', async ({ page }) => {
  await page.goto('/#about')
  const field = page.locator('.cosmos-field')
  await expect(field).toHaveAttribute('data-scene', 'about')
  await expect.poll(() => violetLight(page)).toBeGreaterThan(500)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await expect(field).toHaveAttribute('data-scene', 'home')
  await expect.poll(() => violetLight(page)).toBeLessThan(500)
})

test('context loss retains a luminous Canvas2D nebula and motion off removes the canvas', async ({ page }) => {
  await page.goto('/#about')
  const field = page.locator('.cosmos-field')
  await expect(field).toHaveAttribute('data-scene', 'about')
  await field.locator('canvas').evaluate(canvas => {
    canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
  })
  await expect(field).toHaveAttribute('data-renderer', 'canvas2d')
  await expect.poll(() => violetLight(page)).toBeGreaterThan(500)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(field.locator('canvas')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'About Me' })).toBeVisible()
})

test.describe('phone layout', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  test('keeps native viewport width and About alignment on a direct visit', async ({ page }) => {
    await page.goto('/#about')
    await expect(page.locator('.cosmos-field')).toHaveAttribute('data-renderer', /webgl2|canvas2d/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    await expect(page.locator('.cosmos-field')).toHaveAttribute('data-scene', 'about')
    await expect(page.locator('#about-heading')).toBeInViewport()
  })
})
