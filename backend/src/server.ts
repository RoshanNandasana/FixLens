import express, { type ErrorRequestHandler } from 'express'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { config, explain, PublicError } from './config.ts'
import { activeDir, revision, startQueue } from './services/queue.ts'
import { api } from './routes/api.ts'
const app = express()
app.disable('x-powered-by')
app.use((req, res, next) => {
  const host = req.headers.host
  if (!['127.0.0.1:' + config.PORT, 'localhost:' + config.PORT].includes(host || ''))
    return res.sendStatus(403)
  if (
    req.method === 'POST' &&
    (req.headers.origin !== 'http://' + host || req.get('X-FixLens') !== 'cart')
  )
    return res.status(403).json({ error: 'Only the local cart may submit reports.' })
  res.set({
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Resource-Policy': 'same-origin',
  })
  next()
})
app.use('/api', express.json({ limit: '7mb' }), api)
app.get(['/', '/index.html'], (_req, res) => {
  const html = readFileSync(join(activeDir, 'index.html'), 'utf8')
  res
    .type('html')
    .send(html.replace('<head>', '<head><meta name="revision" content="' + revision + '">'))
})
app.use((req, res, next) => express.static(activeDir, { index: false })(req, res, next))
const errors: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err.type === 'entity.too.large')
    return res.status(413).json({ error: 'Screenshot too large.' })
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' })
  res.status(err instanceof PublicError ? 400 : 500).json({ error: explain(err) })
}
app.use(errors)
app.listen(config.PORT, '127.0.0.1', () => {
  console.log('FixLens • http://127.0.0.1:' + config.PORT + ' • ' + config.REPAIR_AGENT)
  startQueue()
})
