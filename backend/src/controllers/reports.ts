import type { Request, Response } from 'express'
import { form, undoForm, imageBytes } from '../validation/report.ts'
import { image, insert } from '../database/reports.ts'
import { drain, undo, events, snapshot } from '../services/queue.ts'
import { PublicError } from '../config.ts'

export function createReport(req: Request, res: Response) {
  const parsed = form.safeParse(req.body)
  if (!parsed.success)
    throw new PublicError('Provide a marked screenshot and a note of 1–400 characters.')
  const { note, screenshot, zone } = parsed.data
  const id = insert(note, zone, imageBytes(screenshot))
  res.status(202).json({ id })
  events.emit('change')
  setImmediate(drain)
}
export async function revertReport(req: Request, res: Response) {
  const parsed = undoForm.safeParse(req.body)
  if (!parsed.success) throw new PublicError('Invalid report ID.')
  await undo(parsed.data.id)
  res.json({ ok: true })
}
export function showImage(req: Request, res: Response) {
  const id = Number(req.params.id)
  const bytes = Number.isSafeInteger(id) ? image(id) : undefined
  if (!bytes) return res.sendStatus(404)
  res.type('png').send(Buffer.from(bytes))
}
export function stream(_req: Request, res: Response) {
  res.set({
    'Content-Type': 'text/event-stream',
    Connection: 'keep-alive',
    'Cache-Control': 'no-store',
  })
  const send = () => res.write('data: ' + JSON.stringify(snapshot()) + '\n\n')
  send()
  events.on('change', send)
  const timer = setInterval(() => res.write(': keepalive\n\n'), 15000)
  res.once('close', () => {
    clearInterval(timer)
    events.off('change', send)
  })
}
