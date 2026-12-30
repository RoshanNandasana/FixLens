import { chromium } from 'playwright'
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'

if (!process.env.CHROMIUM_PATH)
  try {
    process.loadEnvFile('backend/.env')
  } catch {}
mkdirSync('.runtime', { recursive: true })
const root = mkdtempSync(resolve('.runtime/test-'))
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: root, encoding: 'utf8' }).trim()
execFileSync('git', ['clone', '--quiet', '--no-local', '.', root])
// Reinstall the original two seeded files only inside this disposable test clone.
try {
  run('git', 'rev-parse', '--verify', 'cart-seed')
  run(
    'git',
    'restore',
    '--source=cart-seed',
    '--',
    'frontend/src/shop/pricing.js',
    'frontend/src/shop/total.css',
  )
  if (run('git', 'status', '--porcelain', '--untracked-files=no')) {
    run(
      'git',
      '-c',
      'user.name=Test',
      '-c',
      'user.email=test@localhost',
      'commit',
      '-am',
      'Seed the disposable test cart',
    )
  }
} catch (error) {
  if (!String(error).includes('rev-parse')) throw error
}
const port = 4328
const url = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, ['backend/src/server.ts'], {
  cwd: root,
  env: { ...process.env, REPAIR_AGENT: 'local', PORT: String(port) },
  stdio: 'inherit',
})
let browser
try {
  run(
    process.execPath,
    resolve('node_modules/vite/bin/vite.js'),
    'build',
    'frontend',
    '--logLevel',
    'error',
  )
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
  const page = await browser.newPage({ viewport: { width: 1320, height: 830 } })
  page.setDefaultTimeout(20000)
  await page.goto(url)
  const button = (name) => page.getByRole('button', { name, exact: true })
  const reports = async () => await (await fetch(url + '/api/reports')).json()
  async function mark(zone, note) {
    await page.evaluate(() => document.fonts.ready)
    const title = zone.endsWith('h3')
    const target = await page.locator(zone).evaluate((element, title) => {
      const range = document.createRange()
      range.selectNodeContents(element)
      const bounds = title ? range.getBoundingClientRect() : element.getBoundingClientRect()
      return bounds.toJSON()
    }, title)
    await button('Report a bug').click()
    const canvas = page.locator('canvas')
    await canvas.waitFor()
    const box = await canvas.boundingBox()
    const scale = box.width / (await canvas.evaluate((el) => el.width))
    for (let i = 0; i <= 32; i++) {
      const a = (i * Math.PI) / 16
      await page.mouse.move(
        box.x +
          scale *
            (target.x +
              (title ? target.width / 2 : target.width - 48) +
              (title ? target.width / 2 + 10 : 55) * Math.cos(a)),
        box.y + scale * (target.y + target.height / 2 + 17 * Math.sin(a)),
      )
      if (i === 0) await page.mouse.down()
    }
    await page.mouse.up()
    await page.locator('textarea').fill(note)
    const pending = page.waitForRequest((r) => r.method() === 'POST')
    await button('Send report').click()
    return (await pending).postDataJSON()
  }
  async function complete(count) {
    for (let i = 0; i < 240; i++) {
      const state = await reports()
      if (
        state.reports.length === count &&
        !state.reports.some((j) => ['working', 'waiting'].includes(j.status))
      ) {
        await page.waitForFunction(
          (rev) => document.querySelector('meta[name=revision]')?.content === rev,
          state.revision,
        )
        return state.reports
      }
      await wait(250)
    }
    throw Error('Queue did not drain')
  }
  const first = await mark('[data-zone=contrast]', 'The total is hard to read on white.')
  const duplicate = await page.request.post(url + '/api/reports', {
    headers: { origin: url, 'X-FixLens': 'cart' },
    data: first,
  })
  assert.equal(duplicate.status(), 202)
  let jobs = await complete(2)
  assert.equal(jobs[1].status, 'fixed', JSON.stringify(jobs))
  assert.equal(jobs[0].status, 'failed')
  assert.match(jobs[0].message, /already passes/)
  await mark('[data-zone=quantity]', 'Subtotal ignores quantity.')
  jobs = await complete(3)
  assert.equal(jobs[0].status, 'fixed', JSON.stringify(jobs))
  assert.match(await page.locator('[data-value=subtotal]').innerText(), /3,996/)
  await mark('.product:first-child h3', 'This looks wrong')
  jobs = await complete(4)
  assert.equal(jobs[0].status, 'failed')
  assert.equal(jobs[0].hash, null)
  assert.equal(jobs[0].attempts.length, 0)
  assert.match(jobs[0].message, /describe the expected result/i)
  await button('Close').click()
  await mark('[data-zone=delivery]', 'Delivery should cost 99 after discount.')
  jobs = await complete(5)
  assert.equal(jobs[0].status, 'fixed', JSON.stringify(jobs))
  assert.equal(jobs[0].attempts.length, 2)
  const [rejected, accepted] = jobs[0].attempts
  assert.match(rejected.result, /4000 minus 400/)
  assert.match(rejected.expression, / > 3600/)
  assert.match(accepted.expression, / >= 3600/)
  assert.match(await page.locator('[data-value=delivery]').innerText(), /99/)
  assert.equal(run('git', 'log', '-3', '--format=%s').match(/fix\(cart\)/g)?.length, 3)
  await page.reload()
  await page.locator('.history').click()
  assert.equal(await page.locator('article').count(), 5)
  await button('Undo last fix').click()
  await page.waitForFunction(
    () => document.querySelector('[data-value=delivery]')?.textContent === 'Free',
  )
  assert.match(run('git', 'log', '-1', '--format=%s'), /Revert/)
  await page.setViewportSize({ width: 390, height: 844 })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  console.log(
    'PASS • annotation, FIFO duplicate, visual, quantity, unclear, retry, reload, history, Git undo, mobile width',
  )
} finally {
  await browser?.close()
  server.kill()
  if (server.exitCode === null)
    await Promise.race([new Promise((r) => server.once('exit', r)), wait(2000)])
  rmSync(root, { force: true, recursive: true })
}
