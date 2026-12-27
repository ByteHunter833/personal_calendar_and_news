import { useEffect, useState } from 'react'
import type { Habit } from './features/calendar/habits'
import type { Draws } from './features/fun/day'
import type { Profile, Votes } from './features/news/rank'
import { dateKey, asDate } from './features/profile/dates'

export const offline = document.documentElement.hasAttribute('data-offline')
const storageKey = offline ? 'orbita.demo.v1' : 'orbita.v1'

export type Data = {
  profile: Profile
  habits: Habit[]
  draws: Draws
  selected: string
  demo: boolean
  demoVotes: Votes
  votes: Votes
}

export function useDashboard(today: string) {
  const [storageError, setError] = useState(false)
  const [data, setData] = useState<Data>(() => {
    const initial: Data = {
      profile: { name: '', birth: '', interests: [] },
      habits: [],
      draws: {},
      selected: today,
      demo: offline,
      demoVotes: {},
      votes: {},
    }
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return initial
      const saved = JSON.parse(raw)
      if (saved.today !== today || dateKey(asDate(saved.selected)) !== saved.selected)
        saved.selected = today
      return { ...initial, ...saved }
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ ...data, today }))
      setError(false)
    } catch {
      setError(true)
    }
  }, [data, today])
  function update(partial: Partial<Data>) {
    setData((current) => ({ ...current, ...partial }))
  }
  return { data, update, storageError }
}
