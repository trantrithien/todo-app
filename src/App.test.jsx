import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { it, expect, beforeEach, vi } from 'vitest'
import App from './App'

beforeEach(() => localStorage.clear())

async function addTask(user, title) {
  await user.type(screen.getByLabelText('Tên công việc'), title)
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
}

it('thêm việc mới và cập nhật bộ đếm', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  expect(screen.getByText('Mua sữa')).toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()
})

it('hiện lỗi và không thêm khi tên chỉ có khoảng trắng', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, '   ')
  expect(screen.getByRole('alert')).toBeInTheDocument()
  expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('hoàn thành, lọc rồi xóa việc', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  await addTask(user, 'Nộp báo cáo')
  await user.click(screen.getByRole('checkbox', { name: 'Mua sữa' }))
  expect(screen.getByText('Còn 1 việc')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Đã xong' }))
  expect(screen.getByRole('checkbox', { name: 'Mua sữa' })).toBeInTheDocument()
  expect(screen.queryByRole('checkbox', { name: 'Nộp báo cáo' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Tất cả' }))
  const item = screen.getByRole('checkbox', { name: 'Nộp báo cáo' }).closest('li')
  await user.click(within(item).getByRole('button', { name: 'Xóa' }))
  expect(screen.queryByText('Nộp báo cáo')).not.toBeInTheDocument()
  expect(screen.getByText('Còn 0 việc')).toBeInTheDocument()
})

it('lưu danh sách vào localStorage với khóa todos', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  expect(JSON.parse(localStorage.getItem('todos'))[0].title).toBe('Mua sữa')
})

it('hiện bộ đếm ký tự và báo khi vượt 100', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Tên công việc'), 'a'.repeat(101))
  expect(screen.getByText('101/100 ký tự')).toHaveClass('over')
  await user.click(screen.getByRole('button', { name: 'Thêm' }))
  expect(screen.getByRole('alert')).toHaveTextContent('tối đa 100')
})

it('việc quá hạn có nhãn, lọc theo môn và tìm kiếm không dấu', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByLabelText('Hạn chót'), '2020-01-01')
  await user.type(screen.getByLabelText('Môn học'), 'IE104')
  await addTask(user, 'Nộp bài tập')
  await user.clear(screen.getByLabelText('Môn học'))
  await user.type(screen.getByLabelText('Môn học'), 'Cá nhân')
  await addTask(user, 'Đọc sách')

  expect(screen.getByText('Quá hạn')).toBeInTheDocument()
  expect(screen.getByText('Hạn 01/01/2020')).toBeInTheDocument()

  await user.selectOptions(screen.getByLabelText('Lọc theo môn'), 'IE104')
  expect(screen.getAllByRole('checkbox').map((c) => c.getAttribute('aria-label'))).toEqual(['Nộp bài tập'])
  await user.selectOptions(screen.getByLabelText('Lọc theo môn'), '')

  await user.type(screen.getByLabelText('Tìm kiếm'), 'doc sach')
  expect(screen.getAllByRole('checkbox').map((c) => c.getAttribute('aria-label'))).toEqual(['Đọc sách'])
})

it('sắp xếp ưu tiên cao lên trước', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.selectOptions(screen.getByLabelText('Ưu tiên'), 'low')
  await addTask(user, 'Dọn bàn')
  await user.selectOptions(screen.getByLabelText('Ưu tiên'), 'high')
  await addTask(user, 'Ôn thi cuối kỳ')
  await user.selectOptions(screen.getByLabelText('Sắp xếp'), 'priority')
  expect(screen.getAllByRole('checkbox').map((c) => c.getAttribute('aria-label'))).toEqual(['Ôn thi cuối kỳ', 'Dọn bàn'])
})

it('bấm đúp để sửa tên, tên rỗng thì báo lỗi', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  await user.dblClick(screen.getByText('Mua sữa'))
  const input = screen.getByLabelText('Tên mới')
  await user.clear(input)
  await user.type(input, '   {Enter}')
  expect(screen.getByRole('alert')).toHaveTextContent('không được để trống')
  await user.clear(input)
  await user.type(input, 'Mua sữa tươi{Enter}')
  expect(screen.getByRole('checkbox', { name: 'Mua sữa tươi' })).toBeInTheDocument()
  expect(screen.queryByLabelText('Tên mới')).not.toBeInTheDocument()
})

it('Esc hủy sửa, giữ tên cũ', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Mua sữa')
  await user.click(screen.getByRole('button', { name: 'Sửa' }))
  await user.type(screen.getByLabelText('Tên mới'), ' thêm chữ{Escape}')
  expect(screen.getByRole('checkbox', { name: 'Mua sữa' })).toBeInTheDocument()
})

it('dọn việc hoàn thành sau khi xác nhận và cập nhật thống kê', async () => {
  const user = userEvent.setup()
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
  render(<App />)
  await addTask(user, 'Mua sữa')
  await addTask(user, 'Nộp báo cáo')
  await user.click(screen.getByRole('checkbox', { name: 'Mua sữa' }))
  expect(screen.getByText('Đã hoàn thành 1 việc')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Dọn việc hoàn thành' }))
  expect(confirm).toHaveBeenCalledOnce()
  expect(screen.queryByText('Mua sữa')).not.toBeInTheDocument()
  expect(screen.getByText('Nộp báo cáo')).toBeInTheDocument()
  confirm.mockRestore()
})

it('nhập file JSON: thêm việc mới, báo lỗi khi file hỏng', async () => {
  const user = userEvent.setup()
  render(<App />)
  const good = new File([JSON.stringify([{ id: 'x1', title: 'Đọc chương 3', subject: 'IE104' }])], 'sao-luu.json', {
    type: 'application/json',
  })
  await user.upload(screen.getByLabelText('Nhập từ file JSON'), good)
  expect(await screen.findByText('Đọc chương 3')).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('Đã nhập 1 việc mới.')

  const bad = new File(['{hỏng'], 'hong.json', { type: 'application/json' })
  await user.upload(screen.getByLabelText('Nhập từ file JSON'), bad)
  expect(await screen.findByText(/File không phải JSON hợp lệ/)).toBeInTheDocument()
  expect(screen.getByText('Đọc chương 3')).toBeInTheDocument()
})

it('Pomodoro: hết 25 phút tập trung thì cộng một phiên cho việc đang chọn', async () => {
  const user = userEvent.setup()
  render(<App />)
  await addTask(user, 'Ôn thi')
  await user.click(screen.getByRole('button', { name: 'Tập trung' }))
  // Chỉ giả timer từ đây và dùng fireEvent (đồng bộ): userEvent chờ một setTimeout thật sau mỗi thao tác.
  vi.useFakeTimers()
  try {
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }))
    act(() => vi.advanceTimersByTime(10 * 60 * 1000))
    expect(screen.getByRole('timer')).toHaveTextContent('15:00')
    act(() => vi.advanceTimersByTime(15 * 60 * 1000))
    expect(screen.getByText('🍅 1 phiên')).toBeInTheDocument()
    expect(screen.getByText('Nghỉ giải lao')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('05:00')
  } finally {
    vi.useRealTimers()
  }
})
