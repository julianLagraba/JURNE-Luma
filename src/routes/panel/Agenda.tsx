import { useMemo, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useUI } from '../../context/ui'
import {
  addDays,
  formatDateLong,
  parseDateStr,
  toDateStr,
  toMinutes,
  todayStr,
  weekdaysShort,
} from '../../lib/format'
import { getWorkDay } from '../../lib/availability'
import type { Appointment } from '../../lib/types'
import { Button, EmptyState, Segmented, Select, StatusBadge } from '../../components/ui'
import { CalendarDays } from 'lucide-react'

const PX_PER_HOUR = 64

export default function Agenda() {
  const { state } = useStore()
  const { openNewAppointment, openAppointment } = useUI()
  const [date, setDate] = useState(state.business.demoDate || todayStr())
  const [view, setView] = useState<'dia' | 'semana'>('dia')
  const [profFilter, setProfFilter] = useState('')

  const professionals = useMemo(
    () =>
      profFilter
        ? state.professionals.filter((p) => p.id === profFilter)
        : state.professionals,
    [state.professionals, profFilter],
  )

  const dayAppts = useMemo(
    () =>
      state.appointments.filter(
        (a) => a.date === date && (!profFilter || a.professionalId === profFilter),
      ),
    [state.appointments, date, profFilter],
  )

  const summary = useMemo(() => {
    const active = dayAppts.filter((a) => a.status !== 'cancelado')
    return {
      total: active.length,
      confirmados: active.filter((a) => a.status === 'confirmado').length,
      realizados: active.filter((a) => a.status === 'realizado').length,
      noAsistio: active.filter((a) => a.status === 'no_asistio').length,
    }
  }, [dayAppts])

  function moveDay(n: number) {
    setDate(toDateStr(addDays(parseDateStr(date), n)))
  }

  function startOfWeek(d: string): Date {
    const p = parseDateStr(d)
    const day = p.getDay()
    const diff = day === 0 ? -6 : 1 - day
    return addDays(p, diff)
  }

  const weekDays = useMemo(() => {
    const start = startOfWeek(date)
    return Array.from({ length: 7 }, (_, i) => toDateStr(addDays(start, i)))
  }, [date])

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Agenda</h1>
          <div className="page-head__sub">{formatDateLong(date)}</div>
        </div>
        <div className="page-head__actions">
          <Button variant="secondary" size="sm" onClick={() => setDate(todayStr())}>
            Hoy
          </Button>
          <Button variant="secondary" size="sm" onClick={() => moveDay(-1)} aria-label="Día anterior">
            <ChevronLeft size={16} />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => moveDay(1)} aria-label="Día siguiente">
            <ChevronRight size={16} />
          </Button>
          <Button size="sm" onClick={() => openNewAppointment({ date, professionalId: profFilter || undefined })}>
            <Plus size={16} /> Nuevo turno
          </Button>
        </div>
      </div>

      <div className="agenda-head" style={{ marginBottom: 12 }}>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'dia', label: 'Día' },
            { value: 'semana', label: 'Semana' },
          ]}
        />
        <Select
          value={profFilter}
          onChange={(e) => setProfFilter(e.target.value)}
          style={{ width: 220 }}
        >
          <option value="">Todas las profesionales</option>
          {state.professionals.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="agenda-summary">
        <span className="kpi">
          Turnos <b>{summary.total}</b>
        </span>
        <span className="kpi">
          Confirmados <b>{summary.confirmados}</b>
        </span>
        <span className="kpi">
          Realizados <b>{summary.realizados}</b>
        </span>
        {summary.noAsistio > 0 && (
          <span className="kpi">
            No asistió <b>{summary.noAsistio}</b>
          </span>
        )}
      </div>

      {view === 'dia' ? (
        <>
          <DayView
            professionals={professionals}
            date={date}
            appointments={state.appointments}
            onOpen={openAppointment}
            onSlot={(professionalId) => openNewAppointment({ date, professionalId })}
          />
          <MobileDay
            appointments={dayAppts}
            onOpen={openAppointment}
          />
        </>
      ) : (
        <WeekView
          days={weekDays}
          professionals={professionals}
          appointments={state.appointments}
          onOpen={openAppointment}
        />
      )}
    </div>
  )
}

/* ---------- Day view (desktop grid) ---------- */

function DayView({
  professionals,
  date,
  appointments,
  onOpen,
  onSlot,
}: {
  professionals: { id: string; name: string; role: string }[]
  date: string
  appointments: Appointment[]
  onOpen: (id: string) => void
  onSlot: (professionalId: string) => void
}) {
  const { state } = useStore()

  const working = professionals.filter((p) => {
    const full = state.professionals.find((x) => x.id === p.id)
    const wd = full ? getWorkDay(full, date) : undefined
    return wd?.enabled
  })

  let dayStart = 9 * 60
  let dayEnd = 18 * 60
  if (working.length > 0) {
    const starts: number[] = []
    const ends: number[] = []
    for (const p of working) {
      const full = state.professionals.find((x) => x.id === p.id)!
      const wd = getWorkDay(full, date)!
      starts.push(toMinutes(wd.start))
      ends.push(toMinutes(wd.end))
    }
    dayStart = Math.min(...starts)
    dayEnd = Math.max(...ends)
  }

  const height = ((dayEnd - dayStart) / 60) * PX_PER_HOUR
  const hours: number[] = []
  for (let h = dayStart; h <= dayEnd; h += 60) hours.push(h)

  const topOf = (t: string) => ((toMinutes(t) - dayStart) / 60) * PX_PER_HOUR

  return (
    <div
      className="agenda-grid"
      style={{ '--cols': professionals.length } as CSSProperties}
    >
      <div className="agenda-colhead agenda-colhead--time" />
      {professionals.map((p) => (
        <div className="agenda-colhead" key={p.id}>
          {p.name}
          <div className="agenda-colhead__role">{p.role}</div>
        </div>
      ))}

      <div className="agenda-timecol" style={{ height }}>
        {hours.map((h) => (
          <div
            key={h}
            className="agenda-hour"
            style={{ top: ((h - dayStart) / 60) * PX_PER_HOUR }}
          >
            {String(Math.floor(h / 60)).padStart(2, '0')}:00
          </div>
        ))}
      </div>

      {professionals.map((p) => {
        const full = state.professionals.find((x) => x.id === p.id)!
        const wd = getWorkDay(full, date)
        const off = !wd?.enabled
        const appts = appointments.filter(
          (a) => a.professionalId === p.id && a.date === date && a.status !== 'cancelado',
        )
        const blocks = full.blocks.filter((b) => b.date === date)
        return (
          <div key={p.id} className="agenda-col" style={{ height }} onClick={() => onSlot(p.id)}>
            {hours.map((h) => (
              <div
                key={h}
                className="agenda-hour"
                style={{ top: ((h - dayStart) / 60) * PX_PER_HOUR }}
              />
            ))}
            {off ? (
              <div className="agenda-off">Sin atención</div>
            ) : (
              <>
                {blocks.map((b) => (
                  <div
                    key={b.id}
                    className="agenda-block"
                    style={{
                      top: topOf(b.start) + 2,
                      height: Math.max(18, topOf(b.end) - topOf(b.start) - 4),
                    }}
                  >
                    {b.reason || 'Bloqueado'}
                  </div>
                ))}
                {appts.map((a) => (
                  <div
                    key={a.id}
                    className={`agenda-card agenda-card--${a.category} ${
                      a.status === 'realizado' || a.status === 'no_asistio' ? 'agenda-card--done' : ''
                    }`}
                    style={{
                      top: topOf(a.start) + 2,
                      height: Math.max(26, topOf(a.end) - topOf(a.start) - 4),
                    }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpen(a.id)
                    }}
                  >
                    <div className="agenda-card__time">
                      {a.start} · {a.end}
                    </div>
                    <div className="agenda-card__name">{a.clientName}</div>
                    <div className="agenda-card__service">{a.serviceName}</div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ---------- Mobile day list ---------- */

function MobileDay({
  appointments,
  onOpen,
}: {
  appointments: Appointment[]
  onOpen: (id: string) => void
}) {
  const sorted = [...appointments].sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
  if (sorted.length === 0) {
    return (
      <div className="mobile-agenda" style={{ marginTop: 16 }}>
        <EmptyState
          icon={<CalendarDays size={24} />}
          title="Sin turnos este día"
          description="Creá un turno nuevo o reservá desde el portal público."
        />
      </div>
    )
  }
  return (
    <div className="mobile-agenda" style={{ marginTop: 16 }}>
      {sorted.map((a) => (
        <div
          key={a.id}
          className={`mobile-card mobile-card--${a.category} ${
            a.status === 'realizado' || a.status === 'no_asistio' ? 'agenda-card--done' : ''
          }`}
          onClick={() => onOpen(a.id)}
        >
          <div className="mobile-card__row">
            <span className="mobile-card__name">{a.clientName}</span>
            <span style={{ fontWeight: 700, fontSize: 13 }}>{a.start}</span>
          </div>
          <div className="mobile-card__service">
            {a.serviceName} · {a.professionalName}
          </div>
          <div style={{ marginTop: 6 }}>
            <StatusBadge status={a.status} />
          </div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Week view ---------- */

function WeekView({
  days,
  professionals,
  appointments,
  onOpen,
}: {
  days: string[]
  professionals: { id: string; name: string }[]
  appointments: Appointment[]
  onOpen: (id: string) => void
}) {
  const today = todayStr()
  return (
    <div className="week-grid">
      {days.map((d) => {
        const dt = parseDateStr(d)
        const appts = appointments
          .filter(
            (a) =>
              a.date === d &&
              a.status !== 'cancelado' &&
              professionals.some((p) => p.id === a.professionalId),
          )
          .sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
        return (
          <div className="week-col" key={d}>
            <div className={`week-col__head ${d === today ? 'is-today' : ''}`}>
              {weekdaysShort[dt.getDay()]} {dt.getDate()}
            </div>
            {appts.length === 0 ? (
              <p className="small muted" style={{ textAlign: 'center', marginTop: 20 }}>
                Sin turnos
              </p>
            ) : (
              appts.map((a) => (
                <div
                  key={a.id}
                  className={`week-card agenda-card--${a.category}`}
                  onClick={() => onOpen(a.id)}
                >
                  <span className="week-card__time">{a.start}</span>
                  <b>{a.clientName}</b>
                  <span className="muted">{a.serviceName}</span>
                </div>
              ))
            )}
          </div>
        )
      })}
    </div>
  )
}
