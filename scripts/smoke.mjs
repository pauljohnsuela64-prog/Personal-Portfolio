import assert from 'node:assert/strict'
import console from 'node:console'
import { readFileSync } from 'node:fs'
import { argv } from 'node:process'
import { URL } from 'node:url'
import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'

const canonical = 'https://personal-portfolio-two-alpha-99.vercel.app/'
const projects = ['company-erp', 'driver-audit', 'it-assets', 'help-desk', 'polpol-ai',
  'bitemenu', 'fortress-defense', 'monster-hatchery']
const site = argv[2] ? new URL(argv[2]) : null
if (site) {
  assert(site.protocol === 'https:' || ['127.0.0.1', 'localhost'].includes(site.hostname))
  assert(!site.username && !site.password && site.href === site.origin + '/', 'Use a bare site origin')
}

async function verify(page, origin) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + new URL(r.url()).pathname)
  })
  const response = await page.goto(origin)
  assert.equal(response.status(), 200)
  assert.equal(new URL(page.url()).origin, origin, 'Unexpected redirect or login page')
  const policy = JSON.parse(readFileSync('vercel.json', 'utf8')).headers[0]
  for (const { key, value } of policy.headers) assert.equal(await response.headerValue(key), value, key)
  const html = await response.text()
  for (const id of ['home', 'about', 'skills', 'projects', 'experience', 'contact']) {
    assert(html.includes('<section id="' + id + '"'), 'Missing prerendered ' + id)
  }
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical)
  const title = await page.title()
  assert(title.startsWith('Paul John A. Suela | '))
  const description = await page.locator('meta[name="description"]').getAttribute('content')
  assert(description.includes('Fourth-year student'))
  const image = 'images/professional-800.jpg'
  const metadata = {
    'og:type': 'website', 'og:url': canonical, 'og:title': title, 'og:description': description,
    'og:image': canonical + image, 'og:image:type': 'image/jpeg',
    'og:image:width': '800', 'og:image:height': '1000', 'og:image:alt': 'Portrait of Paul John A. Suela',
    'twitter:card': 'summary', 'twitter:title': title, 'twitter:description': description,
    'twitter:image': canonical + image, 'twitter:image:alt': 'Portrait of Paul John A. Suela',
  }
  for (const [key, value] of Object.entries(metadata)) {
    const attr = key.startsWith('og:') ? 'property' : 'name'
    await expect(page.locator('meta[' + attr + '="' + key + '"]')).toHaveAttribute('content', value)
  }
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.svg')
  for (const [file, mime] of [['favicon.svg', 'image/svg+xml'], [image, 'image/jpeg'], ['robots.txt', 'text/plain']]) {
    const asset = await page.request.get(origin + '/' + file)
    assert.equal(asset.status(), 200, file)
    assert.equal(asset.headers()['content-type'].split(';')[0], mime, file)
    if (file === 'robots.txt') assert.match(await asset.text(), /^Allow: \/\s*$/m)
  }
  await expect(page.locator('#contact a')).toHaveAttribute('href', 'https://github.com/pauljohnsuela64-prog')
  await expect(page.locator('a[download], a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0)
  await expect(page.locator('.project-slide')).toHaveCount(projects.length)
  await expect(page.locator('article[aria-labelledby=title-polpol-ai] a')).toHaveCount(0)
  assert.deepEqual(await page.evaluate(async path => {
    const photo = new globalThis.Image()
    photo.src = path
    await photo.decode()
    return [photo.naturalWidth, photo.naturalHeight]
  }, image), [800, 1000])
  const broken = await page.evaluate(() => Array.from(globalThis.document.links)
    .filter(a => a.hash && a.origin === globalThis.location.origin && !globalThis.document.getElementById(a.hash.slice(1)))
    .map(a => a.hash))
  assert.deepEqual(broken, [])
  for (const id of projects) {
    const result = await page.goto(origin + '/?project=' + id + '#projects')
    assert.equal(result.status(), 200)
    await expect(page.locator('.cosmos-field')).toHaveAttribute('data-scene', 'projects')
    await expect(page.locator('.project-slide[data-active=true] h3')).toHaveAttribute('id', 'title-' + id)
    const shot = page.locator('.project-slide[data-active=true] img')
    await expect(shot).toBeVisible()
    await shot.evaluate(img => img.decode())
    assert.equal(await shot.evaluate(img => img.getAttribute('src').split('/').pop().split('.')[0]), id)
  }
  await page.getByRole('button', { name: 'Next project' }).click()
  await expect(page.locator('.project-slide[data-active=true] h3')).toHaveAttribute('id', 'title-company-erp')
  assert.deepEqual(errors, [])
  console.log('Passed', origin, '— headers, SEO, sharing assets, contacts, six scenes, eight deep links and images, carousel wrap')
}

let server, browser
try {
  if (!site) server = await preview({ preview: { host: '127.0.0.1', port: 4177 } })
  browser = await chromium.launch()
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await verify(page, site?.origin ?? new URL(server.resolvedUrls.local[0]).origin)
} finally {
  await browser?.close()
  await server?.close()
}
