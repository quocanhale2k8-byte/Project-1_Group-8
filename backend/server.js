import express from 'express'
import { fileURLToPath } from 'node:url'
import { filterPrograms, rank, estimate } from './logic.js'
import { rows, groups, questions, handbook, costs } from './catalog.js'
export const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '12kb' }))
app.get('/api/programs', (req, res) => res.json(filterPrograms(rows, req.query)))
app.get('/api/quiz', (req, res) =>
  res.json(questions.map((q) => ({ ...q, options: q.options.map((o) => o.label) }))),
)
app.get('/api/handbook', (req, res) => res.json(handbook))
app.get('/api/costs', (req, res) => res.json(costs))
app.post('/api/quiz', (req, res) => res.json(rank(questions, req.body?.answers, groups)))
app.post('/api/estimate', (req, res) => res.json(estimate(req.body ?? {})))
app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))))
app.use((err, _req, res, _next) =>
  res.status(400).json({ error: err instanceof SyntaxError ? 'JSON không hợp lệ.' : err.message }),
)
if (process.argv[1] === fileURLToPath(import.meta.url))
  app.listen(Number(process.env.PORT || 3000), '127.0.0.1', () =>
    console.log('Compass http://127.0.0.1:' + (process.env.PORT || 3000)),
  )
