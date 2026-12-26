import { Source, FeeSource, Salary, tuition, SelectProgram, range } from '../components/ui'
import { costs } from '../../../backend/catalog.js'
import { estimate } from '../../../backend/logic.js'
export function Detail({ p, selected, toggle }) {
  const d = p.profile
  return (
    <article>
      <a href="#search">← Danh sách ngành</a>
      <h1 className="mt-7">{p.major}</h1>
      <p className="lead">
        {p.school} · {p.city}
      </p>
      <small>
        Thông tin ngành mang tính định hướng. Xem chương trình cụ thể trên trang của trường.
      </small>
      <div className="actions">
        <SelectProgram {...{ p, selected, toggle }} />
        {selected.length >= 2 && <a href="#compare">So sánh ({selected.length})</a>}
        <a className="button desktop" href={'#cost/' + p.id}>
          Tính chi phí
        </a>
      </div>
      <div className="duo divided detail">
        <section className="stack">
          <div>
            <h2>Ngành này học gì?</h2>
            <p>{d.summary}</p>
            <p>Môn học tiêu biểu gồm {d.subjects.join(', ')}.</p>
            <Source href={d.url}>Tham khảo chương trình của {d.source}</Source>
          </div>
          <div>
            <h2>Cần chuẩn bị gì?</h2>
            <p>{d.skills.join(', ')}.</p>
          </div>
          <div>
            <h2>Có thể tìm hiểu công việc nào?</h2>
            <p>{d.jobs.join(', ')}.</p>
            <Salary profile={d} />
            <small>
              Lương phụ thuộc vị trí và kinh nghiệm. Đây là ví dụ thị trường, không phải mức đảm bảo
              cho sinh viên của trường.
            </small>
          </div>
          <div>
            <h2>Thử sức trong một buổi</h2>
            <p>{d.example}</p>
          </div>
        </section>
        <aside>
          <h2>Học phí tham khảo</h2>
          <div className="figure">{tuition(p)}</div>
          <p>Năm học {p.year}. Chưa gồm sinh hoạt phí.</p>
          <p>{p.note}</p>
          <a className="button w-full my-6" href={'#cost/' + p.id}>
            Tính cả chi phí sinh hoạt
          </a>
          <h2>Nguồn thông tin</h2>
          <FeeSource p={p} />
        </aside>
      </div>
    </article>
  )
}
function firstYear(p) {
  const c = costs[p.city] || costs['Khác']
  return estimate({ ...p, ...c, months: 10, rent: c.shared, once: 2000000 }).yearly
}
const metrics = [
  ['Học phí / năm', (p) => <b>{tuition(p)}</b>],
  ['Năm học', (p) => p.year],
  ['Phạm vi học phí', (p) => p.note],
  ['Nội dung chính', (p) => p.profile.subjects.join(', ')],
  ['Kỹ năng chuẩn bị', (p) => p.profile.skills.join(', ')],
  ['Công việc', (p) => p.profile.jobs.join(', ')],
  ['Lương tham khảo', (p) => <Salary profile={p.profile} />],
  ['Nguồn học phí', (p) => <FeeSource p={p} />],
  ['Năm nhất ước tính', (p) => <strong>{range(firstYear(p))}</strong>],
  [
    'Dự toán riêng',
    (p) => (
      <a className="button" href={'#cost/' + p.id}>
        Tính chi phí
      </a>
    ),
  ],
]
export function Compare({ picks, toggle }) {
  return (
    <section>
      <h1>So sánh ngành và trường</h1>
      <p className="lead">Chọn từ 2 đến 3 chương trình để xem cùng lúc.</p>
      <a href="#search">{picks.length >= 2 ? 'Thay lựa chọn' : 'Thêm lựa chọn'}</a>
      {picks.length < 2 ? (
        <div className="empty">
          <h2>{picks.length ? 'Chọn thêm một chương trình' : 'Chưa có lựa chọn'}</h2>
          {picks.map((p) => (
            <div className="between" key={p.id}>
              <p>
                {p.major} – {p.short}
              </p>
              <button className="link" onClick={() => toggle(p.id)}>
                Bỏ chọn
              </button>
            </div>
          ))}
          <p>Đánh dấu “So sánh” bên cạnh từng kết quả tra cứu.</p>
          <a className="button primary" href="#search">
            Tìm ngành và trường
          </a>
        </div>
      ) : (
        <>
          <p className="note">
            Ước tính năm nhất gồm học phí, 10 tháng ở ghép và sinh hoạt theo ví dụ từng thành phố,
            cộng 2 triệu đồng đầu khóa. Mở “Tính chi phí” để nhập mức riêng.
          </p>
          {picks.length === 3 && (
            <small className="only-mobile">Vuốt ngang để xem đủ ba lựa chọn.</small>
          )}
          <div className="scrolltable" role="region" aria-label="Bảng so sánh" tabIndex={0}>
            <table className={'compare n' + picks.length}>
              <thead>
                <tr>
                  <th scope="col" aria-label="Tiêu chí"></th>
                  {picks.map((p) => (
                    <th key={p.id} scope="col">
                      <a href={'#detail/' + p.id}>{p.short}</a>
                      <p>{p.major}</p>
                      <small>{p.city}</small>
                      <button className="link" onClick={() => toggle(p.id)}>
                        Bỏ chọn
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.map(([name, render]) => (
                  <tr key={name}>
                    <th scope="row">{name}</th>
                    {picks.map((p) => (
                      <td key={p.id} data-school={p.short}>
                        {render(p)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button onClick={() => window.print()} className="mt-8">
            In bảng so sánh
          </button>
        </>
      )}
    </section>
  )
}
