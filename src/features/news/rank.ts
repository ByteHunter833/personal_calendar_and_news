export const topics = [
  'Наука',
  'Технологии',
  'Культура',
  'Спорт',
  'Путешествия',
  'Общество',
] as const
export type Topic = (typeof topics)[number]
export type Article = {
  id: string
  topic: Topic
  source: string
  title: string
  published: number
  link?: string
}
export type Votes = Record<string, { topic: Topic; value: 1 | -1 }>
export type Profile = { birth: string; name: string; interests: Topic[] }

export function voteFor(votes: Votes, article: Article, value: 1 | -1) {
  const next = { ...votes }
  if (votes[article.id]?.value === value) delete next[article.id]
  else next[article.id] = { topic: article.topic, value }
  return next
}

export function weight(votes: Votes, topic: Topic) {
  return Object.values(votes).reduce(
    (sum, vote) => sum + (vote.topic === topic ? vote.value * 5 : 0),
    0,
  )
}

export function rankNews(
  articles: Article[],
  interests: Topic[],
  age: number | null,
  votes: Votes,
) {
  const boost = age === null ? undefined : age < 18 ? 'Наука' : 'Общество'
  return articles
    .map((article) => {
      const interest = interests.includes(article.topic) ? 3 : 0
      const profile = boost === article.topic ? 1 : 0
      const feedback = weight(votes, article.topic)
      return { ...article, interest, profile, feedback, score: interest + profile + feedback }
    })
    .sort((a, b) => b.score - a.score || b.published - a.published || a.id.localeCompare(b.id))
}
