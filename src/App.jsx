import { useCallback, useEffect, useState } from 'react'
import {
  MAX_TITLE_LENGTH,
  clearCompleted,
  countRemaining,
  createTask,
  deadlineStatus,
  filterBySubject,
  filterTasks,
  incrementPomodoro,
  listSubjects,
  mergeTasks,
  parseTasksJson,
  removeTask,
  renameTask,
  searchTasks,
  sortTasks,
  toLocalISODate,
  toggleTask,
} from './lib/todo'
import { loadTasks, saveTasks } from './lib/storage'
import TaskItem from './TaskItem'
import Pomodoro from './Pomodoro'
import WeeklyStats from './WeeklyStats'

const FILTERS = [
  ['all', 'Tất cả'],
  ['active', 'Chưa xong'],
  ['done', 'Đã xong'],
]
const MAX_IMPORT_BYTES = 1_000_000

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [title, setTitle] = useState('')
  const [deadline, setDeadline] = useState('')
  const [subject, setSubject] = useState('')
  const [priority, setPriority] = useState('medium')
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('')
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('created')
  const [focusId, setFocusId] = useState(null)
  const [notice, setNotice] = useState('')

  useEffect(() => saveTasks(tasks), [tasks])

  const today = toLocalISODate()
  const subjects = listSubjects(tasks)
  const activeSubject = subjects.includes(subjectFilter) ? subjectFilter : ''
  const visible = sortTasks(searchTasks(filterBySubject(filterTasks(tasks, filter), activeSubject), query), sortBy)
  const doneCount = tasks.length - countRemaining(tasks)
  const focusTask = tasks.find((t) => t.id === focusId)
  const titleLength = title.trim().length

  const handleFocusDone = useCallback(() => {
    if (focusId) setTasks((current) => incrementPomodoro(current, focusId))
  }, [focusId])

  function handleToggle(task) {
    setTasks(toggleTask(tasks, task.id))
  }

  function handleDelete(task) {
    setTasks(removeTask(tasks, task.id))
  }

  function handleFilter(value) {
    setFilter(value)
  }

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const task = createTask(title, { deadline, subject, priority })
      setTasks([...tasks, task])
      setTitle('')
      setDeadline('')
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleClearCompleted() {
    if (!window.confirm(`Xóa ${doneCount} việc đã hoàn thành? Không thể hoàn tác.`)) return
    setTasks(clearCompleted(tasks))
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `cong-viec-${today}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  async function handleImport(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    if (file.size > MAX_IMPORT_BYTES) {
      setNotice('File quá lớn, tối đa 1 MB.')
      return
    }
    try {
      const incoming = parseTasksJson(await file.text())
      const added = mergeTasks(tasks, incoming).length - tasks.length
      setTasks((current) => mergeTasks(current, incoming))
      setNotice(`Đã nhập ${added} việc mới.`)
    } catch (err) {
      setNotice(`Không nhập được. ${err.message}`)
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Danh sách công việc</h1>
        <p className="muted">Việc học và việc làm, gọn trong một trang.</p>
      </header>

      <div className="layout">
        <main className="card">
          <form className="add-form" onSubmit={handleSubmit} noValidate>
            <div className="add-row">
              <div className="field grow">
                <label htmlFor="title">Tên công việc</label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  placeholder="Ví dụ: Ôn tập chương 3"
                  aria-describedby="title-count"
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <button type="submit" className="primary">
                Thêm
              </button>
            </div>
            <p id="title-count" className={titleLength > MAX_TITLE_LENGTH ? 'counter over' : 'counter'}>
              {titleLength}/{MAX_TITLE_LENGTH} ký tự
            </p>
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
            <div className="add-details">
              <div className="field">
                <label htmlFor="deadline">Hạn chót</label>
                <input id="deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="subject">Môn học</label>
                <input
                  id="subject"
                  type="text"
                  list="subject-options"
                  placeholder="Ví dụ: IE104"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
                <datalist id="subject-options">
                  {subjects.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
              <div className="field">
                <label htmlFor="priority">Ưu tiên</label>
                <select id="priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="high">Cao</option>
                  <option value="medium">Trung bình</option>
                  <option value="low">Thấp</option>
                </select>
              </div>
            </div>
          </form>

          <div className="toolbar">
            <div className="field search">
              <label htmlFor="search">Tìm kiếm</label>
              <input
                id="search"
                type="search"
                placeholder="Tên việc hoặc môn học"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="segmented" role="group" aria-label="Trạng thái">
              {FILTERS.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={filter === value} onClick={() => handleFilter(value)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="subject-filter">Lọc theo môn</label>
              <select id="subject-filter" value={activeSubject} onChange={(e) => setSubjectFilter(e.target.value)}>
                <option value="">Tất cả môn</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="sort">Sắp xếp</label>
              <select id="sort" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="created">Thứ tự thêm</option>
                <option value="deadline">Hạn chót gần nhất</option>
                <option value="priority">Ưu tiên cao trước</option>
              </select>
            </div>
          </div>

          {visible.length > 0 ? (
            <ul className="task-list">
              {visible.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  deadlineState={deadlineStatus(task, today)}
                  focused={task.id === focusId}
                  onToggle={() => handleToggle(task)}
                  onDelete={() => handleDelete(task)}
                  onRename={(value) => setTasks(renameTask(tasks, task.id, value))}
                  onFocus={() => setFocusId(task.id === focusId ? null : task.id)}
                />
              ))}
            </ul>
          ) : (
            <p className="empty">
              {tasks.length === 0 ? 'Chưa có việc nào. Thêm việc đầu tiên ở ô phía trên.' : 'Không có việc nào khớp bộ lọc.'}
            </p>
          )}

          <footer className="list-footer">
            <p>Còn {countRemaining(tasks)} việc</p>
            <button type="button" disabled={doneCount === 0} onClick={handleClearCompleted}>
              Dọn việc hoàn thành
            </button>
          </footer>
        </main>

        <aside className="sidebar">
          <Pomodoro key={focusId ?? 'none'} task={focusTask} onFocusDone={handleFocusDone} />
          <WeeklyStats tasks={tasks} />
          <section className="card" aria-labelledby="backup-heading">
            <h2 id="backup-heading">Sao lưu</h2>
            <p className="muted">Xuất danh sách ra file JSON để cất giữ hoặc chuyển sang máy khác. Khi nhập, việc đã có sẽ được giữ nguyên.</p>
            <div className="backup-actions">
              <button type="button" disabled={tasks.length === 0} onClick={handleExport}>
                Xuất file JSON
              </button>
              <label className="button-like">
                Nhập từ file JSON
                <input type="file" accept="application/json,.json" className="visually-hidden" onChange={handleImport} />
              </label>
            </div>
            <p role="status" className="notice">
              {notice}
            </p>
          </section>
        </aside>
      </div>
    </div>
  )
}
