import { DatabaseSync } from 'node:sqlite'
import { join } from 'node:path'
import { runtime, config } from '../config.ts'

export type Attempt = {
  ms: number
  result: string
  expression?: string
  requestedModel?: string | null
}
export type Report = {
  id: number
  note: string
  zone: string
  status: 'waiting' | 'working' | 'failed' | 'fixed' | 'reverted'
  message: string
  agent: string
  created: number
  hash: string | null
  attempts: Attempt[]
}
export const db = new DatabaseSync(join(runtime, 'reports.sqlite'))
db.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS reports(
 id INTEGER PRIMARY KEY AUTOINCREMENT,created INTEGER NOT NULL,note TEXT NOT NULL,
 zone TEXT NOT NULL,image BLOB NOT NULL,status TEXT NOT NULL,message TEXT NOT NULL,
 agent TEXT NOT NULL,hash TEXT,attempts TEXT NOT NULL DEFAULT '[]');
 CREATE INDEX IF NOT EXISTS queue ON reports(status,id);`)
const columns = 'id,created,note,zone,status,message,agent,hash,attempts'
function map(row: Record<string, unknown>): Report {
  return { ...row, attempts: JSON.parse(String(row.attempts)) } as Report
}
export function insert(note: string, zone: string, image: Buffer) {
  const result = db
    .prepare(
      "INSERT INTO reports(created,note,zone,image,status,message,agent) VALUES(?,?,?,?,'waiting','Waiting in line',?)",
    )
    .run(Date.now(), note, zone, image, config.REPAIR_AGENT)
  return Number(result.lastInsertRowid)
}
export function image(id: number) {
  return db.prepare('SELECT image FROM reports WHERE id=?').get(id)?.image as Uint8Array | undefined
}
export function list() {
  return db
    .prepare('SELECT ' + columns + ' FROM reports ORDER BY id DESC')
    .all()
    .map(map)
}
export function claim() {
  const row = db
    .prepare(
      `UPDATE reports SET status='working',message='Checking the report', agent=?
 WHERE id=(SELECT id FROM reports WHERE status='waiting' ORDER BY id LIMIT 1)
 RETURNING ${columns}`,
    )
    .get(config.REPAIR_AGENT)
  return row ? map(row) : null
}
export function save(job: Report) {
  db.prepare('UPDATE reports SET status=?,message=?,attempts=?,hash=? WHERE id=?').run(
    job.status,
    job.message,
    JSON.stringify(job.attempts),
    job.hash,
    job.id,
  )
}
export function recover(lastMessage: string, hash: string) {
  for (const job of list().filter((job) => job.status === 'working')) {
    if (lastMessage.endsWith('[report ' + job.id + ']') && lastMessage.startsWith('fix(cart):')) {
      job.status = 'fixed'
      job.hash = hash
      job.message = 'Recovered a verified commit after restart.'
    } else {
      job.status = 'failed'
      job.message = 'Interrupted by restart. Please report again.'
    }
    save(job)
  }
}
