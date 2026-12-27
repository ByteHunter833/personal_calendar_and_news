export function dateKey(d: Date) {
  return [
    String(d.getFullYear()).padStart(4, '0'),
    ...[d.getMonth() + 1, d.getDate()].map((value) => String(value).padStart(2, '0')),
  ].join('-')
}

export function asDate(day: string) {
  return new Date(day + 'T12:00:00')
}

export function plusDays(day: string, delta: number) {
  const date = asDate(day)
  date.setDate(date.getDate() + delta)
  return dateKey(date)
}

export function label(
  day: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' },
) {
  return asDate(day).toLocaleDateString('ru-RU', options)
}

export function birthdayError(birth: string, today: string) {
  if (!birth || !/^\d{4}-\d{2}-\d{2}$/.test(birth) || dateKey(asDate(birth)) !== birth)
    return 'Укажите существующую дату рождения.'
  if (birth > today) return 'Дата рождения не может быть в будущем.'
  if (birth < '1900-01-01') return 'Укажите дату не раньше 1 января 1900 года.'
  return ''
}

export function ageAt(birth: string, today: string) {
  if (birthdayError(birth, today)) return null
  return (
    Number(today.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(today.slice(5) < birth.slice(5))
  )
}

export function ageLabel(age: number) {
  const form = new Intl.PluralRules('ru').select(age)
  return age + ' ' + (form === 'one' ? 'год' : form === 'few' ? 'года' : 'лет')
}

export function zodiac(birth: string) {
  if (!birth) return ''
  const month = Number(birth.slice(5, 7)) - 1
  const signs = [
    'Козерог',
    'Водолей',
    'Рыбы',
    'Овен',
    'Телец',
    'Близнецы',
    'Рак',
    'Лев',
    'Дева',
    'Весы',
    'Скорпион',
    'Стрелец',
  ]
  const cutoff = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22]
  return signs[(month + Number(Number(birth.slice(8)) >= cutoff[month])) % 12]
}
