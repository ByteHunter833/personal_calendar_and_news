import { describe, expect, it } from 'vitest'
import { ageAt, plusDays, zodiac } from './dates'

describe('дата рождения', () => {
  it('считает полные годы до дня рождения, в день и после', () => {
    expect(ageAt('2000-04-12', '2026-04-11')).toBe(25)
    expect(ageAt('2000-04-12', '2026-04-12')).toBe(26)
    expect(ageAt('2000-04-12', '2026-04-13')).toBe(26)
  })
  it('отклоняет пустую, будущую и невозможную дату', () => {
    for (const birth of ['', '2027-01-01', '2025-02-29', '2024-13-12', '2020-04-31'])
      expect(ageAt(birth, '2026-04-12')).toBeNull()
  })
  it('учитывает 29 февраля и переход февраль — март', () => {
    expect(ageAt('2000-02-29', '2025-02-28')).toBe(24)
    expect(ageAt('2000-02-29', '2025-03-01')).toBe(25)
    expect(plusDays('2024-02-29', 1)).toBe('2024-03-01')
  })
  it('меняет знак на границе и замыкает год', () => {
    expect(zodiac('2001-03-20')).toBe('Рыбы')
    expect(zodiac('2001-03-21')).toBe('Овен')
    expect(zodiac('2001-12-22')).toBe('Козерог')
  })
})
