import { useState } from 'react'
import { cities } from '../../../backend/catalog.js'
import compass from '../compass.svg?inline'
export const money = (n) => n.toLocaleString('vi-VN') + ' đ'
export const range = ([low, high]) =>
  low === high ? money(low) : low.toLocaleString('vi-VN') + ' – ' + money(high)
export function tuition({ low, high }) {
  const mil = (n) => (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 4 })
  return mil(low) + (high !== low ? '–' + mil(high) : '') + ' triệu / năm'
}
export const pages = [
  ['home', 'Tra cứu'],
  ['quiz', 'Trắc nghiệm'],
  ['compare', 'So sánh'],
  ['cost', 'Tính chi phí'],
  ['guide', 'Cẩm nang'],
]
export function Header({ route, count }) {
  const [open, setOpen] = useState(false)
  const current = ['detail', 'search'].includes(route) ? 'home' : route
  return (
    <header className="site">
      <a className="brand" href="#home" onClick={() => setOpen(false)}>
        <img src={compass} alt="" width="30" height="30" />
        Compass
      </a>
      <button className="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Đóng' : 'Menu'}
      </button>
      <nav className={open ? 'open' : ''} aria-label="Điều hướng chính">
        {pages.map(([path, label]) => (
          <a
            href={current === path && path === 'cost' ? location.hash : '#' + path}
            key={path}
            aria-current={current === path ? 'page' : undefined}
            onClick={() => setOpen(false)}
          >
            {label}
            {path === 'compare' && count ? ' (' + count + ')' : ''}
          </a>
        ))}
      </nav>
    </header>
  )
}
export function City({ value, onChange, all = true }) {
  return (
    <label>
      Khu vực
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {all && <option value="">Tất cả</option>}
        {cities.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
    </label>
  )
}
export function Source({ href, children }) {
  return href ? (
    <a className="source" target="_blank" rel="noopener noreferrer" href={href}>
      {children}
    </a>
  ) : null
}
export function FeeSource({ p }) {
  return (
    <>
      <Source href={p.url}>{p.source}</Source>
      {p.termUrl && (
        <>
          <br />
          <Source href={p.termUrl}>Quy chế học kỳ</Source>
        </>
      )}
    </>
  )
}
export function Salary({ profile }) {
  return profile.salary ? (
    <>
      <p>{profile.salary}</p>
      <Source href={profile.salaryUrl}>{profile.salarySource}</Source>
    </>
  ) : (
    <p>Chưa có số liệu về lương khởi điểm.</p>
  )
}
export function MoneyInput({ title, value, onChange, error, placeholder = '0', optional = false }) {
  const [editing, setEditing] = useState(false)
  const formatted =
    !editing && /^\d{1,10}$/.test(value) ? Number(value).toLocaleString('vi-VN') : value
  return (
    <label>
      {title}
      <input
        type="text"
        inputMode="numeric"
        aria-invalid={!!error}
        placeholder={placeholder}
        value={formatted}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        onChange={(e) => onChange(e.target.value)}
        aria-required={!optional}
        maxLength={18}
      />
      {error && (
        <span role="alert" className="error">
          {error}
        </span>
      )}
    </label>
  )
}
export function SelectProgram({ p, selected, toggle, small = false }) {
  const has = selected.includes(p.id)
  return small ? (
    <label className="pick">
      <input
        type="checkbox"
        checked={has}
        onChange={() => toggle(p.id)}
        aria-label={'So sánh ' + p.major + ' ' + p.short}
      />
      {has ? 'Đã chọn' : 'So sánh'}
    </label>
  ) : (
    <button className="primary" onClick={() => toggle(p.id)} aria-pressed={has}>
      {has ? 'Bỏ khỏi so sánh' : 'Thêm vào so sánh'}
    </button>
  )
}
