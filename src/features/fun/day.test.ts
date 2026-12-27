import { expect, it } from 'vitest'
import { forDay } from './day'
it('установка и гороскоп стабильны в течение дня, зависят от даты и знака', () => {
  const result = forDay('2026-12-27', 'Рыбы')
  expect(forDay('2026-12-27', 'Рыбы')).toEqual(result)
  expect(forDay('2026-12-28', 'Рыбы').prediction).not.toEqual(result.prediction)
  expect(forDay('2026-12-27', 'Овен')).not.toEqual(result)
})
