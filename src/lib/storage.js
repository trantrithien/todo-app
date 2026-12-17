import { normalizeTask } from './todo'

const KEY = 'todos'

// Phần 1 cố ý chưa xử lý lỗi: Phần mở rộng A dùng chỗ này để tạo lỗi thật.
export function loadTasks() {
  return JSON.parse(localStorage.getItem(KEY) ?? '[]').map(normalizeTask)
}

export function saveTasks(tasks) {
  localStorage.setItem(KEY, JSON.stringify(tasks))
}
