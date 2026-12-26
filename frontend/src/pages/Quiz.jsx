import { useState, useRef } from 'react'
import { groups, questions, rows } from '../../../backend/catalog.js'
import { rank } from '../../../backend/logic.js'
const total = questions.length
const defaults = { step: 'intro', index: 0, answers: [], editing: false }
export function Quiz({ quiz, setQuiz, find }) {
  const { step, index, answers, editing } = quiz
  const [error, setError] = useState(''),
    [all, setAll] = useState(false)
  const confirm = useRef(null)
  const q = questions[index]
  function update(changes) {
    setQuiz({ ...quiz, ...changes })
    setError('')
    window.scrollTo(0, 0)
  }
  function next() {
    if (answers[index] === undefined) {
      setError('Bạn chưa chọn câu trả lời. Hãy chọn một phương án để tiếp tục.')
      return
    }
    if (editing || index === total - 1) update({ step: 'review', editing: false })
    else update({ index: index + 1 })
  }
  function compute() {
    try {
      rank(questions, answers, groups)
      update({ step: 'result' })
    } catch (e) {
      setError(e.message)
    }
  }
  const result = step === 'result' ? rank(questions, answers, groups) : []
  return (
    <section className="narrow">
      {step === 'intro' && (
        <>
          <h1>Bạn hợp với nhóm ngành nào?</h1>
          <p className="lead">
            Trả lời vài câu về sở thích, thế mạnh và điều bạn muốn ở công việc sau này.
          </p>
          <b>{total} câu hỏi · Khoảng 5 phút</b>
          <ul className="divided list-disc list-inside space-y-3">
            <li>Chọn câu trả lời gần với bạn nhất.</li>
            <li>Có thể quay lại sửa trước khi gửi.</li>
            <li>Không cần đăng nhập.</li>
          </ul>
          <button className="primary mt-8" onClick={() => update({ step: 'question' })}>
            Bắt đầu
          </button>
          <p className="note">
            Kết quả giúp bạn chọn nhóm ngành để tìm hiểu thêm. Hãy cân nhắc cả chương trình học và
            điều kiện của mình.
          </p>
        </>
      )}
      {step === 'question' && (
        <>
          <div className="between">
            <b>
              Câu {index + 1} / {total}
            </b>
            <button className="link" onClick={() => confirm.current.showModal()}>
              Thoát
            </button>
          </div>
          <progress value={index + 1} max={total} aria-label="Tiến trình" />
          <fieldset key={index}>
            <legend>{q.text}</legend>
            <p>Chọn một câu trả lời.</p>
            <div className="options">
              {q.options.map((o, i) => (
                <label key={i} className={answers[index] === i ? 'checked' : ''}>
                  <input
                    type="radio"
                    name="answer"
                    checked={answers[index] === i}
                    onChange={() => {
                      const a = [...answers]
                      a[index] = i
                      setQuiz({ ...quiz, answers: a })
                      setError('')
                    }}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <div className="between mt-7">
            {index > 0 && !editing ? (
              <button className="link" onClick={() => update({ index: index - 1 })}>
                Quay lại
              </button>
            ) : (
              <span />
            )}
            <button className="primary" onClick={next}>
              {editing ? 'Lưu thay đổi' : index === total - 1 ? 'Xem lại' : 'Tiếp theo'}
            </button>
          </div>
          <dialog ref={confirm}>
            <h2>Bạn muốn thoát bài trắc nghiệm?</h2>
            <p>Các câu trả lời hiện tại sẽ bị xóa.</p>
            <div className="actions">
              <button
                onClick={() => {
                  confirm.current.close()
                  setQuiz(defaults)
                  setAll(false)
                  setError('')
                }}
              >
                Thoát và xóa
              </button>
              <button className="primary" onClick={() => confirm.current.close()}>
                Làm tiếp
              </button>
            </div>
          </dialog>
        </>
      )}
      {step === 'review' && (
        <>
          <h1>Xem lại câu trả lời</h1>
          <p className="lead">Bạn đã trả lời đủ {total} câu. Chọn “Sửa” nếu muốn đổi.</p>
          {questions.slice(0, all ? total : 3).map((q, i) => (
            <div className="review" key={q.id}>
              <div className="between">
                <b>
                  {i + 1}. {q.text}
                </b>
                <button
                  className="link"
                  onClick={() => update({ step: 'question', index: i, editing: true })}
                >
                  Sửa
                </button>
              </div>
              <p>{q.options[answers[i]]?.label}</p>
            </div>
          ))}
          <button className="link mt-5" onClick={() => setAll(!all)}>
            {all ? 'Thu gọn' : 'Xem ' + (total - 3) + ' câu còn lại'}
          </button>
          <div className="actions">
            <button className="primary" onClick={compute}>
              Xem kết quả
            </button>
            <button className="link" onClick={() => update({ step: 'question', index: total - 1 })}>
              Quay lại
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
        </>
      )}
      {step === 'result' && (
        <>
          <h1>Gợi ý nhóm ngành</h1>
          <p className="lead">
            Ba nhóm được xếp theo câu trả lời của bạn. Mỗi lựa chọn cộng 3, 1 và 0 điểm lần lượt cho
            ba nhóm theo mức liên quan.
          </p>
          {new Set(result.map((r) => r.score)).size < result.length && (
            <p className="note">
              Có nhóm đồng điểm. Hãy thử một hoạt động của từng nhóm trước khi quyết định.
            </p>
          )}
          {result.map((r) => {
            const list = rows.filter((p) => p.group === r.id).sort((a, b) => a.high - b.high)
            return (
              <article className="rank" key={r.id}>
                <strong>{String(r.rank).padStart(2, '0')}</strong>
                <div>
                  <h2>{r.name}</h2>
                  <p>
                    {r.score} / {total * 3} điểm
                  </p>
                  <p>
                    {r.hits.length
                      ? 'Hoạt động bạn chọn có liên quan nhất đến nhóm này là “' + r.hits[0] + '”.'
                      : 'Bạn chưa chọn hoạt động nào ưu tiên nhóm này. Hãy đọc thêm nội dung học.'}
                  </p>
                  <div className="actions">
                    <button className="link" onClick={() => find({ group: r.id })}>
                      Xem ngành và trường →
                    </button>
                    <a href={'#cost/' + list[0].id}>Tính thử chi phí tại {list[0].short}</a>
                  </div>
                </div>
              </article>
            )
          })}
          <p className="note">
            Điểm phản ánh lựa chọn trong bài, không đánh giá năng lực hay khả năng trúng tuyển.
          </p>
          <div className="actions">
            <button className="link" onClick={() => update({ step: 'review' })}>
              Sửa câu trả lời
            </button>
            <button
              onClick={() => {
                setQuiz(defaults)
                setAll(false)
                window.scrollTo(0, 0)
              }}
            >
              Làm lại
            </button>
          </div>
        </>
      )}
    </section>
  )
}
