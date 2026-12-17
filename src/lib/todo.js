export const MAX_TITLE_LENGTH = 100
export const MAX_SUBJECT_LENGTH = 30
export const PRIORITIES = ['high', 'medium', 'low']
export const PRIORITY_LABELS = { high: 'Cao', medium: 'Trung bình', low: 'Thấp' }

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const NO_DEADLINE = '9999-12-31'

export function validateTitle(title) {
  const clean = String(title ?? '').trim()
  if (clean.length === 0) throw new Error('Tên công việc không được để trống.')
  if (clean.length > MAX_TITLE_LENGTH) {
    throw new Error(`Tên công việc tối đa ${MAX_TITLE_LENGTH} ký tự.`)
  }
  return clean
}

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

export function createTask(title, { deadline, subject, priority } = {}) {
  const clean = validateTitle(title)
  const due = deadline || null
  if (due !== null && !isValidDate(due)) throw new Error('Hạn chót không hợp lệ.')
  if (subject != null && typeof subject !== 'string') throw new Error('Môn học không hợp lệ.')
  const tag = (subject ?? '').trim()
  if (tag.length > MAX_SUBJECT_LENGTH) {
    throw new Error(`Tên môn học tối đa ${MAX_SUBJECT_LENGTH} ký tự.`)
  }
  const level = priority ?? 'medium'
  if (!PRIORITIES.includes(level)) throw new Error('Mức ưu tiên không hợp lệ.')
  return {
    id: crypto.randomUUID(),
    title: clean,
    done: false,
    deadline: due,
    subject: tag,
    priority: level,
    pomodoros: 0,
    completedAt: null,
  }
}

// Kiểm tra và bổ sung trường còn thiếu cho dữ liệu cũ (Phần 1) hoặc dữ liệu từ file nhập vào.
export function normalizeTask(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || typeof raw.title !== 'string') {
    throw new Error('Dữ liệu công việc không hợp lệ.')
  }
  const task = createTask(raw.title, raw)
  const done = raw.done === true
  return {
    ...task,
    id: typeof raw.id === 'string' && raw.id !== '' ? raw.id : task.id,
    done,
    pomodoros: Number.isSafeInteger(raw.pomodoros) && raw.pomodoros > 0 ? raw.pomodoros : 0,
    completedAt:
      done && typeof raw.completedAt === 'string' && !Number.isNaN(Date.parse(raw.completedAt))
        ? raw.completedAt
        : null,
  }
}

export function toggleTask(tasks, id, now = new Date()) {
  return tasks.map((t) =>
    t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : now.toISOString() } : t
  )
}

export function renameTask(tasks, id, title) {
  const clean = validateTitle(title)
  return tasks.map((t) => (t.id === id ? { ...t, title: clean } : t))
}

export function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id)
}

export function clearCompleted(tasks) {
  return tasks.filter((t) => !t.done)
}

export function incrementPomodoro(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, pomodoros: t.pomodoros + 1 } : t))
}

export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter((t) => !t.done)
  if (filter === 'done') return tasks.filter((t) => t.done)
  return tasks
}

export function countRemaining(tasks) {
  return tasks.filter((t) => !t.done).length
}

export function listSubjects(tasks) {
  return [...new Set(tasks.map((t) => t.subject).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'vi')
  )
}

export function filterBySubject(tasks, subject) {
  return subject ? tasks.filter((t) => t.subject === subject) : tasks
}

// Bỏ dấu để gõ "doc sach" vẫn tìm ra "Đọc sách".
function fold(text) {
  return text.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function searchTasks(tasks, query) {
  const q = fold(query.trim())
  if (!q) return tasks
  return tasks.filter((t) => fold(t.title).includes(q) || fold(t.subject).includes(q))
}

export function sortTasks(tasks, by) {
  if (by === 'deadline') {
    return [...tasks].sort((a, b) => {
      const x = a.deadline ?? NO_DEADLINE
      const y = b.deadline ?? NO_DEADLINE
      return x < y ? -1 : x > y ? 1 : 0
    })
  }
  if (by === 'priority') {
    return [...tasks].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
  }
  return tasks
}

export function toLocalISODate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatDate(isoDate) {
  const [y, m, d] = isoDate.split('-')
  return `${d}/${m}/${y}`
}

// Trả về 'overdue', 'today', 'upcoming' hoặc null (không có hạn hoặc đã xong).
export function deadlineStatus(task, today) {
  if (!task.deadline || task.done) return null
  if (task.deadline < today) return 'overdue'
  if (task.deadline === today) return 'today'
  return 'upcoming'
}

export function weeklyStats(tasks, now = new Date()) {
  const counts = new Map()
  for (const t of tasks) {
    if (!t.done || !t.completedAt) continue
    const day = toLocalISODate(new Date(t.completedAt))
    counts.set(day, (counts.get(day) ?? 0) + 1)
  }
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i))
    const date = toLocalISODate(day)
    return { date, weekday: day.getDay(), count: counts.get(date) ?? 0 }
  })
}

export function parseTasksJson(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('File không phải JSON hợp lệ.')
  }
  if (!Array.isArray(data)) throw new Error('File phải chứa một danh sách công việc.')
  return data.map((raw, i) => {
    try {
      return normalizeTask(raw)
    } catch (err) {
      throw new Error(`Công việc thứ ${i + 1}: ${err.message}`)
    }
  })
}

// Giữ nguyên việc đang có, chỉ thêm việc có mã chưa tồn tại.
export function mergeTasks(existing, incoming) {
  const seen = new Set(existing.map((t) => t.id))
  const added = []
  for (const t of incoming) {
    if (seen.has(t.id)) continue
    seen.add(t.id)
    added.push(t)
  }
  return [...existing, ...added]
}
