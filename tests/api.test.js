import { after, before, test } from 'node:test'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { app } from '../backend/server.js'
import { costs, handbook, questions } from '../backend/catalog.js'

// Cổng 0 để hệ điều hành chọn cổng rảnh, không đụng máy chủ demo đang chạy.
let server, baseURL
before(async () => {
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  baseURL = 'http://127.0.0.1:' + server.address().port
})

after(async () => {
  if (server?.listening)
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()))
    })
})

async function request(path, { body, status = 200 } = {}) {
  const options =
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: typeof body === 'string' ? body : JSON.stringify(body),
        }
  const res = await fetch(baseURL + path, { ...options, signal: AbortSignal.timeout(5000) })
  assert.equal(res.status, status, path)
  assert.match(res.headers.get('content-type'), /^application\/json\b/)
  const data = await res.json()
  if (status === 400) assert.ok(data.error?.trim(), path)
  return data
}

test('GET /api/programs cung cấp hồ sơ ngành và lọc theo địa phương, học phí, từ khóa', async () => {
  const all = await request('/api/programs')
  assert.equal(all.length, 49)
  const params = new URLSearchParams({
    q: 'thuong mai dien tu',
    city: 'Đà Nẵng',
    cap: '29.500.000',
  })
  const matches = await request('/api/programs?' + params)
  assert.deepEqual(
    matches.map((p) => p.id),
    ['due-tmdt'],
  )
  assert.equal(matches[0].high, 29_500_000)
  assert.ok(matches[0].profile.jobs.length > 0)
  params.set('cap', '29499999')
  assert.deepEqual(await request('/api/programs?' + params), [])
  await request('/api/programs?cap=-1', { status: 400 })
})

test('GET /api/quiz chỉ gửi câu hỏi và nhãn lựa chọn, không gửi trọng số', async () => {
  const quiz = await request('/api/quiz')
  assert.equal(quiz.length, 12)
  for (const [i, q] of quiz.entries()) {
    assert.equal(q.text, questions[i].text)
    assert.deepEqual(
      q.options,
      questions[i].options.map((option) => option.label),
    )
    assert.ok(!Object.hasOwn(q, 'weights'))
  }
})

test('POST /api/quiz trả xếp hạng và lý do, tôn trọng trường hợp đồng điểm', async () => {
  const answers = questions.map((q) => q.options.findIndex((o) => o.weights['ky-thuat'] === 3))
  const sorted = await request('/api/quiz', { body: { answers } })
  assert.equal(sorted[0].id, 'ky-thuat')
  assert.equal(sorted[0].score, 36)
  assert.equal(sorted[0].hits.length, 12)
  const tied = await request('/api/quiz', { body: { answers: answers.map(() => 1) } })
  assert.deepEqual(
    tied.map((r) => r.rank),
    [1, 1, 1],
  )
})

test('POST /api/estimate tính tổng cả năm đầu, bình quân tháng và dự toán 4 năm', async () => {
  const body = {
    low: '26.500.000',
    high: 32_000_000,
    rent: 1_500_000,
    food: 1_800_000,
    travel: 200_000,
    other: 500_000,
    once: 2_000_000,
    months: 10,
  }
  const values = await request('/api/estimate', { body })
  assert.deepEqual(values.yearly, [68_500_000, 74_000_000])
  assert.deepEqual(values.average, [5_708_333, 6_166_667])
  assert.deepEqual(values.four, [268_000_000, 290_000_000])
  for (const change of [
    { food: -1 },
    { rent: '' },
    { travel: 1.234 },
    { other: [100] },
    { months: 13 },
    { low: 35_000_000 },
  ]) {
    await request('/api/estimate', { body: { ...body, ...change }, status: 400 })
  }
})

test('JSON lỗi hoặc thiếu đáp án được báo 400 và các yêu cầu tiếp theo vẫn hoạt động', async () => {
  const invalid = await request('/api/quiz', { body: '{"answers":', status: 400 })
  assert.match(invalid.error, /JSON/)
  for (const body of [{}, { answers: [] }, { answers: questions.map(() => 3) }]) {
    await request('/api/quiz', { body, status: 400 })
  }
  assert.deepEqual(await request('/api/handbook'), handbook)
  assert.deepEqual(await request('/api/costs'), costs)
})
