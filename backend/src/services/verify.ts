import { PublicError, config } from '../config.ts'
import { chromium } from 'playwright'
import type { Target } from '../validation/report.ts'
import { build } from 'vite'
import { resolve, join } from 'node:path'

export function contrast(hex: string) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map((value) => parseInt(value, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}
export async function regression(target: Target, source: string) {
  if (target === 'contrast') {
    const value = source.match(/color:\s*(#[\da-f]{6})/i)?.[1]
    if (!value || contrast(value) < 4.5) return 'The total needs at least 4.5:1 contrast on white.'
    return ''
  }
  // Only trusted repository code with an AST-checked expression reaches this import.
  const pricing = await import(
    'data:text/javascript;base64,' + Buffer.from(source).toString('base64')
  )
  if (target === 'quantity') {
    for (const [unit, count] of [
      [100, 3],
      [0, 2],
      [120, 0],
      [37, 7],
      [499, 1],
      [1299, 20],
    ]) {
      if (pricing.lineAmount(unit, count) !== unit * count)
        return 'Incorrect line amount for ' + unit + ' × ' + count + '.'
    }
    for (const price of [499, 899, 1299]) {
      for (let count = 1; count <= 20; count++) {
        if (pricing.lineAmount(price, count) !== price * count)
          return 'Quantity failed on a catalog item.'
      }
    }
    if (
      pricing.calculateOrder([
        { price: 47, quantity: 3 },
        { price: 29, quantity: 2 },
      ]).subtotal !== 199
    )
      return 'Mixed rows should total 199.'
  } else {
    for (const [gross, discount, expected] of [
      [3996, 400, 99],
      [4000, 400, 0],
      [3999, 400, 99],
      [4001, 400, 0],
      [3600, 0, 0],
      [3000, 300, 99],
      [8200, 820, 0],
    ]) {
      if (pricing.deliveryFee(gross, discount) !== expected)
        return 'Delivery for ' + gross + ' minus ' + discount + ' should be ' + expected + '.'
    }
    for (let subtotal = 1; subtotal <= 53940; subtotal++) {
      const discount = subtotal >= 3000 ? Math.round(subtotal / 10) : 0
      const fee = subtotal - discount >= 3600 ? 0 : 99
      if (pricing.deliveryFee(subtotal, discount) !== fee)
        return 'Delivery for ' + subtotal + ' minus ' + discount + ' should be ' + fee + '.'
    }
  }
  return ''
}
export async function bundle(dir: string, path?: string, source?: string) {
  await build({
    root: resolve('frontend'),
    logLevel: 'error',
    build: { outDir: dir, emptyOutDir: true },
    plugins: [
      {
        name: 'verified-source',
        enforce: 'pre',
        load(id) {
          if (path && id.replaceAll('\\', '/') === resolve(path).replaceAll('\\', '/'))
            return source
        },
      },
    ],
  })
}
export async function checkBrowser(dir: string, target: Target) {
  const browser = await chromium
    .launch({ executablePath: config.CHROMIUM_PATH || undefined, timeout: 12000 })
    .catch(() => {
      throw new PublicError('Chromium unavailable. Run npx playwright install chromium.')
    })
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(6000)
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== 'http://cart.local') return route.abort()
      if (url.pathname === '/api/events') return route.fulfill({ status: 204 })
      const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
      if (!/^(index\.html|[a-z]+\.svg|assets\/[\w.-]+)$/.test(name)) return route.abort()
      return route.fulfill({ path: join(dir, name) })
    })
    await page.goto('http://cart.local/')
    const total = page.locator('.order-total strong')
    await total.waitFor()
    if (target === 'contrast') {
      const rgb = await total.evaluate((el) => getComputedStyle(el).color)
      const hex =
        '#' +
        rgb
          .match(/\d+/g)!
          .map((n) => Number(n).toString(16).padStart(2, '0'))
          .join('')
      if (contrast(hex) < 4.5)
        throw new PublicError('Browser check failed. The amount still blends into white.')
    }
    const amount = async (name: string) =>
      Number((await page.locator('[data-value="' + name + '"]').innerText()).replace(/\D/g, ''))
    if (target === 'quantity') {
      if ((await amount('subtotal')) !== 3996)
        throw new PublicError('Browser subtotal failed for the initial cart.')
      await page.getByRole('button', { name: 'Increase Arc Headphones' }).click()
      if ((await amount('subtotal')) !== 5295)
        throw new PublicError('Subtotal did not follow quantity changes.')
    }
    if (
      target === 'delivery' &&
      ((await amount('subtotal')) !== 3996 || (await amount('delivery')) !== 99)
    )
      throw new PublicError(
        'Check the quantity bug first, then report delivery with the initial cart.',
      )
    await page.getByRole('button', { name: 'Review order' }).click()
    await page.getByRole('dialog').waitFor()
  } finally {
    await browser.close()
  }
}
