import { describe, it, expect } from 'vitest'
import { BREAK_MS, FOCUS_MS, createTimer, formatMs, nextPhase, pauseTimer, remainingMs, startTimer } from './pomodoro'

describe('pomodoro', () => {
  it('bắt đầu với 25 phút tập trung, chưa chạy', () => {
    const t = createTimer()
    expect(t).toMatchObject({ phase: 'focus', endsAt: null })
    expect(remainingMs(t, 0)).toBe(FOCUS_MS)
  })
  it('đếm theo thời điểm kết thúc, tạm dừng giữ phần còn lại', () => {
    const running = startTimer(createTimer(), 1000)
    expect(remainingMs(running, 1000 + 60_000)).toBe(FOCUS_MS - 60_000)
    const paused = pauseTimer(running, 1000 + 60_000)
    expect(paused.endsAt).toBeNull()
    expect(remainingMs(paused, 999_999_999)).toBe(FOCUS_MS - 60_000)
    expect(remainingMs(startTimer(paused, 5000), 5000)).toBe(FOCUS_MS - 60_000)
  })
  it('không xuống dưới 0 và bấm bắt đầu hai lần không làm lệch giờ', () => {
    const running = startTimer(createTimer(), 0)
    expect(startTimer(running, 50_000)).toBe(running)
    expect(remainingMs(running, FOCUS_MS + 10_000)).toBe(0)
  })
  it('xen kẽ tập trung và nghỉ 5 phút', () => {
    const rest = nextPhase(createTimer())
    expect(rest.phase).toBe('break')
    expect(rest.leftMs).toBe(BREAK_MS)
    expect(nextPhase(rest).phase).toBe('focus')
  })
  it('hiển thị phút:giây, làm tròn lên giây', () => {
    expect(formatMs(FOCUS_MS)).toBe('25:00')
    expect(formatMs(61_500)).toBe('01:02')
    expect(formatMs(0)).toBe('00:00')
  })
})
