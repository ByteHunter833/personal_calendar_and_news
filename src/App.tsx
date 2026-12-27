import { useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  UserRound,
  ListChecks,
  Sparkles,
} from 'lucide-react'
import { Calendar } from './features/calendar/Calendar'
import { Habits } from './features/calendar/Habits'
import { Entertainment } from './features/fun/Entertainment'
import { News } from './features/news/News'
import { ProfileEditor } from './features/profile/ProfileEditor'
import { ageAt, ageLabel, label, dateKey, plusDays, zodiac } from './features/profile/dates'
import { useDashboard } from './storage'

export function App() {
  const today = dateKey(new Date())
  const { data, update, storageError } = useDashboard(today)
  const { profile, selected, habits, draws, demo } = data
  const [editing, setEditing] = useState(false)
  const edit = () => setEditing(true)
  const select = (day: string) => update({ selected: day })
  const age = ageAt(profile.birth, today)
  const sign = zodiac(profile.birth)
  const voteKey = demo ? 'demoVotes' : 'votes'
  return (
    <>
      <header id="top">
        <div className="wrap bar">
          <a href="#top" className="brand">
            <img src="/orbita.svg" alt="" />
            Орбита
          </a>
          <nav>
            <a href="#top">
              <CalendarDays />
              Мой день
            </a>
            <a href="#habits">
              <ListChecks />
              Привычки
            </a>
            <a href="#fun">
              <Sparkles />
              Развлечения
            </a>
            <a href="#news">
              <Newspaper />
              Новости
            </a>
          </nav>
          <button className="profile" onClick={edit} aria-label="Мой профиль">
            <span className="avatar">
              {profile.name ? profile.name[0].toUpperCase() : <UserRound size={19} />}
            </span>
            <span>
              <b>{profile.name || 'Мой профиль'}</b>
              <small>{age === null ? 'Настроить' : ageLabel(age) + ' · ' + sign}</small>
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </header>
      <main className="wrap">
        {storageError && (
          <p className="error" role="alert">
            Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера.
          </p>
        )}
        <div className="date-row">
          <h1>
            {label(selected)}
            {selected.slice(0, 4) !== today.slice(0, 4) && ' ' + selected.slice(0, 4)}
            <span>{label(selected, { weekday: 'long' })}</span>
          </h1>
          <div className="actions">
            <button
              className="icon"
              disabled={selected === '1900-01-01'}
              onClick={() => select(plusDays(selected, -1))}
              aria-label="Предыдущий день"
            >
              <ChevronLeft />
            </button>
            <button
              className="icon"
              disabled={selected === '9999-12-31'}
              onClick={() => select(plusDays(selected, 1))}
              aria-label="Следующий день"
            >
              <ChevronRight />
            </button>
            <button className="today" onClick={() => select(today)} disabled={today === selected}>
              Сегодня
            </button>
          </div>
        </div>
        <div className="dashboard">
          <aside>
            <Calendar {...{ today, selected, select, habits }} />
            <Habits {...{ selected, select, habits }} save={(habits) => update({ habits })} />
          </aside>
          <div className="right">
            <Entertainment
              day={selected}
              {...{ sign, edit, draws }}
              save={(draws) => update({ draws })}
            />
            <News
              {...{ profile, age, edit, demo }}
              changeMode={(demo) => update({ demo })}
              votes={data[voteKey]}
              save={(votes) => update({ [voteKey]: votes })}
            />
          </div>
        </div>
      </main>
      {editing && (
        <ProfileEditor
          {...{ profile, today }}
          save={(profile) => update({ profile })}
          close={() => setEditing(false)}
        />
      )}
    </>
  )
}
