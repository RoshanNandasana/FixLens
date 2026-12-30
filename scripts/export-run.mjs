import { DatabaseSync } from 'node:sqlite'
import { existsSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// A report note can contain personal data. Include free text only on explicit request.
export function exportRun(database, includeText = false) {
  const db = new DatabaseSync(database, { readOnly: true })
  try {
    const rows = db
      .prepare(
        `
      SELECT id, created, zone, status, agent, attempts, hash, note, message
      FROM reports ORDER BY id
    `,
      )
      .all()
    return rows.map((row) => {
      const recorded = JSON.parse(row.attempts)
      const attempts = recorded.map((attempt) => ({
        ms: attempt.ms,
        ...(includeText ? { result: attempt.result, expression: attempt.expression } : {}),
      }))
      const model = recorded[0]?.requestedModel
      return {
        id: row.id,
        submittedUTC: new Date(row.created).toISOString(),
        region: row.zone,
        mode: row.agent,
        requestedModel: model ?? null,
        status: row.status,
        commit: row.hash,
        attempts,
        attemptMs: attempts.reduce((sum, attempt) => sum + attempt.ms, 0),
        ...(includeText ? { note: row.note, lastMessage: row.message } : {}),
      }
    })
  } finally {
    db.close()
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const source = '.runtime/reports.sqlite'
  if (!existsSync(source)) {
    console.error('Run the cart and send a report first.')
    process.exitCode = 1
  } else {
    const includeText = process.argv.includes('--include-text')
    const output = includeText ? '.runtime/agent-run-private.json' : '.runtime/agent-run.json'
    writeFileSync(output, JSON.stringify(exportRun(source, includeText), null, 2) + '\n', {
      mode: 0o600,
    })
    console.log('Saved ' + output)
    if (includeText) console.log('Review and redact the text before sharing this export.')
  }
}
