import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { exportRun } from '../scripts/export-run.mjs'

test('export counts rejected attempts, preserves undo status and keeps raw text private by default', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fixlens-log-'))
  const file = join(dir, 'test.sqlite')
  try {
    const db = new DatabaseSync(file)
    db.exec(
      'CREATE TABLE reports (id, created, zone, status, agent, attempts, hash, note, message)',
    )
    const attempts = [
      { ms: 8, requestedModel: 'test-model', result: 'private failure' },
      { ms: 42, result: 'private outcome', expression: 'private proposal' },
    ]
    db.prepare('INSERT INTO reports VALUES (?,?,?,?,?,?,?,?,?)').run(
      1,
      1000,
      'delivery',
      'reverted',
      'codex',
      JSON.stringify(attempts),
      'example-hash',
      'private customer text',
      'private message',
    )
    db.prepare('INSERT INTO reports VALUES (?,?,?,?,?,?,?,?,?)').run(
      2,
      2000,
      'other',
      'failed',
      'local',
      '[]',
      null,
      'private unclear note',
      'private message',
    )
    db.close()
    const safe = exportRun(file)
    assert.equal(safe[0].attemptMs, 50)
    assert.equal(safe[0].status, 'reverted')
    assert.equal(safe[0].requestedModel, 'test-model')
    assert.equal(safe[1].attemptMs, 0)
    assert.equal(safe[1].commit, null)
    assert.doesNotMatch(JSON.stringify(safe), /private/)
    const details = exportRun(file, true)
    assert.equal(details[0].note, 'private customer text')
    assert.equal(details[0].attempts[1].expression, 'private proposal')
    assert.equal(details[0].attempts[0].result, 'private failure')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
