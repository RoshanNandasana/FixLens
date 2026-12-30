import { Router } from 'express'
import { createReport, revertReport, stream, showImage } from '../controllers/reports.ts'
import { snapshot } from '../services/queue.ts'
import { config } from '../config.ts'
export const api = Router()
api.get('/health', (_req, res) => res.json({ ok: true, agent: config.REPAIR_AGENT }))
api.get('/events', stream)
api.get('/reports', (_req, res) => res.json(snapshot()))
api.get('/reports/:id/image', showImage)
api.post('/reports', createReport)
api.post('/undo', revertReport)
