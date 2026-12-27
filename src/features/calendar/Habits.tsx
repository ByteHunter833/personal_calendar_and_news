import { useState } from 'react'
import { Check, History, Plus, ListChecks, Trash2 } from 'lucide-react'
import { Dialog } from '../../Dialog'
import { label } from '../profile/dates'
import { markDay, type Habit } from './habits'

type Props = {
  selected: string
  habits: Habit[]
  save: (habits: Habit[]) => void
  select: (day: string) => void
}

export function Habits({ selected, habits, save, select }: Props) {
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [history, setHistory] = useState(false)
  const [remove, setRemove] = useState('')
  const done = habits.filter((h) => h.dates.includes(selected)).length
  return (
    <section className="tile" id="habits">
      <div className="row">
        <h2>
          <ListChecks />
          Привычки
        </h2>
        <button className="text" onClick={() => setHistory(true)}>
          <History size={16} />
          История
        </button>
      </div>
      <div className="row progress-label">
        <span>{label(selected)}</span>
        <span>
          {done} из {habits.length}
        </span>
      </div>
      <progress value={done} max={habits.length || 1} aria-label="Выполненные привычки" />
      {!habits.length && (
        <p className="hint">
          Добавьте первую привычку и отмечайте дни, когда её удалось выполнить.
        </p>
      )}
      {habits.map((h) => (
        <button
          key={h.id}
          className="habit"
          aria-pressed={h.dates.includes(selected)}
          onClick={() => save(markDay(habits, h.id, selected))}
        >
          <span className="checkbox">{h.dates.includes(selected) && <Check size={15} />}</span>
          {h.title}
        </button>
      ))}
      <button className="add" onClick={() => setAdding(true)}>
        <Plus size={18} />
        Добавить привычку
      </button>
      {adding && (
        <Dialog title="Новая привычка" close={() => setAdding(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!title.trim()) return
              save([
                ...habits,
                {
                  id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
                  title: title.trim(),
                  dates: [],
                },
              ])
              setAdding(false)
              setTitle('')
            }}
          >
            <label>
              Название
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={60}
                placeholder="Например, читать 20 минут"
              />
            </label>
            <button disabled={!title.trim()} className="primary">
              Добавить
            </button>
          </form>
        </Dialog>
      )}
      {history && (
        <Dialog
          title="История привычек"
          close={() => {
            setHistory(false)
            setRemove('')
          }}
        >
          {!habits.length && <p>Пока нет привычек.</p>}
          {habits.map((h) => (
            <div key={h.id} className="history">
              <div className="row">
                <strong>{h.title}</strong>
                <button
                  className="icon"
                  aria-label={'Удалить ' + h.title}
                  onClick={() => setRemove(h.id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              {remove === h.id && (
                <p className="error">
                  Удалить вместе с историей?{' '}
                  <button
                    className="text"
                    onClick={() => save(habits.filter((v) => v.id !== h.id))}
                  >
                    Удалить
                  </button>{' '}
                  <button onClick={() => setRemove('')}>Отмена</button>
                </p>
              )}
              {!h.dates.length && <small>Пока нет отметок</small>}
              <div className="chips">
                {h.dates.toReversed().map((day) => (
                  <button
                    key={day}
                    onClick={() => {
                      select(day)
                      setHistory(false)
                      setRemove('')
                    }}
                  >
                    {label(day, { day: 'numeric', month: 'short', year: 'numeric' })}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Dialog>
      )}
    </section>
  )
}
