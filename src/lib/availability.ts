import type { AppState, Professional, Service } from './types'
import { addDays, fromMinutes, parseDateStr, toDateStr, toMinutes } from './format'

export interface Slot {
  start: string
  end: string
}

interface Interval {
  start: number
  end: number
}

function overlap(aS: number, aE: number, bS: number, bE: number): boolean {
  return aS < bE && bS < aE
}

export function getWorkDay(p: Professional, dateStr: string) {
  const wd = parseDateStr(dateStr).getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6
  return p.workDays.find((w) => w.weekday === wd)
}

export function busyIntervals(
  state: AppState,
  professionalId: string,
  dateStr: string,
  excludeId?: string,
): Interval[] {
  const appts = state.appointments
    .filter(
      (a) =>
        a.professionalId === professionalId &&
        a.date === dateStr &&
        a.status === 'confirmado' &&
        a.id !== excludeId,
    )
    .map((a) => ({ start: toMinutes(a.start), end: toMinutes(a.end) }))
  const prof = state.professionals.find((p) => p.id === professionalId)
  const blocks = (prof?.blocks ?? [])
    .filter((b) => b.date === dateStr)
    .map((b) => ({ start: toMinutes(b.start), end: toMinutes(b.end) }))
  return [...appts, ...blocks]
}

export function isAvailable(
  state: AppState,
  service: Service,
  professionalId: string,
  dateStr: string,
  start: string,
  excludeId?: string,
): boolean {
  const prof = state.professionals.find((p) => p.id === professionalId)
  if (!prof) return false
  if (!prof.serviceIds.includes(service.id)) return false
  const wd = getWorkDay(prof, dateStr)
  if (!wd || !wd.enabled) return false
  const s = toMinutes(start)
  const e = s + service.duration
  if (s < toMinutes(wd.start) || e > toMinutes(wd.end)) return false
  const busy = busyIntervals(state, professionalId, dateStr, excludeId)
  return !busy.some((b) => overlap(s, e, b.start, b.end))
}

export function slotsForProfessional(
  state: AppState,
  service: Service,
  prof: Professional,
  dateStr: string,
): Slot[] {
  const wd = getWorkDay(prof, dateStr)
  if (!wd || !wd.enabled || !prof.serviceIds.includes(service.id)) return []
  const busy = busyIntervals(state, prof.id, dateStr)
  const slots: Slot[] = []
  let cursor = toMinutes(wd.start)
  const end = toMinutes(wd.end)
  while (cursor + service.duration <= end) {
    if (!busy.some((b) => overlap(cursor, cursor + service.duration, b.start, b.end))) {
      slots.push({ start: fromMinutes(cursor), end: fromMinutes(cursor + service.duration) })
    }
    cursor += 15
  }
  return slots
}

export function getSlots(
  state: AppState,
  service: Service,
  professionalId: string | null,
  dateStr: string,
): Slot[] {
  const profs = state.professionals.filter((p) =>
    professionalId
      ? p.id === professionalId
      : p.serviceIds.includes(service.id) && p.workDays.some((w) => w.enabled),
  )
  const seen = new Set<string>()
  const slots: Slot[] = []
  for (const p of profs) {
    for (const s of slotsForProfessional(state, service, p, dateStr)) {
      if (!seen.has(s.start)) {
        seen.add(s.start)
        slots.push(s)
      }
    }
  }
  slots.sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
  return slots
}

export function pickProfessional(
  state: AppState,
  service: Service,
  professionalId: string | null,
  dateStr: string,
  start: string,
): string | null {
  if (professionalId) {
    return isAvailable(state, service, professionalId, dateStr, start) ? professionalId : null
  }
  for (const p of state.professionals) {
    if (isAvailable(state, service, p.id, dateStr, start)) return p.id
  }
  return null
}

export function daysWithSlots(
  state: AppState,
  service: Service,
  professionalId: string | null,
  fromDateStr: string,
  count: number,
): string[] {
  const out: string[] = []
  let d = parseDateStr(fromDateStr)
  let guard = 0
  while (out.length < count && guard < 90) {
    const ds = toDateStr(d)
    if (getSlots(state, service, professionalId, ds).length > 0) out.push(ds)
    d = addDays(d, 1)
    guard++
  }
  return out
}
