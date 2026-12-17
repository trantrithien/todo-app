import { test, expect } from '@playwright/test'

test('thêm, hoàn thành rồi lọc công việc', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Tên công việc').fill('Nộp báo cáo')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByLabel('Tên công việc').fill('Mua sữa')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByRole('checkbox', { name: 'Nộp báo cáo' }).check()
  await expect(page.getByText('Còn 1 việc')).toBeVisible()

  await page.getByRole('button', { name: 'Chưa xong' }).click()
  await expect(page.getByRole('checkbox', { name: 'Mua sữa' })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Nộp báo cáo' })).toHaveCount(0)

  await page.getByRole('button', { name: 'Đã xong' }).click()
  await expect(page.getByRole('checkbox', { name: 'Nộp báo cáo' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Mua sữa' })).toHaveCount(0)
})

test('tải lại trang vẫn còn dữ liệu', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Tên công việc').fill('Học Playwright')
  await page.getByRole('button', { name: 'Thêm' }).click()
  await page.getByRole('checkbox', { name: 'Học Playwright' }).check()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Học Playwright' })).toBeChecked()
  await expect(page.getByText('Còn 0 việc')).toBeVisible()
})

test('dữ liệu cũ của Phần 1 vẫn mở được, sửa tên bằng bấm đúp', async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() =>
    localStorage.setItem('todos', JSON.stringify([{ id: 'cu-1', title: 'Việc cũ', done: false }]))
  )
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Việc cũ' })).toBeVisible()

  await page.getByText('Việc cũ', { exact: true }).dblclick()
  await page.getByLabel('Tên mới').fill('Việc cũ đã sửa')
  await page.getByLabel('Tên mới').press('Enter')
  await page.reload()
  await expect(page.getByRole('checkbox', { name: 'Việc cũ đã sửa' })).toBeVisible()
})

test('xuất file JSON rồi nhập lại sau khi mất dữ liệu', async ({ page }, testInfo) => {
  await page.goto('/')
  await page.getByLabel('Tên công việc').fill('Ôn tập chương 2')
  await page.getByLabel('Môn học').fill('IE104')
  await page.getByRole('button', { name: 'Thêm' }).click()

  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Xuất file JSON' }).click()
  const file = testInfo.outputPath('sao-luu.json')
  await (await downloading).saveAs(file)

  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await expect(page.getByText('Chưa có việc nào', { exact: false })).toBeVisible()

  await page.getByLabel('Nhập từ file JSON').setInputFiles(file)
  await expect(page.getByRole('status')).toHaveText('Đã nhập 1 việc mới.')
  await expect(page.getByRole('checkbox', { name: 'Ôn tập chương 2' })).toBeVisible()
})
