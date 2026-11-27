import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarPlus, Link2, MessageCircle, Search, ListChecks } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useUI } from '../../context/ui'
import { useToast } from '../../lib/toast'
import { addDays, formatDateShort, parseDateStr, toDateStr, todayStr } from '../../lib/format'
import { sessionUrl, useCopy, whatsappUrl } from '../../lib/copy'
import type { Treatment } from '../../lib/types'
import { Avatar, Button, EmptyState, Input, Progress } from '../../components/ui'

type FilterKey = 'para_contactar' | 'sin_turno' | 'con_turno'

const filters: { key: FilterKey; label: string }[] = [
  { key: 'para_contactar', label: 'Para contactar' },
  { key: 'sin_turno', label: 'Sin turno' },
  { key: 'con_turno', label: 'Con turno' },
]

interface Row {
  treatment: Treatment
  suggested: string | null
  overdue: boolean
  hasNext: boolean
  nextDate: string | null
}

export default function ProximasSesiones() {
  const { state } = useStore()
  const { openNewAppointment } = useUI()
  const { toast } = useToast()
  const copy = useCopy()
  const [filter, setFilter] = useState<FilterKey>('para_contactar')
  const [query, setQuery] = useState('')

  const rows = useMemo<Row[]>(() => {
    const today = todayStr()
    return state.treatments
      .filter((t) => t.status === 'activo' && t.completedSessions < t.totalSessions)
      .map((t) => {
        const suggested = t.lastSessionDate
          ? toDateStr(addDays(parseDateStr(t.lastSessionDate), t.intervalDays))
          : null
        const nextAppt = t.nextAppointmentId
          ? state.appointments.find((a) => a.id === t.nextAppointmentId && a.status === 'confirmado')
          : undefined
        const hasNext = !!nextAppt
        return {
          treatment: t,
          suggested,
          overdue: !!suggested && suggested <= today,
          hasNext,
          nextDate: nextAppt?.date ?? null,
        }
      })
  }, [state.treatments, state.appointments])

  const grouped = useMemo(() => {
    const out: Record<FilterKey, Row[]> = {
      para_contactar: [],
      sin_turno: [],
      con_turno: [],
    }
    for (const r of rows) {
      if (r.hasNext) out.con_turno.push(r)
      else if (r.overdue) out.para_contactar.push(r)
      else out.sin_turno.push(r)
    }
    return out
  }, [rows])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return grouped[filter].filter((r) => {
      const client = state.clients.find((c) => c.id === r.treatment.clientId)
      if (!q) return true
      return (client?.name ?? '').toLowerCase().includes(q)
    })
  }, [grouped, filter, query, state.clients])

  function schedule(r: Row) {
    openNewAppointment({ treatmentId: r.treatment.id })
  }

  function wa(r: Row) {
    const client = state.clients.find((c) => c.id === r.treatment.clientId)
    if (!client?.phone) {
      toast('La clienta no tiene teléfono cargado', 'error')
      return
    }
    const service = state.services.find((s) => s.id === r.treatment.serviceId)
    const text = `Hola ${client.name.split(' ')[0]}, te escribimos de ${state.business.name}. Ya podés agendar tu próxima sesión de ${service?.name ?? 'tu tratamiento'}.`
    window.open(whatsappUrl(client.phone, text), '_blank', 'noopener')
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Próximas sesiones</h1>
          <div className="page-head__sub">Seguimiento de tratamientos activos.</div>
        </div>
      </div>

      <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {filters.map((f) => (
          <button
            key={f.key}
            className={`chip ${filter === f.key ? 'chip--active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label} <span style={{ opacity: 0.7 }}>{grouped[f.key].length}</span>
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 360, marginBottom: 20 }}>
        <div style={{ position: 'relative' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar clienta…"
            style={{ paddingLeft: 36 }}
            aria-label="Buscar clienta"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<ListChecks size={24} />}
          title={query ? 'Sin resultados' : 'No hay tratamientos en esta lista'}
          description={
            query
              ? 'Probá con otro nombre.'
              : 'Cuando una clienta necesite agendar su próxima sesión, va a aparecer acá.'
          }
        />
      ) : (
        <div className="surface" style={{ overflow: 'hidden' }}>
          {visible.map((r) => {
            const client = state.clients.find((c) => c.id === r.treatment.clientId)
            const service = state.services.find((s) => s.id === r.treatment.serviceId)
            const nextAppt = r.nextDate
              ? state.appointments.find((a) => a.id === r.treatment.nextAppointmentId)
              : undefined
            return (
              <div className="list-row" key={r.treatment.id} style={{ cursor: 'default', alignItems: 'flex-start' }}>
                <Avatar name={client?.name ?? '?'} />
                <div className="list-row__main">
                  <Link
                    to={`/panel/clientes/${client?.id}`}
                    className="list-row__title"
                    style={{ display: 'inline-block' }}
                  >
                    {client?.name}
                  </Link>
                  <div className="list-row__sub">{service?.name}</div>
                  <div className="row" style={{ marginTop: 10, gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      <Progress
                        value={r.treatment.completedSessions}
                        max={r.treatment.totalSessions}
                      />
                    </div>
                    <span className="small muted nowrap">
                      {r.treatment.completedSessions}/{r.treatment.totalSessions}
                    </span>
                  </div>
                  <div className="row" style={{ marginTop: 8, gap: 8, flexWrap: 'wrap' }}>
                    {r.suggested && (
                      <span className={`badge ${r.overdue ? 'badge--no_asistio' : 'badge--facial'}`}>
                        {r.overdue ? 'Atrasada' : 'Sugerida'}: {formatDateShort(r.suggested)}
                      </span>
                    )}
                    {r.hasNext && nextAppt && (
                      <span className="badge badge--confirmado">
                        Próximo turno: {formatDateShort(nextAppt.date)} {nextAppt.start}
                      </span>
                    )}
                  </div>
                </div>
                <div className="row" style={{ gap: 6, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  {!r.hasNext && (
                    <>
                      <Button size="sm" onClick={() => schedule(r)}>
                        <CalendarPlus size={14} /> Agendar
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => copy(sessionUrl(r.treatment.id))}>
                        <Link2 size={14} /> Enlace
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => wa(r)}>
                        <MessageCircle size={14} /> WhatsApp
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
