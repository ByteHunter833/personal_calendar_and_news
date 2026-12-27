import { SaxesParser } from 'saxes'

export const feeds = [
  { name: 'Хабр', url: 'https://habr.com/ru/rss/articles/?fl=ru', topic: 'Технологии' },
  { name: 'N + 1', url: 'https://nplus1.ru/rss', topic: 'Наука' },
  { name: 'Лента.ру', url: 'https://lenta.ru/rss/news', topic: 'Общество' },
  { name: 'Коммерсантъ', url: 'https://www.kommersant.ru/RSS/news.xml', topic: 'Общество' },
]

function topicFor(text, fallback) {
  const rules = [
    [/спорт|футбол|хокке|олимпи|теннис|чемпионат/i, 'Спорт'],
    [/культур|фильм|музе|музык|театр|кино|книг/i, 'Культура'],
    [/туризм|турист|путешеств|авиарейс|курорт/i, 'Путешествия'],
    [/технолог|гаджет|нейросет|смартфон/i, 'Технологии'],
    [/наук|космос|уч[её]ные|исследован/i, 'Наука'],
  ]
  return rules.find(([pattern]) => pattern.test(text))?.[1] ?? fallback
}

export function parseFeed(xml, feed) {
  const parser = new SaxesParser()
  const items = []
  let current
  let depth = 0
  let field
  let channel = false
  let count = 0
  parser.on('doctype', () => {
    throw new Error('DTD не поддерживается')
  })
  parser.on('opentag', ({ name }) => {
    depth++
    if (name === 'channel' && depth === 2) channel = true
    if (name === 'item' && depth === 3 && channel) {
      count++
      current = { title: '', category: '', link: '', pubDate: '' }
    }
    if (current && depth === 4 && Object.hasOwn(current, name)) field = name
  })
  function append(text) {
    if (field) current[field] += text
  }
  parser.on('text', append)
  parser.on('cdata', append)
  parser.on('closetag', ({ name }) => {
    if (depth === 4) field = undefined
    if (name === 'item' && depth === 3 && current) {
      const title = current.title.replace(/\s+/g, ' ').trim()
      const link = current.link.trim()
      if (title && URL.canParse(link) && ['http:', 'https:'].includes(new URL(link).protocol)) {
        items.push({
          title,
          link,
          id: link,
          source: feed.name,
          topic: topicFor(current.category + ' ' + title, feed.topic),
          published: Date.parse(current.pubDate) || 0,
        })
      }
      current = undefined
    }
    depth--
  })
  parser.write(xml).close()
  if (!channel || (count && !items.length)) throw new Error('Некорректный RSS')
  return items.slice(0, 24)
}

async function readSource(feed, request) {
  const response = await request(feed.url, {
    signal: AbortSignal.timeout(7000),
    headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
  })
  if (!response.ok) throw new Error(String(response.status))
  const chunks = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 4_000_000) throw new Error('Слишком большой ответ')
    chunks.push(chunk)
  }
  const bytes = Buffer.concat(chunks)
  const encoding = /encoding=["']windows-1251/i.test(bytes.toString('ascii', 0, 150))
    ? 'windows-1251'
    : 'utf-8'
  return parseFeed(new TextDecoder(encoding).decode(bytes), feed)
}

export async function loadNews(request = fetch) {
  const results = await Promise.allSettled(feeds.map((feed) => readSource(feed, request)))
  const items = new Map()
  const failed = []
  results.forEach((result, i) => {
    if (result.status === 'rejected') failed.push(feeds[i].name)
    else for (const article of result.value) items.set(article.id, article)
  })
  return { articles: [...items.values()], failed }
}

export async function newsHandler(req, res) {
  if (req.method !== 'GET') return res.writeHead(405).end()
  const result = await loadNews()
  res.writeHead(result.failed.length === feeds.length ? 503 : 200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(result))
}
