import { useRef, useState } from 'react'
import { formatDate, PRIORITY_LABELS } from './lib/todo'

const DEADLINE_BADGE = { overdue: 'Quá hạn', today: 'Hạn hôm nay' }

export default function TaskItem({ task, deadlineState, focused, onToggle, onDelete, onRename, onFocus }) {
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  // Chặn lưu thêm lần nữa khi ô sửa bị gỡ sau Enter hoặc Esc.
  const closed = useRef(false)

  function startEdit() {
    closed.current = false
    setError('')
    setEditing(true)
  }

  function save(value) {
    if (closed.current) return
    try {
      onRename(value)
      closed.current = true
      setEditing(false)
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      save(event.currentTarget.value)
    } else if (event.key === 'Escape') {
      closed.current = true
      setEditing(false)
      setError('')
    }
  }

  const classes = ['task', `priority-${task.priority}`]
  if (task.done) classes.push('is-done')

  return (
    <li className={classes.join(' ')}>
      <input type="checkbox" aria-label={task.title} checked={task.done} onChange={onToggle} />
      <div className="task-body">
        {editing ? (
          <input
            className="edit"
            aria-label="Tên mới"
            defaultValue={task.title}
            autoFocus
            onKeyDown={handleKeyDown}
            onBlur={(event) => save(event.currentTarget.value)}
          />
        ) : (
          <span className="task-title" onDoubleClick={startEdit} title="Bấm đúp để sửa">
            {task.title}
          </span>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="meta">
          {task.priority !== 'medium' && (
            <span className={`chip chip-${task.priority}`}>Ưu tiên {PRIORITY_LABELS[task.priority].toLowerCase()}</span>
          )}
          {task.subject && <span className="chip">{task.subject}</span>}
          {task.deadline && <span className="due">Hạn {formatDate(task.deadline)}</span>}
          {DEADLINE_BADGE[deadlineState] && (
            <span className={`badge badge-${deadlineState}`}>{DEADLINE_BADGE[deadlineState]}</span>
          )}
          {task.pomodoros > 0 && <span className="chip">🍅 {task.pomodoros} phiên</span>}
        </div>
      </div>
      <div className="actions">
        <button type="button" aria-pressed={focused} onClick={onFocus}>
          Tập trung
        </button>
        <button type="button" onClick={startEdit}>
          Sửa
        </button>
        <button type="button" className="danger" onClick={onDelete}>
          Xóa
        </button>
      </div>
    </li>
  )
}
