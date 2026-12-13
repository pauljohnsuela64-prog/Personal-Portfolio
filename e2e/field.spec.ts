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
