import test from 'node:test'
import assert from 'node:assert/strict'
import {
  rows,
  majors,
  schools,
  groups,
  profiles,
  questions,
  cities,
  years,
  costs,
  employment,
  handbook,
} from '../backend/catalog.js'
import { amount, fold, filterPrograms, rank, estimate, budgetStatus } from '../backend/logic.js'

const ids = (items) => items.map((item) => item.id)
const program = (id) => rows.find((row) => row.id === id)

test('Danh mục 2026–2027 có 49 lựa chọn riêng biệt, đủ 18 ngành và 11 cơ sở', () => {
  assert.equal(rows.length, 49)
  assert.equal(new Set(ids(rows)).size, rows.length)
  assert.equal(majors.length, 18)
  assert.deepEqual(new Set(rows.map((p) => p.majorId)), new Set(ids(majors)))
  assert.equal(new Set(rows.map((p) => p.universityId)).size, 11)
  assert.deepEqual([...cities].sort(), ['Hà Nội', 'TP.HCM', 'Đà Nẵng'].sort())
  assert.deepEqual(years, ['2026–2027'])
  for (const p of rows) {
    assert.ok(p.id && p.major && p.note && p.school, p.id)
    assert.ok(Number.isSafeInteger(p.low) && Number.isSafeInteger(p.high), p.id)
    assert.ok(0 < p.low && p.low <= p.high, p.id)
    assert.equal(groups.find((g) => g.id === p.group)?.name, p.groupName, p.id)
    assert.ok(p.groupName && p.profile?.jobs.length && p.profile.skills.length, p.id)
  }
})

test('Mã trường trong từng lựa chọn trỏ đến đúng thành phố, ngành và nhóm', () => {
  assert.equal(new Set(ids(schools)).size, schools.length)
  for (const row of rows) {
    const school = schools.find((item) => item.id === row.universityId)
    assert.equal(school?.city, row.city, row.id)
    assert.ok(school.major_ids.includes(row.majorId), row.id)
    assert.ok(school.group_ids.includes(row.group), row.id)
  }
})

test('Học phí, hồ sơ nghề, lương, việc làm, sinh hoạt và cẩm nang có liên kết HTTPS', () => {
  // Kiểm tra định dạng và nguồn trong dữ liệu đóng gói, không gọi ra mạng.
  for (const item of [
    ...rows,
    ...Object.values(profiles),
    ...employment,
    ...Object.values(costs),
    ...handbook,
  ]) {
    assert.ok(item.source?.trim(), item.id || item.title)
    assert.equal(new URL(item.url).protocol, 'https:')
  }
  for (const row of rows) {
    assert.match(new URL(row.url).hostname, /\.(edu|udn)\.vn$/, row.id)
  }
  assert.equal(new URL(program('hcmute-ktcn').termUrl).protocol, 'https:')
  for (const profile of Object.values(profiles)) {
    assert.ok(profile.salary && profile.salarySource)
    assert.equal(new URL(profile.salaryUrl).protocol, 'https:')
  }
})

test('Tìm được chữ Đ, dấu tiếng Việt dạng tách, tên viết tắt và từ khóa đảo thứ tự', () => {
  assert.equal(fold(' ĐÀ NẴNG! '.normalize('NFD')), 'da nang')
  assert.deepEqual(ids(filterPrograms(rows, { q: 'may tinh TON DUC THANG' })), ['tdtu-khmt'])
  assert.deepEqual(ids(filterPrograms(rows, { q: 'TDTU   khoa học máy tính' })), ['tdtu-khmt'])
  assert.deepEqual(filterPrograms(rows, { q: 'truong-khong-ton-tai' }), [])
})

test('Bộ lọc kết hợp dùng cận trên học phí, chấp nhận đúng ngưỡng và loại sai năm', () => {
  const query = { city: 'TP.HCM', group: 'cntt', major: 'khoa-hoc-may-tinh', year: '2026–2027' }
  assert.deepEqual(ids(filterPrograms(rows, query)), ['ou-khmt', 'tdtu-khmt', 'hutech-khmt'])
  assert.deepEqual(ids(filterPrograms(rows, { ...query, cap: '32.000.000' })), ['ou-khmt'])
  assert.deepEqual(filterPrograms(rows, { ...query, cap: '31999999' }), [])
  assert.deepEqual(filterPrograms(rows, { ...query, year: '2025–2026' }), [])
  assert.deepEqual(filterPrograms(rows, { ...query, group: 'ky-thuat' }), [])
  assert.throws(() => filterPrograms(rows, { cap: '-1' }))
})

test('Tra tên viết tắt và tên đầy đủ chỉ khớp ngành cần tìm', () => {
  for (const [q, id] of Object.entries({
    CNTT: 'cong-nghe-thong-tin',
    KHMT: 'khoa-hoc-may-tinh',
    ATTT: 'an-toan-thong-tin',
    TMĐT: 'thuong-mai-dien-tu',
    'Công nghệ thông tin': 'cong-nghe-thong-tin',
  })) {
    assert.deepEqual(ids(filterPrograms(rows, { q })), ids(filterPrograms(rows, { major: id })))
  }
  assert.deepEqual(ids(filterPrograms(rows, { q: 'TDTU KHMT' })), ['tdtu-khmt'])
})

test('Sắp xếp không thay đổi thứ tự danh mục gốc', () => {
  const before = ids(rows)
  const desc = filterPrograms(rows, { sort: 'desc' })
  assert.ok(desc.every((p, i) => i === 0 || desc[i - 1].high >= p.high))
  const byName = filterPrograms(rows, { sort: 'name' })
  assert.ok(
    byName.every((p, i) => i === 0 || byName[i - 1].major.localeCompare(p.major, 'vi') <= 0),
  )
  assert.deepEqual(ids(rows), before)
})

test('12 câu hỏi có trọng số cân bằng và mỗi nhóm đều có thể đứng đầu', () => {
  assert.equal(questions.length, 12)
  assert.equal(groups.length, 3)
  for (const group of groups) {
    const answers = questions.map((q) => {
      const weights = q.options.map((option) => option.weights[group.id])
      assert.deepEqual([...weights].sort(), [0, 1, 3], q.id)
      return weights.indexOf(3)
    })
    const [first, second] = rank(questions, answers, groups)
    assert.equal(first.id, group.id)
    assert.equal(first.score, 36)
    assert.ok(first.score > second.score)
    assert.deepEqual(
      first.hits,
      questions.map((q, i) => q.options[answers[i]].label),
    )
  }
})

test('Chọn cố định vị trí A, B hoặc C đều cho ba nhóm đồng hạng, mỗi nhóm 16 điểm', () => {
  for (const position of [0, 1, 2]) {
    const scores = rank(
      questions,
      questions.map(() => position),
      groups,
    )
    assert.equal(scores.length, 3)
    for (const result of scores) {
      assert.equal(result.score, 16)
      assert.equal(result.rank, 1)
      assert.equal(result.hits.length, 4)
    }
  }
})

test('Hai nhóm đồng điểm dẫn đầu vẫn cùng hạng 1 khi đảo thứ tự nhóm', () => {
  const answers = [0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]
  for (const order of [groups, [...groups].reverse()]) {
    const results = rank(questions, answers, order)
    assert.deepEqual(
      results.map((r) => [r.score, r.rank]),
      [
        [17, 1],
        [17, 1],
        [14, 3],
      ],
    )
    assert.equal(results[2].id, 'cntt')
  }
})

test('Từ chối thiếu câu, thừa câu, chỉ số đáp án sai và trọng số hỏng', () => {
  const valid = questions.map(() => 0)
  for (const answers of [null, [], valid.slice(1), [...valid, 0]]) {
    assert.throws(() => rank(questions, answers, groups))
  }
  for (const bad of [-1, 3, '0', null, 1.5]) {
    assert.throws(() => rank(questions, valid.with(2, bad), groups), /câu 3/)
  }
  const broken = structuredClone(questions)
  broken[0].options[0].weights.cntt = 4
  assert.throws(() => rank(broken, valid, groups), /Trọng số/)
})

test('Tiền đồng chấp nhận số nguyên và chuỗi phân cách hàng nghìn đúng quy cách', () => {
  assert.equal(amount(0), 0)
  assert.equal(amount(' 61.875.000 '), 61_875_000)
  assert.equal(amount('1000000000'), 1_000_000_000)
  assert.equal(amount('1.234'), 1234)
  for (const bad of [
    '',
    ' ',
    null,
    undefined,
    -1,
    '-12',
    '1,2',
    '1.5',
    '12.34.000',
    '1e6',
    1.5,
    1.234,
    [100],
    NaN,
    Infinity,
    1_000_000_001,
  ]) {
    assert.equal(amount(bad), null, JSON.stringify(bad))
  }
})

// Ví dụ trong docs/DU_LIEU.md, chi sinh hoạt 4 triệu đồng/tháng.
const plan = {
  rent: 1_500_000,
  food: 1_800_000,
  travel: 200_000,
  other: 500_000,
  months: 10,
  once: 2_000_000,
}

test('OU giữ cả hai cận, chia bình quân 12 tháng và chỉ tính phí ban đầu một lần', () => {
  assert.deepEqual(estimate({ ...program('ou-khmt'), ...plan }), {
    monthly: 4_000_000,
    living: 40_000_000,
    yearly: [68_500_000, 74_000_000],
    average: [5_708_333, 6_166_667],
    four: [268_000_000, 290_000_000],
  })
})

test('TDTU có giá cố định theo ngành và chi phí nhà ở có thể bằng 0', () => {
  const data = { ...program('tdtu-khmt'), ...plan }
  assert.deepEqual(estimate(data).yearly, [78_590_000, 78_590_000])
  assert.deepEqual(estimate({ ...data, rent: 0, months: 12 }).yearly, [68_590_000, 68_590_000])
  assert.equal(estimate({ ...data, months: 1 }).living, 4_000_000)
  assert.equal(estimate({ ...program('tdtu-marketing'), ...plan }).yearly[0], 73_260_000)
})

test('Không âm thầm đổi chi phí bị bỏ trống, số tháng sai hoặc khoảng đảo thành 0', () => {
  const data = { ...program('ou-khmt'), ...plan }
  for (const bad of [
    { rent: '' },
    { food: -1 },
    { travel: 0.25 },
    { other: null },
    { once: undefined },
    { months: 0 },
    { months: 13 },
    { months: 1.5 },
    { low: 32_000_001 },
    { high: 'abc' },
  ]) {
    assert.throws(() => estimate({ ...data, ...bad }), JSON.stringify(bad))
  }
})

test('Ngân sách so với hai cận, trường hợp giá đơn và trường hợp chưa nhập', () => {
  const range = [68_500_000, 74_000_000]
  assert.equal(budgetStatus(range, ''), '')
  assert.equal(budgetStatus(range, 0), 'over')
  assert.equal(budgetStatus(range, 68_499_999), 'over')
  assert.equal(budgetStatus(range, 68_500_000), 'check')
  assert.equal(budgetStatus(range, 73_999_999), 'check')
  assert.equal(budgetStatus(range, '74.000.000'), 'within')
  assert.equal(budgetStatus([78_590_000, 78_590_000], 78_590_000), 'within')
  assert.throws(() => budgetStatus(range, -1))
})
