import { EventEmitter } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { config, explain, PublicError, runtime } from '../config.ts'
import { codex } from '../agent/codex.ts'
import { localSearch } from '../agent/local.ts'
import { rules } from '../agent/contract.ts'
import { changeSource } from '../validation/patch.ts'
import { classify } from '../agent/diagnose.ts'
import { list, claim, save, image, recover, type Report } from '../database/reports.ts'
import { head, git, clean, readSource, commitFix } from './git.ts'
import { bundle, regression, checkBrowser } from './verify.ts'

export const events = new EventEmitter()
events.setMaxListeners(80)
export let activeDir = resolve('frontend/dist')
export let revision = head()
let working = false
export function snapshot() {
  const reports = list()
  const last = reports.find((job) => job.status === 'fixed')
  return {
    reports,
    agent: config.REPAIR_AGENT,
    revision,
    undoId: !working && last && !reports.some((job) => job.status === 'waiting') ? last.id : null,
  }
}
function progress(job: Report, message: string, status: Report['status'] = 'working') {
  Object.assign(job, { message, status })
  save(job)
  events.emit('change')
}
function publish(dir: string, hash: string) {
  const old = activeDir
  activeDir = dir
  revision = hash
  if (old.startsWith(runtime))
    setTimeout(() => rmSync(old, { recursive: true, force: true }), 30000).unref()
}
async function repair(job: Report) {
  const target = classify(job.zone, job.note)
  if (!target)
    throw new PublicError(
      'Please circle the subtotal, delivery fee or faint total and describe the expected result. No code changed.',
    )
  clean(revision)
  const path = 'frontend/src/shop/' + rules[target].file
  const source = readSource(path)
  const current = source.match(rules[target].pattern)?.[2]
  if (!current) throw new PublicError('The marked rule could not be located in the source.')
  if (!(await regression(target, source)))
    throw new PublicError(
      'The marked rule already passes the checks. Please share a specific failing example.',
    )
  let feedback = ''
  for (let i = 0; i < config.MAX_ATTEMPTS; i++) {
    const start = Date.now()
    const attempt = {
      ms: 0,
      result: '',
      expression: '',
      requestedModel: config.REPAIR_AGENT === 'codex' ? config.CODEX_MODEL || null : null,
    }
    job.attempts.push(attempt)
    const dir = mkdtempSync(join(runtime, 'build-'))
    try {
      progress(
        job,
        i
          ? 'Retrying with the failed check…'
          : 'Analysing the marked issue with ' + job.agent + '…',
      )
      const task = { target, current, feedback }
      const result =
        config.REPAIR_AGENT === 'codex'
          ? await codex(task, source, image(job.id)!)
          : localSearch(task)
      if (result.action === 'clarify') throw new PublicError(result.explanation)
      const patch = changeSource(target, source, result.expression)
      attempt.expression = result.expression
      progress(job, 'Checking the proposed change…')
      feedback = await regression(target, patch)
      if (feedback) {
        attempt.result = feedback
        if (i + 1 < config.MAX_ATTEMPTS) continue
        throw new PublicError('Verification failed. ' + feedback)
      }
      progress(job, 'Building and checking in Chromium…')
      await bundle(dir, path, patch)
      await checkBrowser(dir, target)
      job.hash = commitFix(path, source, patch, revision, job.id, target)
      publish(dir, job.hash)
      attempt.result = 'Regression and browser checks passed.'
      attempt.ms = Date.now() - start
      progress(job, result.explanation, 'fixed')
      return
    } catch (err) {
      attempt.result = explain(err)
      throw err
    } finally {
      attempt.ms = Date.now() - start
      if (dir !== activeDir) rmSync(dir, { recursive: true, force: true })
    }
  }
}
export async function drain() {
  if (working) return
  working = true
  try {
    for (let job = claim(); job; job = claim()) {
      try {
        await repair(job)
      } catch (err) {
        if (!(err instanceof PublicError)) console.error('Repair error:', (err as Error).name)
        progress(job, explain(err), 'failed')
      }
    }
  } finally {
    working = false
    events.emit('change')
  }
}
export function startQueue() {
  recover(git('log', '-1', '--format=%s'), revision)
  void drain()
}
export async function undo(id: number) {
  if (snapshot().undoId !== id)
    throw new PublicError('Only the last active fix can be undone while the queue is idle.')
  working = true
  const dir = mkdtempSync(join(runtime, 'build-'))
  try {
    clean(revision)
    const job = list().find((row) => row.id === id)!
    const hash = job.hash!
    const file = git('diff-tree', '--no-commit-id', '--name-only', '-r', hash)
    if (!['frontend/src/shop/pricing.js', 'frontend/src/shop/total.css'].includes(file))
      throw new PublicError('Unexpected file in repair commit.')
    const original = git('show', hash + '^:' + file) + '\n'
    if (readSource(file).trim() !== git('show', hash + ':' + file))
      throw new PublicError('Source has changed since this repair.')
    await bundle(dir, file, original)
    clean(revision)
    git('revert', '--no-edit', hash)
    publish(dir, head())
    progress(job, 'Reverted with a new Git commit.', 'reverted')
  } finally {
    if (dir !== activeDir) rmSync(dir, { recursive: true, force: true })
    working = false
    void drain()
  }
}
