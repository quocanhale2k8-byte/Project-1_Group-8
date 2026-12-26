// Hàm thuần dùng chung cho API Node và bản HTML chạy ngoại tuyến.
export function fold(text) {
  return String(text)
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
export function amount(value) {
  if (typeof value === 'number')
    return Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000_000 ? value : null
  if (typeof value !== 'string') return null
  const s = value.trim()
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(s)) return null
  const n = Number(s.replace(/\./g, ''))
  return Number.isSafeInteger(n) && n <= 1_000_000_000 ? n : null
}
const shortcuts = new Map(
  Object.entries({
    cntt: 'cong-nghe-thong-tin',
    khmt: 'khoa-hoc-may-tinh',
    kthpm: 'ky-thuat-phan-mem',
    ktpm: 'ky-thuat-phan-mem',
    attt: 'an-toan-thong-tin',
    httt: 'he-thong-thong-tin',
    tmdt: 'thuong-mai-dien-tu',
    qtkd: 'quan-tri-kinh-doanh',
    ttdpt: 'truyen-thong-da-phuong-tien',
    ktmt: 'ky-thuat-may-tinh',
  }),
)
export function filterPrograms(rows, filters = {}) {
  const { q = '', city = '', group = '', year = '', cap = '', sort = 'asc', major = '' } = filters
  const max = cap === '' ? Infinity : amount(cap)
  if (max === null) throw Error('Nhập học phí từ 0 đến 1.000.000.000 đồng.')
  const query = fold(q)
  const words = query.split(' ')
  const alias = words.map((word) => shortcuts.get(word)).find(Boolean)
  // Ưu tiên tên ngành nguyên cụm, tránh lấy từng từ rời trong tên trường.
  const exact =
    alias || rows.find((p) => fold(p.major) === query || fold(p.majorId) === query)?.majorId
  const terms = words.filter((word) => !shortcuts.has(word))
  const results = rows.filter((p) => {
    if (exact && p.majorId !== exact) return false
    const key = fold([p.school, p.short, p.major, p.city, p.majorId, p.universityId].join(' '))
    return (
      terms.every((term) => key.includes(term)) &&
      (!major || p.majorId === major) &&
      (!city || p.city === city) &&
      (!group || p.group === group) &&
      (!year || p.year === year) &&
      p.high <= max
    )
  })
  return results.sort((a, b) =>
    sort === 'name'
      ? a.major.localeCompare(b.major, 'vi')
      : sort === 'desc'
        ? b.high - a.high
        : a.high - b.high,
  )
}
export function rank(questions, answers, groups) {
  if (!Array.isArray(answers) || answers.length !== questions.length)
    throw Error('Hãy trả lời đủ các câu hỏi.')
  const totals = groups.map((g) => ({ id: g.id, name: g.name, score: 0, hits: [] }))
  for (const [i, q] of questions.entries()) {
    const option = Number.isInteger(answers[i]) && q.options[answers[i]]
    if (!option) throw Error('Hãy kiểm tra câu ' + (i + 1) + '.')
    for (const row of totals) {
      const weight = option.weights[row.id]
      if (!Number.isInteger(weight) || weight < 0 || weight > 3)
        throw Error('Trọng số không hợp lệ.')
      row.score += weight
      if (weight === 3) row.hits.push(option.label)
    }
  }
  totals.sort((a, b) => b.score - a.score)
  return totals.map((row) => ({
    ...row,
    rank: totals.findIndex((other) => other.score === row.score) + 1,
  }))
}
export function estimate(fields) {
  const values = Object.fromEntries(
    ['rent', 'food', 'travel', 'other', 'low', 'high', 'once', 'months'].map((key) => [
      key,
      amount(fields[key]),
    ]),
  )
  if (Object.values(values).includes(null))
    throw Error('Vui lòng nhập số nguyên từ 0 đến 1.000.000.000 đồng.')
  const { rent, food, travel, other, low, high, once, months } = values
  if (months < 1 || months > 12) throw Error('Số tháng phải từ 1 đến 12.')
  if (low > high) throw Error('Cận dưới học phí không thể cao hơn cận trên.')
  const monthly = rent + food + travel + other
  const living = monthly * months
  const yearly = [low + living + once, high + living + once]
  return {
    monthly,
    living,
    yearly,
    average: yearly.map((v) => Math.round(v / 12)),
    four: [4 * (low + living) + once, 4 * (high + living) + once],
  }
}
export function budgetStatus([low, high], budget) {
  if (budget === '' || budget == null) return ''
  const value = amount(budget)
  if (value === null) throw Error('Ngân sách không hợp lệ.')
  if (value < low) return 'over'
  if (value < high) return 'check'
  return 'within'
}
