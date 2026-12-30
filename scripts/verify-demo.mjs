import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { changeSource } from '../backend/src/validation/patch.ts'
import { regression } from '../backend/src/services/verify.ts'
import { rules } from '../backend/src/agent/contract.ts'
import { classify } from '../backend/src/agent/diagnose.ts'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
const evidence = (name) => JSON.parse(readFileSync('docs/evidence/' + name + '.json', 'utf8'))
const video = 'demo/FixLens-Walkthrough.mp4'
git('ls-files', '--error-unmatch', video)
assert.equal(readFileSync(video).toString('ascii', 4, 8), 'ftyp', 'Missing MP4 recording')
const reports = evidence('recording')
const { start, undo } = evidence('revisions')

assert.deepEqual(
  reports.map((r) => r.region),
  ['contrast', 'quantity', 'other', 'delivery'],
)
assert.deepEqual(
  reports.map((r) => r.status),
  ['fixed', 'fixed', 'failed', 'reverted'],
)
assert.deepEqual(
  reports.map((r) => r.attempts.length),
  [1, 1, 0, 2],
)
assert.match(start, /^[0-9a-f]{40}$/)
assert.match(undo, /^[0-9a-f]{40}$/)
git('merge-base', '--is-ancestor', undo, 'HEAD')
let parent = start
for (const report of reports) {
  const { id, region, commit, note, attempts } = report
  assert.equal(report.mode, 'local')
  assert.equal(
    report.attemptMs,
    attempts.reduce((sum, a) => sum + a.ms, 0),
  )
  const target = classify(region, note)
  if (region === 'other') {
    assert.equal(target, null)
    assert.equal(commit, null)
    assert.match(report.lastMessage, /describe the expected result/i)
    console.log('Report ' + id + ' · clarification with no proposal or commit')
    continue
  }
  assert.equal(target, region)
  assert.match(commit, /^[0-9a-f]{40}$/)
  assert.equal(git('rev-parse', commit + '^'), parent)
  const path = 'frontend/src/shop/' + rules[region].file
  assert.equal(git('diff', '--name-only', parent, commit), path)
  const source = git('show', parent + ':' + path)
  const repaired = git('show', commit + ':' + path)
  assert.ok(await regression(region, source), 'Expected a failing baseline')
  for (const [i, attempt] of attempts.entries()) {
    const proposal = changeSource(region, source, attempt.expression)
    const error = await regression(region, proposal)
    if (i + 1 === attempts.length) {
      assert.equal(error, '')
      assert.equal(proposal, repaired)
    } else {
      assert.ok(error)
      assert.equal(error, attempt.result)
      assert.notEqual(proposal, repaired)
    }
  }
  console.log(
    'Report ' +
      id +
      ' · ' +
      commit.slice(0, 7) +
      ' · ' +
      attempts.length +
      ' attempt(s) · ' +
      report.attemptMs +
      ' ms',
  )
  parent = commit
}
assert.equal(git('rev-parse', undo + '^'), parent)
assert.equal(git('rev-parse', undo + '^{tree}'), git('rev-parse', parent + '^^{tree}'))
console.log(
  'Undo ' + undo.slice(0, 7) + ' · restored the complete tree preceding the delivery repair',
)
