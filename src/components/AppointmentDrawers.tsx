import { useMemo, useState, type ReactNode } from 'react'
import {
  CalendarDays,
  Check,
  Clock,
  Link2,
  CalendarPlus,
  UserPlus,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { useUI } from '../context/ui'
import { useToast } from '../lib/toast'
import { getSlots } from '../lib/availability'
import {
  addDays,
  formatDayLabel,
  formatDateLong,
  todayStr,
  toDateStr,
  durationLabel,
} from '../lib/format'
import { sessionUrl, useCopy } from '../lib/copy'
import type { Appointment } from '../lib/types'
import {
  Avatar,
  Button,
  ConfirmDialog,
  Drawer,
  Field,
  Input,
  Progress,
  Select,
  StatusBadge,
} from './ui'

/* ================= Appointment form ================= */

interface FormProps {
  onClose: () => void
  initial?: {
    clientId?: string
    clientName?: string
    serviceId?: string
    professionalId?: string | null
    date?: string
    treatmentId?: string
  }
  reschedule?: Appointment
}

function AppointmentFormInner({ onClose, initial, reschedule }: FormProps) {
  const { state, addAppointment, reschedule: doReschedule } = useStore()
  const { toast } = useToast()

  const lockedTreatment = initial?.treatmentId
    ? state.treatments.find((t) => t.id === initial.treatmentId)
    : undefined

  const [clientMode, setClientMode] = useState<'existing' | 'new'>(
    reschedule ? 'existing' : 'existing',
  )
  const [clientId, setClientId] = useState<string>(
    reschedule?.clientId ?? initial?.clientId ?? lockedTreatment?.clientId ?? '',
  )
  const [clientName, setClientName] = useState(initial?.clientName ?? '')
  const [clientPhone, setClientPhone] = useState('')
  const [serviceId, setServiceId] = useState<string>(
    reschedule?.serviceId ?? initial?.serviceId ?? lockedTreatment?.serviceId ?? '',
  )
  const [professionalId, setProfessionalId] = useState<string>(
    reschedule?.professionalId ?? initial?.professionalId ?? '',
  )
  const [date, setDate] = useState<string>(
    reschedule?.date ?? initial?.date ?? todayStr(),
  )
  const [start, setStart] = useState<string>(reschedule?.start ?? '')
  const [treatmentId, setTreatmentId] = useState<string>(
    reschedule?.treatmentId ?? initial?.treatmentId ?? '',
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const service = state.services.find((s) => s.id === serviceId)
  const selectedClient = state.clients.find((c) => c.id === clientId)
  const clientTreatmentOptions = useMemo(
    () =>
      state.treatments.filter(
        (t) =>
          t.clientId === clientId &&
          t.status === 'activo' &&
          t.completedSessions < t.totalSessions,
      ),
    [state.treatments, clientId],
  )
  const professionalOptions = useMemo(
    () => state.professionals.filter((p) => !service || p.serviceIds.includes(service.id)),
    [state.professionals, service],
  )

  const slots = useMemo(() => {
    if (!service) return []
    return getSlots(state, service, professionalId || null, date)
  }, [state, service, professionalId, date])

  const dayChips = useMemo(() => {
    const today = new Date()
    return Array.from({ length: 7 }, (_, i) => toDateStr(addDays(today, i)))
  }, [])

  const canSave =
    (lockedTreatment || (clientMode === 'existing' ? !!clientId : !!clientName.trim())) &&
    !!serviceId &&
    !!date &&
    !!start

  function resetAfterService(nextServiceId: string) {
    setServiceId(nextServiceId)
    const svc = state.services.find((s) => s.id === nextServiceId)
    if (svc && professionalId && !svc.professionalIds.includes(professionalId)) {
      setProfessionalId('')
    }
    setStart('')
    setError('')
  }

  async function handleSubmit() {
    setSaving(true)
    setError('')
    try {
      if (reschedule) {
        const profId = professionalId || reschedule.professionalId
        doReschedule(reschedule.id, { date, start, professionalId: profId })
        toast('Turno reprogramado')
      } else {
        addAppointment({
          clientId: clientMode === 'existing' ? clientId || undefined : undefined,
          clientName,
          clientPhone,
          serviceId,
          professionalId: professionalId || null,
          date,
          start,
          treatmentId: treatmentId || undefined,
          createClient: clientMode === 'new',
        })
        toast('Turno confirmado')
      }
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar el turno.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Drawer
      open
      onClose={onClose}
      title={reschedule ? 'Reprogramar turno' : 'Nuevo turno'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button className="grow" disabled={!canSave || saving} onClick={handleSubmit}>
            {reschedule ? 'Guardar cambios' : 'Confirmar turno'}
          </Button>
        </>
      }
    >
      <div className="stack" style={{ gap: 20 }}>
        {lockedTreatment && (
          <div className="card" style={{ background: 'var(--lavender-soft)' }}>
            <div className="row">
              <Link2 size={16} style={{ color: 'var(--violet)' }} />
              <span className="small" style={{ fontWeight: 600 }}>
                Próxima sesión del tratamiento de{' '}
                {state.clients.find((c) => c.id === lockedTreatment.clientId)?.name}
              </span>
            </div>
          </div>
        )}

        {reschedule && (
          <div className="card" style={{ background: 'var(--lavender-soft)' }}>
            <div className="small" style={{ fontWeight: 600 }}>
              {reschedule.clientName} · {reschedule.serviceName}
            </div>
            <p className="small muted" style={{ marginTop: 4 }}>
              Elegí un nuevo horario, profesional o fecha.
            </p>
          </div>
        )}

        {!lockedTreatment && !reschedule && (
          <>
            <div className="segmented">
              <button
                className={`segmented__item ${clientMode === 'existing' ? 'segmented__item--active' : ''}`}
                onClick={() => setClientMode('existing')}
              >
                Clienta existente
              </button>
              <button
                className={`segmented__item ${clientMode === 'new' ? 'segmented__item--active' : ''}`}
                onClick={() => setClientMode('new')}
              >
                Nueva clienta
              </button>
            </div>

            {clientMode === 'existing' ? (
              <Field label="Clienta" required>
                <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                  <option value="">Seleccioná una clienta…</option>
                  {state.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : (
              <>
                <Field label="Nombre y apellido" required>
                  <Input
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ej. Juana Pérez"
                  />
                </Field>
                <Field label="Teléfono">
                  <Input
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="351 555 0000"
                    inputMode="tel"
                  />
                </Field>
              </>
            )}
          </>
        )}

        <Field label="Servicio" required>
          <Select
            value={serviceId}
            disabled={!!lockedTreatment || !!reschedule}
            onChange={(e) => resetAfterService(e.target.value)}
          >
            <option value="">Seleccioná un servicio…</option>
            {state.services
              .filter((s) => s.active)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} · {durationLabel(s.duration)}
                </option>
              ))}
          </Select>
        </Field>

        {!lockedTreatment && (
          <Field label="Profesional">
            <Select
              value={professionalId}
              onChange={(e) => {
                setProfessionalId(e.target.value)
                setStart('')
              }}
            >
              {!reschedule && <option value="">Cualquier profesional disponible</option>}
              {professionalOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
        )}

        <Field label="Fecha" required>
          <div className="day-row">
            {dayChips.map((d) => (
              <button
                key={d}
                className={`day-chip ${date === d ? 'day-chip--active' : ''}`}
                onClick={() => {
                  setDate(d)
                  setStart('')
                }}
              >
                <div className="day-chip__dow">
                  {d === todayStr() ? 'Hoy' : formatDayLabel(d).split(' ')[0]}
                </div>
                <div className="day-chip__num">{Number(d.slice(8, 10))}</div>
              </button>
            ))}
          </div>
        </Field>

        {service && (
          <Field
            label="Horario disponible"
            hint={slots.length === 0 ? 'No hay horarios libres para ese día.' : undefined}
            required
          >
            {slots.length === 0 ? (
              <p className="small muted">Sin disponibilidad para esta fecha. Probá otro día.</p>
            ) : (
              <div className="slot-grid">
                {slots.map((s) => (
                  <button
                    key={s.start}
                    className={`slot ${start === s.start ? 'slot--active' : ''}`}
                    onClick={() => setStart(s.start)}
                  >
                    {s.start}
                  </button>
                ))}
              </div>
            )}
          </Field>
        )}

        {!lockedTreatment && clientId && clientTreatmentOptions.length > 0 && (
          <Field label="Vincular a tratamiento (opcional)">
            <Select
              value={treatmentId}
              onChange={(e) => setTreatmentId(e.target.value)}
            >
              <option value="">Sin tratamiento</option>
              {clientTreatmentOptions.map((t) => {
                const svc = state.services.find((s) => s.id === t.serviceId)
                return (
                  <option key={t.id} value={t.id}>
                    {svc?.name} · {t.completedSessions}/{t.totalSessions} sesiones
                  </option>
                )
              })}
            </Select>
          </Field>
        )}

        {lockedTreatment && treatmentId && (
          <div className="card">
            <div className="small" style={{ fontWeight: 600, marginBottom: 8 }}>
              {state.services.find((s) => s.id === lockedTreatment.serviceId)?.name}
            </div>
            <Progress
              value={lockedTreatment.completedSessions}
              max={lockedTreatment.totalSessions}
            />
            <p className="small muted" style={{ marginTop: 8 }}>
              {lockedTreatment.completedSessions} de {lockedTreatment.totalSessions} sesiones
              realizadas
            </p>
          </div>
        )}

        {error && (
          <div
            className="card"
            style={{ background: 'var(--danger-soft)', borderColor: '#ecd0d0' }}
          >
            <p className="small" style={{ color: 'var(--danger)', fontWeight: 600 }}>
              {error}
            </p>
          </div>
        )}
      </div>
    </Drawer>
  )
}

export function AppointmentFormDrawer() {
  const { newOpen, newInitial, rescheduleId, closeNewAppointment } = useUI()
  const { state } = useStore()
  if (!newOpen) return null
  const reschedule = rescheduleId
    ? state.appointments.find((a) => a.id === rescheduleId)
    : undefined
  return (
    <AppointmentFormInner
      onClose={closeNewAppointment}
      initial={newInitial ?? undefined}
      reschedule={reschedule}
    />
  )
}

/* ================= Appointment detail ================= */

export function AppointmentDetailDrawer() {
  const { detailId, closeAppointment, openNewAppointment, openReschedule } = useUI()
  const { state, completeAppointment, cancelAppointment, markNoShow } = useStore()
  const { toast } = useToast()
  const copy = useCopy()
  const [confirmCancel, setConfirmCancel] = useState(false)

  const appt = detailId ? state.appointments.find((a) => a.id === detailId) : undefined
  const treatment = appt?.treatmentId
    ? state.treatments.find((t) => t.id === appt.treatmentId)
    : undefined

  if (!appt) return null

  const remaining = treatment ? treatment.totalSessions - treatment.completedSessions : 0
  const hasNext = treatment?.nextAppointmentId
    ? state.appointments.some(
        (a) => a.id === treatment.nextAppointmentId && a.status === 'confirmado',
      )
    : false

  function handleComplete() {
    completeAppointment(appt!.id)
    toast('Sesión marcada como realizada')
  }

  function handleNoShow() {
    markNoShow(appt!.id)
    toast('Asistencia registrada', 'info')
  }

  function handleCancel() {
    cancelAppointment(appt!.id)
    setConfirmCancel(false)
    toast('Turno cancelado')
    closeAppointment()
  }

  function scheduleNext() {
    openNewAppointment({ treatmentId: treatment!.id })
  }

  return (
    <>
      <Drawer
        open
        onClose={closeAppointment}
        title="Detalle del turno"
        footer={
          appt.status === 'confirmado' ? (
            <>
              <Button variant="secondary" onClick={() => setConfirmCancel(true)}>
                Cancelar turno
              </Button>
              <Button className="grow" variant="violet" onClick={handleComplete}>
                <Check size={16} /> Marcar realizado
              </Button>
            </>
          ) : appt.status === 'realizado' && treatment && remaining > 0 && !hasNext ? (
            <>
              <Button variant="secondary" onClick={() => copy(sessionUrl(treatment.id))}>
                <Link2 size={16} /> Compartir enlace
              </Button>
              <Button className="grow" onClick={scheduleNext}>
                <CalendarPlus size={16} /> Agendar próxima
              </Button>
            </>
          ) : undefined
        }
      >
        <div className="stack" style={{ gap: 20 }}>
          <div className="row">
            <Avatar name={appt.clientName} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>{appt.clientName}</div>
              <div className="small muted">
                {state.clients.find((c) => c.id === appt.clientId)?.phone
                  ? state.clients.find((c) => c.id === appt.clientId)?.phone
                  : 'Sin teléfono'}
              </div>
            </div>
            <span className="spacer" />
            <StatusBadge status={appt.status} />
          </div>

          <div className="card stack" style={{ gap: 12 }}>
            <DetailRow icon={<CalendarDays size={16} />} label="Fecha" value={formatDateLong(appt.date)} />
            <DetailRow icon={<Clock size={16} />} label="Horario" value={`${appt.start} – ${appt.end}`} />
            <DetailRow icon={<span style={{ fontSize: 15 }}>✦</span>} label="Servicio" value={appt.serviceName} />
            <DetailRow icon={<UserPlus size={16} />} label="Profesional" value={appt.professionalName} />
          </div>

          {treatment && (
            <div className="card">
              <div className="small" style={{ fontWeight: 700, marginBottom: 10 }}>
                Tratamiento activo
              </div>
              <Progress value={treatment.completedSessions} max={treatment.totalSessions} />
              <p className="small muted" style={{ marginTop: 8 }}>
                {treatment.completedSessions} de {treatment.totalSessions} sesiones realizadas
              </p>
            </div>
          )}

          {appt.status === 'confirmado' && (
            <div className="row" style={{ gap: 8 }}>
              <Button
                variant="secondary"
                size="sm"
                style={{ flex: 1 }}
                onClick={() => {
                  closeAppointment()
                  openReschedule(appt.id)
                }}
              >
                Reprogramar
              </Button>
              <Button variant="ghost" size="sm" style={{ flex: 1 }} onClick={handleNoShow}>
                Marcar inasistencia
              </Button>
            </div>
          )}

          {appt.status === 'realizado' && treatment && remaining > 0 && hasNext && (
            <p className="small muted">
              Ya tiene una próxima sesión agendada. Podés reprogramarla desde la agenda.
            </p>
          )}
        </div>
      </Drawer>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancelar turno"
        message="El horario se liberará y, si es la próxima sesión de un tratamiento, volverá a aparecer en el seguimiento."
        confirmLabel="Cancelar turno"
        onConfirm={handleCancel}
        onClose={() => setConfirmCancel(false)}
      />
    </>
  )
}

function DetailRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="row" style={{ gap: 10 }}>
      <span style={{ color: 'var(--violet)', display: 'grid', placeItems: 'center' }}>{icon}</span>
      <div>
        <div className="small muted">{label}</div>
        <div style={{ fontWeight: 600 }}>{value}</div>
      </div>
    </div>
  )
}
