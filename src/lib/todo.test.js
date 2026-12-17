import { describe, it, expect } from 'vitest'
import {
  clearCompleted,
  countRemaining,
  createTask,
  deadlineStatus,
  filterBySubject,
  filterTasks,
  incrementPomodoro,
  listSubjects,
  mergeTasks,
  normalizeTask,
  parseTasksJson,
  removeTask,
  renameTask,
  searchTasks,
  sortTasks,
  toggleTask,
  weeklyStats,
} from './todo'

const sample = [
  { id: '1', title: 'Mua sữa', done: false },
  { id: '2', title: 'Nộp báo cáo', done: true },
  { id: '3', title: 'Tập thể dục', done: false },
]

describe('createTask', () => {
  it('từ chối tên rỗng (0 ký tự)', () => {
    expect(() => createTask('')).toThrow()
  })
  it('từ chối tên chỉ có khoảng trắng', () => {
    expect(() => createTask('   ')).toThrow()
  })
  it('chấp nhận tên 1 ký tự', () => {
    expect(createTask('a').title).toBe('a')
  })
  it('chấp nhận tên đúng 100 ký tự', () => {
    expect(createTask('a'.repeat(100)).title).toHaveLength(100)
  })
  it('từ chối tên 101 ký tự', () => {
    expect(() => createTask('a'.repeat(101))).toThrow()
  })
  it('bỏ khoảng trắng hai đầu trước khi đếm', () => {
    expect(createTask(`  ${'a'.repeat(100)}  `).title).toHaveLength(100)
  })
  it('việc mới chưa hoàn thành và có id riêng', () => {
    const a = createTask('A')
    const b = createTask('B')
    expect(a.done).toBe(false)
    expect(a.id).not.toBe(b.id)
  })
})

describe('các hàm xử lý danh sách', () => {
  it('toggleTask đảo trạng thái đúng một việc, không sửa mảng gốc', () => {
    const next = toggleTask(sample, '1')
    expect(next[0].done).toBe(true)
    expect(next[1].done).toBe(true)
    expect(sample[0].done).toBe(false)
  })
  it('removeTask xóa đúng việc theo id', () => {
    expect(removeTask(sample, '2').map((t) => t.id)).toEqual(['1', '3'])
  })
  it('filterTasks lọc theo all, active, done', () => {
    expect(filterTasks(sample, 'all')).toHaveLength(3)
    expect(filterTasks(sample, 'active').map((t) => t.id)).toEqual(['1', '3'])
    expect(filterTasks(sample, 'done').map((t) => t.id)).toEqual(['2'])
  })
  it('countRemaining đếm việc chưa xong', () => {
    expect(countRemaining(sample)).toBe(2)
    expect(countRemaining([])).toBe(0)
  })
})

const make = (title, extra = {}) => ({ ...createTask(title), ...extra })

describe('trường mới khi tạo việc', () => {
  it('mặc định không hạn, không môn, ưu tiên trung bình', () => {
    const t = createTask('Đọc sách')
    expect(t).toMatchObject({ deadline: null, subject: '', priority: 'medium', pomodoros: 0, completedAt: null })
  })
  it('từ chối hạn chót sai định dạng hoặc ngày không tồn tại', () => {
    expect(() => createTask('A', { deadline: '20/12/2026' })).toThrow('Hạn chót')
    expect(() => createTask('A', { deadline: '2026-02-30' })).toThrow('Hạn chót')
    expect(createTask('A', { deadline: '2028-02-29' }).deadline).toBe('2028-02-29')
  })
  it('môn học tối đa 30 ký tự sau khi bỏ khoảng trắng', () => {
    expect(createTask('A', { subject: ' ' + 'm'.repeat(30) + ' ' }).subject).toHaveLength(30)
    expect(() => createTask('A', { subject: 'm'.repeat(31) })).toThrow('môn học')
  })
  it('từ chối mức ưu tiên lạ', () => {
    expect(() => createTask('A', { priority: 'urgent' })).toThrow('ưu tiên')
  })
})

describe('normalizeTask', () => {
  it('dữ liệu cũ của Phần 1 được bổ sung trường mới, giữ nguyên id và trạng thái', () => {
    expect(normalizeTask({ id: 'old', title: 'Việc cũ', done: true })).toEqual({
      id: 'old', title: 'Việc cũ', done: true, deadline: null, subject: '', priority: 'medium', pomodoros: 0, completedAt: null,
    })
  })
  it('từ chối phần tử không phải đối tượng hoặc thiếu tên', () => {
    expect(() => normalizeTask(null)).toThrow()
    expect(() => normalizeTask(['a'])).toThrow()
    expect(() => normalizeTask({ title: 5 })).toThrow()
  })
  it('bỏ số phiên Pomodoro âm hoặc không nguyên', () => {
    expect(normalizeTask({ title: 'A', pomodoros: -2 }).pomodoros).toBe(0)
    expect(normalizeTask({ title: 'A', pomodoros: 1.5 }).pomodoros).toBe(0)
    expect(normalizeTask({ title: 'A', pomodoros: 3 }).pomodoros).toBe(3)
  })
})

describe('hạn chót', () => {
  const today = '2026-12-17'
  it('phân loại quá hạn, hôm nay, sắp tới', () => {
    expect(deadlineStatus(make('A', { deadline: '2026-12-16' }), today)).toBe('overdue')
    expect(deadlineStatus(make('A', { deadline: '2026-12-17' }), today)).toBe('today')
    expect(deadlineStatus(make('A', { deadline: '2026-12-18' }), today)).toBe('upcoming')
  })
  it('việc đã xong hoặc không có hạn thì không báo', () => {
    expect(deadlineStatus(make('A', { deadline: '2026-01-01', done: true }), today)).toBeNull()
    expect(deadlineStatus(make('A'), today)).toBeNull()
  })
})

describe('sắp xếp, lọc môn, tìm kiếm', () => {
  const list = [
    make('Không hạn', { priority: 'low' }),
    make('Hạn xa', { deadline: '2027-01-10', subject: 'IE104' }),
    make('Hạn gần', { deadline: '2026-12-20', priority: 'high', subject: 'Đồ án' }),
  ]
  it('sắp theo hạn gần nhất, việc không hạn xuống cuối', () => {
    expect(sortTasks(list, 'deadline').map((t) => t.title)).toEqual(['Hạn gần', 'Hạn xa', 'Không hạn'])
  })
  it('sắp theo ưu tiên cao trước, không sửa mảng gốc', () => {
    expect(sortTasks(list, 'priority').map((t) => t.title)).toEqual(['Hạn gần', 'Hạn xa', 'Không hạn'])
    expect(list[0].title).toBe('Không hạn')
  })
  it('liệt kê môn không trùng và lọc theo môn', () => {
    expect(listSubjects(list)).toEqual(['Đồ án', 'IE104'])
    expect(filterBySubject(list, 'IE104').map((t) => t.title)).toEqual(['Hạn xa'])
    expect(filterBySubject(list, '')).toHaveLength(3)
  })
  it('tìm kiếm không phân biệt hoa thường và dấu, tìm cả theo môn', () => {
    expect(searchTasks(list, 'han GAN').map((t) => t.title)).toEqual(['Hạn gần'])
    expect(searchTasks(list, 'do an').map((t) => t.title)).toEqual(['Hạn gần'])
    expect(searchTasks(list, '   ')).toHaveLength(3)
  })
})

describe('sửa, dọn, Pomodoro, thống kê', () => {
  it('renameTask dùng cùng quy tắc 1 đến 100 ký tự', () => {
    const list = [make('Cũ', { id: 'a' })]
    expect(renameTask(list, 'a', '  Mới  ')[0].title).toBe('Mới')
    expect(() => renameTask(list, 'a', ' ')).toThrow()
    expect(() => renameTask(list, 'a', 'x'.repeat(101))).toThrow()
  })
  it('clearCompleted chỉ giữ việc chưa xong', () => {
    expect(clearCompleted([make('A'), make('B', { done: true })]).map((t) => t.title)).toEqual(['A'])
  })
  it('toggleTask ghi thời điểm hoàn thành và xóa khi bỏ tick', () => {
    const now = new Date('2026-12-17T03:00:00Z')
    const done = toggleTask([make('A', { id: 'a' })], 'a', now)
    expect(done[0].completedAt).toBe(now.toISOString())
    expect(toggleTask(done, 'a')[0].completedAt).toBeNull()
  })
  it('incrementPomodoro cộng một phiên cho đúng việc', () => {
    const list = [make('A', { id: 'a' }), make('B', { id: 'b' })]
    expect(incrementPomodoro(list, 'b').map((t) => t.pomodoros)).toEqual([0, 1])
  })
  it('weeklyStats đếm việc xong theo 7 ngày gần nhất, ngày cũ hơn không tính', () => {
    const now = new Date(2026, 11, 17, 12)
    const list = [
      make('A', { done: true, completedAt: new Date(2026, 11, 17, 9).toISOString() }),
      make('B', { done: true, completedAt: new Date(2026, 11, 17, 20).toISOString() }),
      make('C', { done: true, completedAt: new Date(2026, 11, 11, 8).toISOString() }),
      make('D', { done: true, completedAt: new Date(2026, 11, 10, 8).toISOString() }),
      make('E'),
    ]
    const stats = weeklyStats(list, now)
    expect(stats).toHaveLength(7)
    expect(stats[0]).toMatchObject({ date: '2026-12-11', count: 1 })
    expect(stats[6]).toMatchObject({ date: '2026-12-17', count: 2, weekday: 4 })
    expect(stats.reduce((s, d) => s + d.count, 0)).toBe(3)
  })
})

describe('nhập và gộp file JSON', () => {
  it('báo lỗi rõ khi file hỏng, không phải danh sách hoặc có phần tử sai', () => {
    expect(() => parseTasksJson('{hỏng')).toThrow('không phải JSON')
    expect(() => parseTasksJson('{"a":1}')).toThrow('danh sách')
    expect(() => parseTasksJson('[{"title":"Đúng"},{"title":""}]')).toThrow('Công việc thứ 2')
  })
  it('đọc được file hợp lệ', () => {
    expect(parseTasksJson('[{"id":"x","title":"Đọc chương 3"}]')[0]).toMatchObject({ id: 'x', title: 'Đọc chương 3' })
  })
  it('mergeTasks giữ việc đang có, bỏ việc trùng mã', () => {
    const existing = [make('A', { id: '1' })]
    const incoming = [make('A sửa', { id: '1' }), make('B', { id: '2' }), make('B lặp', { id: '2' })]
    expect(mergeTasks(existing, incoming).map((t) => t.title)).toEqual(['A', 'B'])
  })
})
