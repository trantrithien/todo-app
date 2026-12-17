import { formatDate, weeklyStats } from './lib/todo'

const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

export default function WeeklyStats({ tasks }) {
  const days = weeklyStats(tasks)
  const max = Math.max(1, ...days.map((d) => d.count))
  const total = days.reduce((sum, d) => sum + d.count, 0)

  return (
    <section className="card" aria-labelledby="stats-heading">
      <h2 id="stats-heading">7 ngày qua</h2>
      <p className="muted">Đã hoàn thành {total} việc</p>
      <ol className="week">
        {days.map((d) => (
          <li key={d.date} aria-label={`${WEEKDAYS[d.weekday]} ${formatDate(d.date)}: ${d.count} việc`}>
            <span className="bar-count" aria-hidden="true">{d.count}</span>
            <span className="bar-track" aria-hidden="true">
              <span className="bar" style={{ height: `${(d.count / max) * 100}%` }} />
            </span>
            <span className="bar-day" aria-hidden="true">{WEEKDAYS[d.weekday]}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
