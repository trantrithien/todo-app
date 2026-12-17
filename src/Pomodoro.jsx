import { useEffect, useState } from 'react'
import { createTimer, formatMs, nextPhase, pauseTimer, remainingMs, startTimer } from './lib/pomodoro'

export default function Pomodoro({ task, onFocusDone }) {
  const [timer, setTimer] = useState(() => createTimer())
  const [now, setNow] = useState(() => Date.now())
  const running = timer.endsAt !== null
  const left = remainingMs(timer, now)

  useEffect(() => {
    if (!running) return
    const tick = setInterval(() => setNow(Date.now()), 500)
    const finish = setTimeout(() => {
      if (timer.phase === 'focus') onFocusDone()
      setTimer(nextPhase(timer))
    }, timer.endsAt - Date.now())
    return () => {
      clearInterval(tick)
      clearTimeout(finish)
    }
  }, [running, timer, onFocusDone])

  function handleStartPause() {
    const t = Date.now()
    setNow(t)
    setTimer(running ? pauseTimer(timer, t) : startTimer(timer, t))
  }

  return (
    <section className="card pomodoro" aria-labelledby="pomodoro-heading">
      <h2 id="pomodoro-heading">Pomodoro</h2>
      <p className={`phase phase-${timer.phase}`}>{timer.phase === 'focus' ? 'Tập trung 25 phút' : 'Nghỉ giải lao'}</p>
      <p className="clock" role="timer" aria-live="off">
        {formatMs(left)}
      </p>
      <p className="muted pomodoro-task">
        {task ? <>Đang làm: {task.title}</> : 'Bấm "Tập trung" ở một công việc để tính phiên cho việc đó.'}
      </p>
      <div className="pomodoro-actions">
        <button type="button" className="primary" onClick={handleStartPause}>
          {running ? 'Tạm dừng' : 'Bắt đầu'}
        </button>
        <button type="button" onClick={() => setTimer(createTimer())}>
          Đặt lại
        </button>
      </div>
    </section>
  )
}
