import { useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { ageAt, ageLabel, birthdayError, zodiac } from './dates'
import { topics, type Profile } from '../news/rank'
import { Dialog } from '../../Dialog'

type Props = { profile: Profile; today: string; save: (v: Profile) => void; close: () => void }

export function ProfileEditor({ profile, today, save, close }: Props) {
  const [name, setName] = useState(profile.name)
  const [birth, setBirth] = useState(profile.birth)
  const [interests, setInterests] = useState(profile.interests)
  const [submitted, setSubmitted] = useState(false)
  const age = ageAt(birth, today)
  const error = birthdayError(birth, today)
  return (
    <Dialog title="Мой профиль" close={close}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          setSubmitted(true)
          if (!error) {
            save({ name: name.trim(), birth, interests })
            close()
          }
        }}
      >
        <label>
          Имя <span className="muted">(по желанию)</span>
          <input
            value={name}
            maxLength={24}
            placeholder="Как вас зовут?"
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Дата рождения
          <input
            type="date"
            required
            min="1900-01-01"
            max={today}
            value={birth}
            onChange={(e) => setBirth(e.target.value)}
            aria-invalid={!!error && submitted}
          />
        </label>
        {error && (submitted || birth) && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {age !== null && (
          <p className="tint">
            <Sparkles size={17} />
            {ageLabel(age)} · {zodiac(birth)}
          </p>
        )}
        <fieldset>
          <legend>Интересы</legend>
          <div className="chips">
            {topics.map((topic) => {
              const checked = interests.includes(topic)
              return (
                <button
                  key={topic}
                  type="button"
                  aria-pressed={checked}
                  onClick={() =>
                    setInterests(
                      checked ? interests.filter((t) => t !== topic) : [...interests, topic],
                    )
                  }
                >
                  {checked && <Check size={14} />}
                  {topic}
                </button>
              )
            })}
          </div>
        </fieldset>
        <small>
          После сохранения лента обновится сразу. Данные профиля останутся в этом браузере.
        </small>
        <button className="primary">Сохранить профиль</button>
      </form>
    </Dialog>
  )
}
