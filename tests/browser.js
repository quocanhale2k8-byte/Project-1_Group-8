import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
const url = process.env.TEST_URL || pathToFileURL(resolve('dist/index.html')).href
const artifacts = process.env.SCREENSHOTS
if (artifacts) await mkdir(artifacts, { recursive: true })
const channel = process.env.BROWSER_CHANNEL || 'chrome'
const browser = await chromium.launch({ channel, headless: true })
const sizes = [
  [1440, 854],
  [768, 1024],
  [390, 844],
]
async function check(width, height) {
  const page = await browser.newPage({ viewport: { width, height }, locale: 'vi-VN' })
  page.setDefaultTimeout(3500)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (['error', 'warning'].includes(e.type())) errors.push(e.text())
  })
  const role = (role, name) => page.getByRole(role, { name, exact: true })
  const button = (name) => role('button', name).click()
  const link = (name) => role('link', name).click()
  const expectText = async (text) => page.getByText(text, { exact: false }).first().waitFor()
  const nav = async (name) => {
    if (width < 741) await button('Menu')
    await page.getByRole('navigation').getByRole('link', { name, exact: true }).click()
  }
  async function screen(name) {
    await page.evaluate(() => document.fonts.ready)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    assert.equal(overflow, 0, 'Tràn trang ' + name + ' ' + width)
    assert.equal(await page.locator('vite-error-overlay').count(), 0)
    if (artifacts)
      await page.screenshot({
        path: resolve(artifacts, width + '-' + name + '.png'),
        fullPage: true,
      })
  }
  await page.goto(url)
  assert.match(await page.title(), /^Compass /)
  await role('link', 'Compass').waitFor()
  await page.locator('.brand img').evaluate((img) => img.decode())
  assert.match(await page.locator('link[rel="icon"]').getAttribute('href'), /^data:image\/svg\+xml/)
  assert.equal(await page.locator('footer b').textContent(), 'Compass')
  await expectText('Tìm ngành học và trường đại học')
  await screen('home')
  await link('Làm trắc nghiệm')
  await role('button', 'Bắt đầu').waitFor()
  await screen('start')
  await button('Bắt đầu')
  await button('Tiếp theo')
  await expectText('Bạn chưa chọn câu trả lời')
  await button('Thoát')
  await button('Làm tiếp')
  const answers = [1, 3, 2, 1, 3, 2, 2, 3, 1, 2, 1, 3]
  for (const [i, n] of answers.entries()) {
    await expectText('Câu ' + (i + 1) + ' / 12')
    await page
      .getByRole('radio')
      .nth(i === 0 ? 1 : n - 1)
      .check()
    if (i === 1) await screen('quiz')
    await button(i === 11 ? 'Xem lại' : 'Tiếp theo')
  }
  await button('Xem 9 câu còn lại')
  assert.equal(await role('button', 'Sửa').count(), 12)
  await role('button', 'Sửa').first().click()
  await page.getByRole('radio').first().check()
  await button('Lưu thay đổi')
  await screen('review')
  await button('Xem kết quả')
  await expectText('36 / 36 điểm')
  await screen('result')
  await role('button', 'Xem ngành và trường →').first().click()
  await expectText('kết quả')
  await nav('Tra cứu')
  await role('searchbox', 'Tên ngành hoặc trường').fill('khoa hoc may tinh')
  await role('combobox', 'Khu vực').selectOption({ label: 'TP.HCM' })
  await button('Tìm kiếm')
  await expectText('3 kết quả')
  await screen('search')
  const pick = (short) => role('checkbox', 'So sánh Khoa học máy tính ' + short).check()
  await pick('TDTU')
  await pick('OU')
  await link('Xem chi tiết Khoa học máy tính TDTU')
  await expectText('36,59 triệu / năm')
  await screen('detail')
  await page.locator('main').getByRole('link', { name: 'So sánh (2)' }).click()
  await expectText('83.590.000 đ')
  await expectText('73.500.000 – 79.000.000 đ')
  await screen('compare')
  await link('Thay lựa chọn')
  await pick('HUTECH')
  await page.locator('main').getByRole('link', { name: 'So sánh (3)' }).click()
  await role('link', 'HUTECH').waitFor()
  assert.equal(await role('button', 'Bỏ chọn').count(), 3)
  await screen('compare3')
  await page.locator('table').getByRole('link', { name: 'Tính chi phí' }).first().click()
  await expectText('328.360.000 đ')
  const budget = role('textbox', 'Ngân sách năm nhất (tùy chọn)')
  await budget.fill('80000000')
  await expectText('Thiếu ít nhất 3.590.000 đ')
  const rent = page.getByRole('textbox', { name: /Tiền ở/ })
  for (const value of ['-10', 'abc', '', '2.5']) {
    await rent.fill(value)
    await expectText('Kiểm tra các ô nhập')
    assert.equal(await role('button', 'In dự toán').count(), 0)
  }
  await rent.fill('1.100.000')
  await expectText('79.590.000 đ')
  await expectText('Còn ít nhất 410.000 đ')
  await screen('cost')
  await role('combobox', 'Hình thức lưu trú').selectOption('home')
  await expectText('68.590.000 đ')
  await role('combobox', 'Khu vực').selectOption({ label: 'Đà Nẵng' })
  assert.match(await page.locator('.totals').innerText(), /DUE/)
  await nav('Cẩm nang')
  await page.locator('.guide aside summary').first().click()
  await expectText('Theo hướng dẫn năm 2026')
  await screen('guide')
  await nav('Tra cứu')
  await button('Tìm kiếm')
  if (width <= 960) await button('Bộ lọc (0)')
  const cap = page.getByRole('textbox', { name: /Học phí tối đa/ })
  await cap.fill('-1')
  await button('Áp dụng')
  await expectText('không nhập chữ')
  await cap.fill('0')
  await button('Áp dụng')
  await expectText('Chưa có kết quả phù hợp')
  await page.locator('.empty').getByRole('button').click()
  await expectText('49 kết quả')
  await page.getByRole('checkbox').first().click()
  await expectText('Đã chọn tối đa 3')
  await button('Đóng')
  await page.reload()
  await page.locator('main').getByRole('link', { name: 'So sánh (3)' }).waitFor()
  await nav('So sánh (3)')
  await role('button', 'Bỏ chọn').first().click()
  assert.equal(await role('button', 'Bỏ chọn').count(), 2)
  await page.evaluate(() => {
    localStorage.setItem('unipath.1.compare', JSON.stringify(['tdtu-khmt', 'ou-khmt']))
    localStorage.removeItem('compass.1.compare')
  })
  await page.reload()
  await role('link', 'TDTU').waitFor()
  await role('link', 'OU').waitFor()
  await role('button', 'Bỏ chọn').first().click()
  await expectText('Chọn thêm một chương trình')
  await page.reload()
  await expectText('Chọn thêm một chương trình')
  await link('Compass')
  await expectText('Tìm ngành học và trường đại học')
  assert.deepEqual(errors, [])
  console.log('PASS', channel, width, height, new URL(url).protocol)
  await page.close()
}
try {
  for (const size of sizes) await check(...size)
} finally {
  await browser.close()
}
