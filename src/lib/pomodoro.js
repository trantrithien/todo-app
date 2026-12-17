export const FOCUS_MS = 25 * 60 * 1000
export const BREAK_MS = 5 * 60 * 1000

// Lưu thời điểm kết thúc thay vì đếm lùi từng giây, để đồng hồ không bị trôi khi tab chạy nền.
export function createTimer(phase = 'focus') {
  return { phase, endsAt: null, leftMs: phase === 'focus' ? FOCUS_MS : BREAK_MS }
}

export function startTimer(timer, now) {
  return timer.endsAt ? timer : { ...timer, endsAt: now + timer.leftMs }
}

export function pauseTimer(timer, now) {
  return timer.endsAt ? { ...timer, endsAt: null, leftMs: Math.max(0, timer.endsAt - now) } : timer
}

export function remainingMs(timer, now) {
  return timer.endsAt ? Math.max(0, timer.endsAt - now) : timer.leftMs
}

export function nextPhase(timer) {
  return createTimer(timer.phase === 'focus' ? 'break' : 'focus')
}

export function formatMs(ms) {
  const total = Math.ceil(ms / 1000)
  const minutes = String(Math.floor(total / 60)).padStart(2, '0')
  const seconds = String(total % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}
