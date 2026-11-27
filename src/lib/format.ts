export function pad(n: number): string {
  return String(n).padStart(2, '0')
}

export function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function parseDateStr(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export function toMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export function fromMinutes(min: number): string {
  const h = Math.floor(min / 60) % 24
  const m = min % 60
  return `${pad(h)}:${pad(m)}`
}

export function addMinutes(t: string, mins: number): string {
  return fromMinutes(toMinutes(t) + mins)
}

export function todayStr(): string {
  return toDateStr(new Date())
}

const longDate = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const longDateWithYear = new Intl.DateTimeFormat('es-AR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const shortDate = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})
const dayLabel = new Intl.DateTimeFormat('es-AR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

export function formatDateLong(s: string): string {
  return longDate.format(parseDateStr(s))
}

export function formatDateLongWithYear(s: string): string {
  return longDateWithYear.format(parseDateStr(s))
}

export function formatDateShort(s: string): string {
  return shortDate.format(parseDateStr(s))
}

export function formatDayLabel(s: string): string {
  return dayLabel.format(parseDateStr(s))
}

export const weekdaysShort = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']

export const priceFmt = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
})

export function formatPrice(n?: number): string {
  if (n == null) return ''
  return priceFmt.format(n)
}

export function formatPhone(digits: string): string {
  const d = digits.replace(/\D/g, '')
  if (d.length === 10) {
    return `${d.slice(0, 3)} ${d.slice(3, 6)}-${d.slice(6)}`
  }
  return digits
}

export function durationLabel(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} h ${m} min` : `${h} h`
}

export function uid(prefix = ''): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}
