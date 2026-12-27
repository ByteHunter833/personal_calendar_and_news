import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Newspaper,
  RefreshCw,
  SlidersHorizontal,
  ThumbsDown,
  ThumbsUp,
  RotateCcw,
  FlaskConical,
} from 'lucide-react'
import { offline } from '../../storage'
import demoData from '../../../tests/fixtures/demo.json'
import { Dialog } from '../../Dialog'
import { rankNews, topics, voteFor, weight, type Article, type Profile, type Votes } from './rank'

type Props = {
  profile: Profile
  age: number | null
  edit: () => void
  demo: boolean
  changeMode: (v: boolean) => void
  votes: Votes
  save: (votes: Votes) => void
}
type Feed = { articles: Article[]; failed: string[] }
const examples: Feed = {
  articles: demoData.map((article, i) => ({
    ...article,
    topic: article.topic as Article['topic'],
    source: 'Учебный пример',
    published: demoData.length - i,
  })),
  failed: [],
}
const points = (value: number) => (value > 0 ? '+' + value : String(value))

export function News({ profile, age, edit, demo, changeMode, votes, save }: Props) {
  const [feed, setFeed] = useState<Feed>()
  const [attempt, retry] = useState(0)
  const [more, setMore] = useState(6)
  const [settings, setSettings] = useState(false)
  const [message, notify] = useState('')
  useEffect(() => notify(''), [profile])
  useEffect(() => {
    if (demo) return
    const controller = new AbortController()
    fetch('/api/news', { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json()
        if (!Array.isArray(data.articles) || !Array.isArray(data.failed)) throw new Error()
        if (!controller.signal.aborted) setFeed(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFeed({ articles: [], failed: ['сервер новостей'] })
      })
    return () => controller.abort()
  }, [demo, attempt])

  function refresh(mode: boolean) {
    setFeed(undefined)
    changeMode(mode)
    retry((v) => v + 1)
    setMore(6)
    notify('')
  }
  const data = demo ? examples : feed
  const ranked = rankNews(data?.articles ?? [], profile.interests, age, votes)
  function reactTo(article: Article, value: 1 | -1) {
    const next = voteFor(votes, article, value)
    const action = !next[article.id] ? 'Оценка снята' : value === 1 ? 'Интересно' : 'Неинтересно'
    const position =
      rankNews(data!.articles, profile.interests, age, next).findIndex((a) => a.id === article.id) +
      1
    const before = ranked.findIndex((a) => a.id === article.id) + 1
    notify(
      action +
        ' · ' +
        article.topic +
        ' ' +
        points(weight(votes, article.topic)) +
        ' → ' +
        points(weight(next, article.topic)) +
        ' · Место ' +
        before +
        ' → ' +
        position,
    )
    save(next)
  }
  return (
    <section className="tile news" id="news">
      <div className="row">
        <h2>
          <Newspaper />
          Новости для вас
        </h2>
        <div className="actions">
          {!demo && (
            <button className="icon" aria-label="Обновить новости" onClick={() => refresh(false)}>
              <RefreshCw size={17} />
            </button>
          )}
          <button
            className="icon"
            aria-label="Настроить подборку"
            onClick={() => setSettings(true)}
          >
            <SlidersHorizontal size={19} />
          </button>
        </div>
      </div>
      <div className="chips topics">
        <button onClick={edit} className="pick">
          {profile.interests.length ? 'Изменить интересы' : '+ Выбрать интересы'}
        </button>
        {profile.interests.map((topic) => (
          <span key={topic}>{topic}</span>
        ))}
      </div>
      {demo && (
        <div className="notice">
          <span>
            <FlaskConical size={16} />
            Тестовый режим · вымышленные примеры
          </span>
          {!offline && (
            <button className="text" onClick={() => refresh(false)}>
              К RSS
            </button>
          )}
        </div>
      )}
      {message && (
        <p className="tint" role="status">
          {message}
        </p>
      )}
      {!data && (
        <p role="status" className="loading">
          Загружаем новости…
        </p>
      )}
      {data && data.failed.length > 0 && (
        <div role="alert" className="notice warn">
          <span>Нет ответа от источников — {data.failed.join(', ')}.</span>
          <button className="text" onClick={() => refresh(false)}>
            Повторить
          </button>
        </div>
      )}
      {data && !ranked.length && (
        <div className="empty">
          <Newspaper />
          <h3>
            {data.failed.length ? 'Не удалось получить новости' : 'В ленте пока нет новостей'}
          </h3>
          <p>
            Для проверки подборки можно открыть вымышленные примеры. Их оценки хранятся отдельно.
          </p>
          <button className="secondary" onClick={() => refresh(true)}>
            Открыть тестовый режим
          </button>
          {!data.failed.length && (
            <button className="text" onClick={() => refresh(false)}>
              Повторить
            </button>
          )}
        </div>
      )}
      {ranked.slice(0, more).map((a, i) => (
        <article key={a.id}>
          <div className="meta">
            <span className={'tag t' + topics.indexOf(a.topic)}>{a.topic}</span>
            {a.source}
            {!demo && !!a.published && (
              <time>
                {new Date(a.published).toLocaleString('ru', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </time>
            )}
          </div>
          <h3>
            {a.link ? (
              <a href={a.link} rel="noopener noreferrer" target="_blank">
                {a.title} <ArrowUpRight size={17} />
              </a>
            ) : (
              a.title
            )}
          </h3>
          <div className="ratings">
            <details>
              <summary>
                № {i + 1} · Счёт {points(a.score)} · Почему здесь?
              </summary>
              <p>
                Интересы {points(a.interest)} · Возраст {points(a.profile)} · Оценки темы{' '}
                {points(a.feedback)}. При равных баллах выше свежие материалы.
              </p>
            </details>
            <div className="actions">
              <button aria-pressed={votes[a.id]?.value === 1} onClick={() => reactTo(a, 1)}>
                <ThumbsUp size={15} />
                Интересно
              </button>
              <button aria-pressed={votes[a.id]?.value === -1} onClick={() => reactTo(a, -1)}>
                <ThumbsDown size={15} />
                Неинтересно
              </button>
            </div>
          </div>
        </article>
      ))}
      {more < ranked.length && (
        <button className="add" onClick={() => setMore(more + 6)}>
          Показать ещё
        </button>
      )}
      {settings && (
        <Dialog title="Настройка подборки" close={() => setSettings(false)}>
          <p>
            Выбранная тема получает +3. До 18 лет к науке добавляется 1 балл, с 18 лет — к обществу.
            «Интересно» даёт теме +5, «Неинтересно» −5. Повторный клик снимает оценку.
          </p>
          <h3>Веса по оценкам · {demo ? 'примеры' : 'RSS'}</h3>
          {topics.map((topic) => (
            <div className="row weight" key={topic}>
              {topic}
              <b>{points(weight(votes, topic))}</b>
            </div>
          ))}
          <button
            className="secondary"
            disabled={!Object.keys(votes).length}
            onClick={() => {
              save({})
              notify('Оценки сброшены. Интересы сохранены.')
              setSettings(false)
            }}
          >
            <RotateCcw size={16} />
            Сбросить адаптацию
          </button>
          {!offline && (
            <button
              className="text"
              onClick={() => {
                refresh(!demo)
                setSettings(false)
              }}
            >
              {demo ? 'Загрузить RSS' : 'Открыть тестовый режим'}
            </button>
          )}
        </Dialog>
      )}
    </section>
  )
}
