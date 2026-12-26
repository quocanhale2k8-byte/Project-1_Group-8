import { useState } from 'react'
import { rows, costs, cities } from '../../../backend/catalog.js'
import { amount, estimate, budgetStatus } from '../../../backend/logic.js'
import { MoneyInput, Source, FeeSource, range, money, tuition } from '../components/ui'
const livingTypes = {
  shared: 'Ở ghép',
  dorm: 'Ký túc xá',
  single: 'Phòng trọ riêng',
  home: 'Ở cùng gia đình',
}
const labels = {
  rent: 'Tiền ở / tháng',
  food: 'Ăn uống / tháng',
  travel: 'Đi lại / tháng',
  other: 'Chi khác / tháng',
  once: 'Đầu khóa, chỉ tính một lần',
  budget: 'Ngân sách năm nhất (tùy chọn)',
}
function preset(p, kind = 'shared') {
  const c = costs[p.city] || costs['Khác']
  return {
    kind,
    rent: c[kind] ?? 0,
    food: c.food,
    travel: c.travel,
    other: c.other,
    low: p.low,
    high: p.high,
    months: '10',
    once: 2000000,
    budget: '',
    manual: false,
  }
}
export function Cost({ p, onChoose }) {
  const id = p.id
  const [f, set] = useState(() => preset(p))
  const program = p
  const c = costs[program.city] || costs['Khác']
  const local = rows.filter((r) => r.city === program.city)
  const schools = [...new Map(local.map((r) => [r.universityId, r])).values()]
  function choose(r) {
    const same = r.city === program.city
    onChoose(r.id)
    set({
      ...f,
      ...(same ? {} : { ...preset(r, f.kind), months: f.months, budget: f.budget, once: f.once }),
      manual: false,
      low: r.low,
      high: r.high,
    })
  }
  function update(k, v) {
    set({ ...f, [k]: v, ...(k === 'low' ? { high: v } : {}) })
  }
  const errors = {}
  for (const k of [...Object.keys(labels), 'low']) {
    if (k === 'budget' && f[k] === '') continue
    if (amount(f[k]) === null) errors[k] = 'Nhập số nguyên từ 0 đến 1.000.000.000 đồng.'
  }
  const data = Object.keys(errors).length ? null : estimate(f)
  const status = data && budgetStatus(data.yearly, f.budget)
  const field = (k) => (
    <MoneyInput
      key={k}
      title={labels[k] || 'Học phí tự nhập / năm'}
      value={String(f[k])}
      onChange={(v) => update(k, v)}
      optional={k === 'budget'}
      placeholder={k === 'budget' ? 'Chưa đặt' : '0'}
      error={errors[k]}
    />
  )
  return (
    <section>
      <h1>Dự toán chi phí học đại học</h1>
      <p className="lead">
        Các khoản nhập bằng đồng cho một người. Bạn có thể thay số mẫu bằng chi tiêu thực tế.
      </p>
      <div className="duo calculator">
        <section>
          <h2>Trường và ngành</h2>
          <div className="formgrid">
            <label>
              Khu vực
              <select
                value={program.city}
                onChange={(e) => choose(rows.find((r) => r.city === e.target.value))}
              >
                {cities.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </select>
            </label>
            <label>
              Trường đại học
              <select
                value={program.universityId}
                onChange={(e) =>
                  choose(
                    local.find(
                      (r) => r.universityId === e.target.value && r.majorId === program.majorId,
                    ) || local.find((r) => r.universityId === e.target.value),
                  )
                }
              >
                {schools.map((r) => (
                  <option key={r.universityId} value={r.universityId}>
                    {r.school}
                  </option>
                ))}
              </select>
            </label>
            <label className="wide">
              Ngành học
              <select
                value={id}
                onChange={(e) => choose(local.find((r) => r.id === e.target.value))}
              >
                {local
                  .filter((r) => r.universityId === program.universityId)
                  .map((r) => (
                    <option value={r.id} key={r.id}>
                      {r.major}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <p>
            <b>{tuition(program)}</b> ({program.year}). {program.note}
          </p>
          <FeeSource p={program} />
          <label className="pick my-5">
            <input
              type="checkbox"
              checked={f.manual}
              onChange={(e) =>
                set({
                  ...f,
                  manual: e.target.checked,
                  low: program.low,
                  high: e.target.checked ? program.low : program.high,
                })
              }
            />
            Tự nhập học phí cố định mỗi năm
          </label>
          {f.manual && field('low')}
          <h2 className="mt-9">Chi phí sinh hoạt</h2>
          <div className="formgrid">
            <label>
              Hình thức lưu trú
              <select
                value={f.kind}
                onChange={(e) => set({ ...f, kind: e.target.value, rent: c[e.target.value] ?? 0 })}
              >
                {Object.entries(livingTypes).map(([v, t]) => (
                  <option key={v} value={v}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Số tháng sinh hoạt / năm
              <select value={f.months} onChange={(e) => update('months', e.target.value)}>
                {Array.from({ length: 12 }, (_, i) => (
                  <option value={i + 1} key={i}>
                    {i + 1} tháng
                  </option>
                ))}
              </select>
            </label>
            {Object.keys(labels).map(field)}
          </div>
          <p className="note">
            {c.note} Đổi khu vực sẽ nạp lại chi phí mẫu. Đổi hình thức ở chỉ thay tiền ở.
          </p>
          <Source href={c.url}>{c.source}</Source>
          <div className="actions">
            <button onClick={() => set(preset(program))}>Đặt lại số mẫu</button>
            <a href={'#detail/' + id}>Xem chi tiết ngành</a>
          </div>
        </section>
        <aside className="totals" aria-live="polite">
          <h2>Tổng chi phí năm nhất</h2>
          <p>
            {program.major} – {program.short}
          </p>
          {data ? (
            <>
              <div className="figure">{range(data.yearly)}</div>
              {status && (
                <p className="status">
                  <b>
                    {status === 'check'
                      ? 'Cần xác minh học phí. Ngân sách nằm trong khoảng dự toán.'
                      : status === 'over'
                        ? 'Thiếu ít nhất ' + money(data.yearly[0] - amount(f.budget))
                        : 'Trong ngân sách. Còn ít nhất ' +
                          money(amount(f.budget) - data.yearly[1])}
                  </b>
                </p>
              )}
              <dl>
                {[
                  ['Sinh hoạt mỗi tháng', money(data.monthly)],
                  ['Sinh hoạt ' + f.months + ' tháng', money(data.living)],
                  [
                    f.manual ? 'Học phí tự nhập' : 'Học phí một năm',
                    range([amount(f.low), amount(f.high)]),
                  ],
                  ['Đầu khóa một lần', money(amount(f.once))],
                  ['Bình quân năm nhất / 12 tháng', range(data.average)],
                  ['Dự toán 4 năm', range(data.four)],
                ].map(([a, b]) => (
                  <div key={a}>
                    <dt>{a}</dt>
                    <dd>{b}</dd>
                  </div>
                ))}
              </dl>
              <small>
                Giả định học phí và sinh hoạt phí không tăng, mỗi năm ở {f.months} tháng. Khoản đầu
                khóa chỉ tính một lần. Bốn năm là kịch bản tham khảo, thời gian học thực tế tùy
                chương trình.
              </small>
              <button className="primary w-full mt-5" onClick={() => window.print()}>
                In dự toán
              </button>
            </>
          ) : (
            <p role="alert" className="error">
              Kiểm tra các ô nhập trước khi xem kết quả.
            </p>
          )}
        </aside>
      </div>
    </section>
  )
}
