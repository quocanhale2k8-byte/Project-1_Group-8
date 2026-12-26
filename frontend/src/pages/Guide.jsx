import { handbook, employment } from '../../../backend/catalog.js'
import { Source } from '../components/ui'
export function Guide() {
  return (
    <section>
      <h1>Cẩm nang tân sinh viên</h1>
      <p className="lead">Chọn một chủ đề để xem hướng dẫn và câu hỏi thường gặp.</p>
      <div className="guide">
        {handbook.map((h, i) => (
          <details key={h.title} open={i === 0}>
            <summary>{h.title}</summary>
            <div className="guide-body">
              <div>
                <p>{h.intro}</p>
                <ul className="list-disc pl-5 space-y-3 my-5">
                  {h.tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <Source href={h.url}>{h.source}</Source>
              </div>
              <aside>
                <h3>Câu hỏi thường gặp</h3>
                {h.faq.map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </aside>
            </div>
          </details>
        ))}
        <details>
          <summary>Đọc số liệu việc làm sau tốt nghiệp</summary>
          <p>
            Các tỷ lệ dưới đây chỉ tính trên người trả lời khảo sát của từng trường. Việc làm đúng
            ngành và việc làm có liên quan là hai nhóm riêng.
          </p>
          {employment.map((e) => (
            <article key={e.label} className="my-7">
              <h3>{e.label}</h3>
              <p>{e.detail}</p>
              <Source href={e.url}>{e.source}</Source>
            </article>
          ))}
        </details>
      </div>
      <div className="actions">
        <a className="button primary" href="#cost">
          Tính thử chi phí
        </a>
        <a href="#quiz">Làm trắc nghiệm</a>
      </div>
    </section>
  )
}
