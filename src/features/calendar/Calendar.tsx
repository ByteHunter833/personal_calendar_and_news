import { ChevronLeft, ChevronRight } from 'lucide-react'
import { asDate, dateKey, plusDays, label } from '../profile/dates'
import type { Habit } from './habits'

type Props = { selected: string; today: string; select: (day: string) => void; habits: Habit[] }

export function Calendar({ selected, today, select, habits }: Props) {
  const first = selected.slice(0, 8) + '01'
  const start = plusDays(first, -((asDate(first).getDay() + 6) % 7))
  const last = asDate(first)
  last.setMonth(last.getMonth() + 1, 0)
  const offset = (asDate(first).getDay() + 6) % 7
  const cells = 7 * Math.ceil((last.getDate() + offset) / 7)
  function move(delta: number) {
    const d = asDate(first)
    d.setMonth(d.getMonth() + delta + 1, 0)
    d.setDate(Math.min(d.getDate(), asDate(selected).getDate()))
    select(dateKey(d))
  }
  return (
    <section className="tile calendar" aria-label="Календарь">
      <div className="row">
        <h2 className="capitalize">
          {label(first, { month: 'long' })} {first.slice(0, 4)}
        </h2>
        <div className="actions">
          <button
            className="icon"
            aria-label="Предыдущий месяц"
            disabled={first === '1900-01-01'}
            onClick={() => move(-1)}
          >
            <ChevronLeft />
          </button>
          <button
            className="icon"
            aria-label="Следующий месяц"
            disabled={first === '9999-12-01'}
            onClick={() => move(1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="days">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((name) => (
          <small key={name}>{name}</small>
        ))}
        {Array.from({ length: cells }, (_, i) => {
          if (first === '9999-12-01' && i >= offset + last.getDate()) return <span key={i} />
          const day = plusDays(start, i)
          const marked = habits.some((h) => h.dates.includes(day))
          const outside = i < offset || i >= offset + last.getDate()
          return (
            <button
              key={day}
              data-day={day}
              className={(outside ? 'outside ' : '') + (marked ? 'marked' : '')}
              aria-label={
                label(day, { day: 'numeric', month: 'long', year: 'numeric' }) +
                (marked ? ', есть отметки' : '')
              }
              aria-current={day === today ? 'date' : undefined}
              aria-pressed={day === selected}
              disabled={outside && (first === '1900-01-01' || first === '9999-12-01')}
              onClick={() => select(day)}
            >
              {asDate(day).getDate()}
            </button>
          )
        })}
      </div>
      <small className="legend">Есть выполненные привычки</small>
    </section>
  )
}
