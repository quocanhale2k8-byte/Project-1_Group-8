import { useState } from 'react'
import { groups, rows, years, majors } from '../../../backend/catalog.js'
import { filterPrograms, amount } from '../../../backend/logic.js'
import { City, MoneyInput, SelectProgram, tuition } from '../components/ui'
export const blank = { q: '', group: '', city: '', year: '', cap: '', sort: 'asc', major: '' }
const shortcuts = [
  ['Công nghệ thông tin', { group: 'cntt' }],
  ['Kỹ thuật', { group: 'ky-thuat' }],
  ['Truyền thông và kinh tế', { group: 'truyen-thong-kinh-te' }],
  ['Tất cả ngành học', {}],
]
export function Home({ find }) {
  const [q, setQ] = useState(''),
    [city, setCity] = useState('')
  return (
    <>
      <div className="duo home-top">
        <section>
          <h1>Tìm ngành học và trường đại học</h1>
          <p className="lead">Xem nội dung học, học phí và những lựa chọn bạn đang cân nhắc.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              find({ q, city })
            }}
          >
            <div className="home-input">
              <label>
                Tên ngành hoặc trường
                <input
                  type="search"
                  placeholder="Ví dụ: KHMT, Marketing, TDTU"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </label>
              <City value={city} onChange={setCity} />
            </div>
            <div className="actions">
              <button className="primary">Tìm kiếm</button>
              <button className="link desktop" type="button" onClick={() => find({})}>
                Xem tất cả ngành học
              </button>
            </div>
          </form>
        </section>
        <section className="quiz-promo">
          <h2>Chưa biết chọn ngành?</h2>
          <p>Thử trả lời vài câu về sở thích và cách bạn học.</p>
          <small>12 câu · Khoảng 5 phút</small>
          <a className="button w-full" href="#quiz">
            Làm trắc nghiệm
          </a>
        </section>
      </div>
      <div className="duo home-bottom">
        <section>
          <h2>Tìm theo nhóm ngành</h2>
          <div className="shortcuts">
            {shortcuts.map(([title, filter]) => (
              <button className="link" key={title} onClick={() => find(filter)}>
                <span>{title}</span>
                <span aria-hidden>→</span>
              </button>
            ))}
          </div>
        </section>
        <section className="cost-promo">
          <h2>Ngoài học phí còn gì?</h2>
          <p>Tiền ở, ăn uống, đi lại và các khoản đầu năm cũng cần tính vào ngân sách.</p>
          <a href="#cost">Tính thử chi phí →</a>
        </section>
      </div>
    </>
  )
}
export function Search({ filters, setFilters, selected, toggle, picks }) {
  const [draft, setDraft] = useState(filters)
  const [limit, setLimit] = useState(6),
    [open, setOpen] = useState(false),
    [error, setError] = useState('')
  const data = filterPrograms(rows, filters)
  function change(key, value) {
    setDraft({ ...draft, [key]: value })
    setError('')
  }
  function apply(e) {
    e.preventDefault()
    if (draft.cap !== '' && amount(draft.cap) === null) {
      setError('Vui lòng nhập từ 0 đến 1.000.000.000 đồng, không nhập chữ hay số âm.')
      setOpen(true)
      return
    }
    setLimit(6)
    setFilters(draft)
    setOpen(false)
  }
  function reset() {
    setError('')
    setDraft(blank)
    setFilters(blank)
    setLimit(6)
    setOpen(false)
  }
  const n = ['city', 'year', 'cap', 'group', 'major'].filter((key) => filters[key]).length
  return (
    <section>
      <h1>Ngành học và trường đại học</h1>
      <form className="searchbar" onSubmit={apply}>
        <label>
          Từ khóa
          <input
            type="search"
            value={draft.q}
            onChange={(e) => change('q', e.target.value)}
            placeholder="Tên ngành, trường hoặc tên viết tắt"
          />
        </label>
        <button className="primary">Tìm kiếm</button>
      </form>
      <div className="search-grid">
        <button className="toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
          Bộ lọc ({n})
        </button>
        <form onSubmit={apply} className={'filters ' + (open ? 'shown' : '')}>
          <div className="between">
            <h2>Bộ lọc</h2>
            <button type="button" className="link toggle" onClick={() => setOpen(false)}>
              Đóng
            </button>
          </div>
          <label>
            Nhóm ngành
            <select
              value={draft.group}
              onChange={(e) => setDraft({ ...draft, group: e.target.value, major: '' })}
            >
              <option value="">Tất cả</option>
              {groups.map((g) => (
                <option value={g.id} key={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Ngành học
            <select value={draft.major} onChange={(e) => change('major', e.target.value)}>
              <option value="">Tất cả</option>
              {majors
                .filter((m) => !draft.group || m.group === draft.group)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </select>
          </label>
          <City value={draft.city} onChange={(v) => change('city', v)} />
          <MoneyInput
            title="Học phí tối đa / năm (đ)"
            optional
            placeholder="Không giới hạn"
            value={draft.cap}
            onChange={(v) => change('cap', v)}
            error={error}
          />
          <small>Nếu có khoảng học phí, bộ lọc dùng mức cao nhất.</small>
          <label>
            Năm học
            <select value={draft.year} onChange={(e) => change('year', e.target.value)}>
              <option value="">Tất cả</option>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
          <button className="primary w-full">Áp dụng</button>
          <button type="button" className="link" onClick={reset}>
            Xóa bộ lọc
          </button>
        </form>
        <section className="results">
          <div className="between result-head">
            <h2 aria-live="polite">{data.length} kết quả</h2>
            <select
              aria-label="Sắp xếp"
              value={filters.sort}
              onChange={(e) => {
                change('sort', e.target.value)
                setFilters({ ...filters, sort: e.target.value })
              }}
            >
              <option value="asc">Học phí từ thấp đến cao</option>
              <option value="desc">Học phí từ cao đến thấp</option>
              <option value="name">Tên ngành A–Z</option>
            </select>
          </div>
          <div className="criteria">
            {[
              filters.city,
              groups.find((g) => g.id === filters.group)?.name,
              majors.find((m) => m.id === filters.major)?.name,
              filters.year,
              filters.cap && 'Tối đa ' + amount(filters.cap).toLocaleString('vi-VN') + ' đ',
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
          {!data.length && (
            <div className="empty">
              <h2>Chưa có kết quả phù hợp</h2>
              <p>
                Thử tên ngắn hơn hoặc bỏ giới hạn học phí. Danh sách chỉ gồm những chương trình đã
                có nguồn học phí.
              </p>
              <button onClick={reset}>Xóa bộ lọc</button>
            </div>
          )}
          {data.slice(0, limit).map((p) => (
            <article key={p.id} className="result">
              <div className="text-[15px]">
                {p.school}
                {!p.school.includes(p.city) && ' · ' + p.city}
              </div>
              <div className="between title-line">
                <h2>
                  <a href={'#detail/' + p.id}>{p.major}</a>
                </h2>
                <b>{tuition(p)}</b>
              </div>
              <small>
                {p.year} · {p.low === p.high ? 'Học phí tham khảo' : 'Khung học phí chung'}
              </small>
              <div className="between mt-5">
                <a href={'#detail/' + p.id} aria-label={'Xem chi tiết ' + p.major + ' ' + p.short}>
                  Xem chi tiết
                </a>
                <SelectProgram {...{ p, selected, toggle }} small />
              </div>
            </article>
          ))}
          {limit < data.length && (
            <button className="mt-6 w-full" onClick={() => setLimit(limit + 6)}>
              Xem thêm ({data.length - limit})
            </button>
          )}
        </section>
      </div>
      {picks.length > 0 && (
        <div className="tray between">
          <span>Đã chọn {picks.map((p) => p.short + ' – ' + p.major).join(', ')}</span>
          <a className="button primary" href="#compare">
            So sánh ({picks.length})
          </a>
        </div>
      )}
    </section>
  )
}
