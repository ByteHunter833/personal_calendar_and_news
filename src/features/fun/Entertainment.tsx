import { useState } from 'react'
import { ArrowUpRight, Sparkles, Dices } from 'lucide-react'
import { Dialog } from '../../Dialog'
import { label } from '../profile/dates'
import { forDay, cards, type Draws } from './day'

const pictures: Record<string, string> = {
  moon: '/moon.svg',
  tarot: '/tarot.svg',
  dice: '/dice.svg',
}

type Props = {
  day: string
  sign: string
  edit: () => void
  draws: Draws
  save: (draws: Draws) => void
}

export function Entertainment({ day, sign, edit, draws, save }: Props) {
  const [active, setActive] = useState('')
  const { intention, prediction } = forDay(day, sign)
  const { card, dice } = draws[day] ?? {}
  const tiles = [
    ['moon', 'Гороскоп', sign || 'Узнать прогноз'],
    ['tarot', 'Карта Таро', card === undefined ? 'Вытянуть карту' : cards[card][0]],
    ['dice', 'Кубик', dice ? 'Выпало ' + dice : 'Бросить кубик'],
  ]
  const close = () => setActive('')
  function roll(key: 'card' | 'dice') {
    const value =
      key === 'card' ? Math.floor(Math.random() * cards.length) : 1 + Math.floor(Math.random() * 6)
    save({ ...draws, [day]: { ...draws[day], [key]: value } })
  }
  return (
    <section id="fun" aria-label="Развлечения">
      <div className="landscape">
        <strong>
          <Sparkles size={17} />
          Установка дня
        </strong>
        <p>{intention}</p>
        <small>Развлечения · {label(day)}</small>
      </div>
      <div className="fun-grid">
        {tiles.map(([key, title, subtitle]) => (
          <button key={key} className={'fun ' + key} onClick={() => setActive(key)}>
            <img src={pictures[key]} alt="" />
            <span>
              <b>{title}</b>
              <small>{subtitle}</small>
            </span>
            <ArrowUpRight size={17} />
          </button>
        ))}
      </div>
      {active && (
        <Dialog title={tiles.find((t) => t[0] === active)![1]} close={close}>
          <div className="result">
            <small>Развлечение · {label(day)}</small>
            <img src={pictures[active]} alt="" />
            {active === 'moon' &&
              (sign ? (
                <>
                  <h3>{sign}</h3>
                  <p>{prediction}</p>
                </>
              ) : (
                <>
                  <p>
                    Укажите дату рождения в профиле, чтобы увидеть прогноз по своему знаку зодиака.
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      close()
                      edit()
                    }}
                  >
                    Заполнить профиль
                  </button>
                </>
              ))}
            {active === 'tarot' && (
              <>
                {card !== undefined && (
                  <div aria-live="polite">
                    <h3>{cards[card][0]}</h3>
                    <p>{cards[card][1]}</p>
                  </div>
                )}
                <button className="primary" onClick={() => roll('card')}>
                  {card === undefined ? 'Вытянуть карту' : 'Вытянуть ещё раз'}
                </button>
              </>
            )}
            {active === 'dice' && (
              <>
                {dice && <h3 aria-live="polite">Выпало {dice}</h3>}
                <button className="primary" onClick={() => roll('dice')}>
                  <Dices size={18} />
                  {dice ? 'Бросить ещё раз' : 'Бросить кубик'}
                </button>
              </>
            )}
            {active !== 'moon' && (
              <small>Можно повторять. За этот день сохранится последний результат.</small>
            )}
          </div>
        </Dialog>
      )}
    </section>
  )
}
