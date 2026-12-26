import { Component, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/arimo'
import './style.css'
import { Header } from './components/ui'
import { rows } from '../../backend/catalog.js'
import { Home, Search, blank } from './pages/Explore'
import { Detail, Compare } from './pages/Programs'
import { Quiz } from './pages/Quiz'
import { Guide } from './pages/Guide'
import { Cost } from './pages/Cost'
class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <main>
        <h1>Chưa tải được dữ liệu</h1>
        <p>Tải lại trang để tiếp tục tra cứu.</p>
        <button onClick={() => location.reload()}>Thử lại</button>
      </main>
    ) : (
      this.props.children
    )
  }
}
const compareKey = 'compass.1.compare'

function initialSelection() {
  try {
    const saved = localStorage.getItem(compareKey) ?? localStorage.getItem('unipath.1.compare')
    const ids = JSON.parse(saved)
    return Array.isArray(ids)
      ? [...new Set(ids)].filter((id) => rows.some((p) => p.id === id)).slice(0, 3)
      : []
  } catch {
    return []
  }
}
function App() {
  const [hash, setHash] = useState(location.hash)
  const [route, id] = hash.slice(1).split('/')
  const [filters, setFilters] = useState(blank)
  const [quiz, setQuiz] = useState({ step: 'intro', index: 0, answers: [], editing: false })
  const [selected, setSelected] = useState(initialSelection)
  const [message, warn] = useState('')
  useEffect(() => {
    const changed = () => {
      setHash(location.hash)
      warn('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', changed)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(compareKey, JSON.stringify(selected))
    } catch {
      /* Vẫn dùng được trong bộ nhớ */
    }
  }, [selected])
  const picks = selected.map((s) => rows.find((p) => p.id === s))
  function toggle(key) {
    if (selected.includes(key)) setSelected(selected.filter((s) => s !== key))
    else if (selected.length === 3) {
      warn('Đã chọn tối đa 3 chương trình. Bỏ một lựa chọn trước khi thêm.')
      return
    } else setSelected([...selected, key])
    warn('')
  }
  function find(query) {
    setFilters({ ...blank, ...query })
    location.hash = 'search'
  }
  function chooseProgram(programId) {
    const next = '#cost/' + programId
    history.replaceState(null, '', next)
    setHash(next)
  }
  const p = rows.find((row) => row.id === id)
  let page
  switch (route) {
    case 'detail':
      page = p ? (
        <Detail {...{ p, selected, toggle }} />
      ) : (
        <a href="#search">Không tìm thấy chương trình. Trở về danh sách</a>
      )
      break
    case 'search':
      page = <Search {...{ filters, setFilters, selected, toggle, picks }} />
      break
    case 'compare':
      page = <Compare {...{ picks, toggle }} />
      break
    case 'quiz':
      page = <Quiz {...{ quiz, setQuiz, find }} />
      break
    case 'cost':
      page = <Cost onChoose={chooseProgram} p={p || picks[0] || rows[0]} />
      break
    case 'guide':
      page = <Guide />
      break
    default:
      page = <Home find={find} />
  }
  return (
    <div className="shell">
      <Header route={route || 'home'} count={selected.length} />
      <main key={route}>{page}</main>
      {message && (
        <div className="warning between" role="alert">
          {message}
          <a href="#compare">So sánh</a>
          <button className="link" onClick={() => warn('')}>
            Đóng
          </button>
        </div>
      )}
      <footer>
        <b>Compass</b>
        <small>Tra cứu ngành học và chi phí đại học</small>
      </footer>
    </div>
  )
}
createRoot(document.getElementById('root')).render(
  <Boundary>
    <App />
  </Boundary>,
)
