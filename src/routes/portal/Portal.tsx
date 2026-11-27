import { useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock,
  Sparkles,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import { useToast } from '../../lib/toast'
import { getSlots } from '../../lib/availability'
import {
  addDays,
  durationLabel,
  formatDateLong,
  formatDayLabel,
  formatPrice,
  toDateStr,
  todayStr,
} from '../../lib/format'
import type { Appointment } from '../../lib/types'
import { Button, Field, Input } from '../../components/ui'

export default function Portal() {
  const { treatmentId } = useParams()
  const { state, addAppointment } = useStore()
  const { toast } = useToast()

  const treatment = treatmentId
    ? state.treatments.find((t) => t.id === treatmentId)
    : undefined
  const treatmentService = treatment
    ? state.services.find((s) => s.id === treatment.serviceId)
    : undefined
  const treatmentHasNext = treatment?.nextAppointmentId
    ? state.appointments.some(
        (a) => a.id === treatment.nextAppointmentId && a.status === 'confirmado',
      )
    : false

  const [step, setStep] = useState(treatment && treatment.status === 'activo' ? 2 : 1)
  const [serviceId, setServiceId] = useState(treatmentService?.id ?? '')
  const [professionalId, setProfessionalId] = useState('')
  const [date, setDate] = useState('')
  const [start, setStart] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [created, setCreated] = useState<Appointment | null>(null)

  const service = state.services.find((s) => s.id === serviceId)
  const serviceOptions = useMemo(
    () => state.services.filter((s) => s.active && s.visible),
    [state.services],
  )
  const professionalOptions = useMemo(
    () => state.professionals.filter((p) => !service || p.serviceIds.includes(service.id)),
    [state.professionals, service],
  )

  const dayOptions = useMemo(() => {
    const today = new Date()
    return Array.from({ length: 10 }, (_, i) => {
      const d = toDateStr(addDays(today, i))
      const count = service ? getSlots(state, service, professionalId || null, d).length : 0
      return { date: d, count }
    })
  }, [state, service, professionalId])

  const slots = useMemo(() => {
    if (!service || !date) return []
    return getSlots(state, service, professionalId || null, date)
  }, [state, service, professionalId, date])

  const locked = !!treatment && !!treatmentService

  // Invalid / exhausted session link handling
  if (treatmentId) {
    if (!treatment || !treatmentService) {
      return (
        <PortalFrame>
          <ResultCard
            icon={<AlertCircle size={26} />}
            title="Este enlace no está disponible"
            message="El tratamiento no existe en este navegador. Probá abrir el enlace en el navegador donde se creó, o reservá desde el portal."
            action={
              <Link to="/portal" className="btn btn--primary">
                Ir al portal
              </Link>
            }
          />
        </PortalFrame>
      )
    }
    if (treatment.status === 'finalizado') {
      return (
        <PortalFrame>
          <ResultCard
            icon={<Check size={26} />}
            title="Tratamiento finalizado"
            message="Este tratamiento ya no tiene sesiones pendientes."
            action={
              <Link to="/portal" className="btn btn--primary">
                Ir al portal
              </Link>
            }
          />
        </PortalFrame>
      )
    }
    if (treatmentHasNext) {
      return (
        <PortalFrame>
          <ResultCard
            icon={<CalendarDays size={26} />}
            title="Ya tenés una próxima sesión agendada"
            message="Este enlace ya no admite una reserva nueva porque el tratamiento tiene una sesión confirmada."
            action={
              <Link to="/portal" className="btn btn--primary">
                Ir al portal
              </Link>
            }
          />
        </PortalFrame>
      )
    }
  }

  function confirm() {
    setError('')
    if (!name.trim()) return setError('Ingresá tu nombre.')
    if (!phone.trim()) return setError('Ingresá tu teléfono.')
    if (!service) return setError('Elegí un servicio.')
    if (!date || !start) return setError('Elegí fecha y horario.')
    try {
      const appt = addAppointment({
        clientName: name,
        clientPhone: phone,
        clientEmail: email || undefined,
        createClient: true,
        serviceId: service.id,
        professionalId: professionalId || null,
        date,
        start,
        treatmentId: treatment?.id,
      })
      setCreated(appt)
      setStep(4)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo confirmar la reserva.')
      setStep(2)
    }
  }

  const assignedName = created
    ? created.professionalName
    : professionalId
      ? state.professionals.find((p) => p.id === professionalId)?.name ?? 'Cualquier profesional'
      : 'Cualquier profesional disponible'

  return (
    <PortalFrame>
      <div className="stepper">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`stepper__dot ${i <= step ? 'stepper__dot--active' : ''}`} />
        ))}
      </div>

      {step === 1 && (
        <div className="stack" style={{ gap: 12 }}>
          <h2 style={{ fontSize: 22, fontFamily: 'var(--font-brand)' }}>Elegí un servicio</h2>
          {serviceOptions.map((s) => (
            <button
              key={s.id}
              className={`option-card ${serviceId === s.id ? 'option-card--active' : ''}`}
              onClick={() => {
                setServiceId(s.id)
                setProfessionalId('')
                setDate('')
                setStart('')
                setStep(2)
              }}
            >
              <div
                className="option-card__icon"
                style={{ background: `var(--${s.category === 'depilacion' ? 'rose' : s.category === 'facial' ? 'lavender' : 'ice'})` }}
              >
                <Sparkles size={20} />
              </div>
              <div className="option-card__main">
                <div className="option-card__title">{s.name}</div>
                {s.description && <div className="option-card__sub">{s.description}</div>}
                <div className="option-card__sub" style={{ marginTop: 2 }}>
                  {durationLabel(s.duration)}
                  {s.price != null ? ` · ${formatPrice(s.price)}` : ''}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {step === 2 && service && (
        <div className="stack" style={{ gap: 16 }}>
          <h2 style={{ fontSize: 22, fontFamily: 'var(--font-brand)' }}>Profesional y horario</h2>

          <div className="stack" style={{ gap: 8 }}>
            <button
              className={`option-card ${professionalId === '' ? 'option-card--active' : ''}`}
              onClick={() => {
                setProfessionalId('')
                setDate('')
                setStart('')
              }}
            >
              <div className="option-card__icon" style={{ background: 'var(--lavender-soft)' }}>
                <Sparkles size={20} />
              </div>
              <div className="option-card__main">
                <div className="option-card__title">Cualquier profesional disponible</div>
                <div className="option-card__sub">Te asignamos la primera que esté libre.</div>
              </div>
            </button>
            {professionalOptions.map((p) => (
              <button
                key={p.id}
                className={`option-card ${professionalId === p.id ? 'option-card--active' : ''}`}
                onClick={() => {
                  setProfessionalId(p.id)
                  setDate('')
                  setStart('')
                }}
              >
                <div className="option-card__icon" style={{ background: 'var(--ice)' }}>
                  <Sparkles size={20} />
                </div>
                <div className="option-card__main">
                  <div className="option-card__title">{p.name}</div>
                  <div className="option-card__sub">{p.role}</div>
                </div>
              </button>
            ))}
          </div>

          <div>
            <div className="section-title">Fecha</div>
            <div className="day-row">
              {dayOptions.map((d) => (
                <button
                  key={d.date}
                  className={`day-chip ${date === d.date ? 'day-chip--active' : ''}`}
                  disabled={d.count === 0}
                  style={d.count === 0 ? { opacity: 0.4, cursor: 'not-allowed' } : undefined}
                  onClick={() => {
                    setDate(d.date)
                    setStart('')
                  }}
                >
                  <div className="day-chip__dow">
                    {d.date === todayStr() ? 'Hoy' : formatDayLabel(d.date).split(' ')[0]}
                  </div>
                  <div className="day-chip__num">{Number(d.date.slice(8, 10))}</div>
                  <div style={{ fontSize: 10, opacity: 0.7 }}>{d.count} disp.</div>
                </button>
              ))}
            </div>
          </div>

          {date && (
            <div>
              <div className="section-title">
                Horarios · {formatDayLabel(date)}
              </div>
              {slots.length === 0 ? (
                <p className="small muted">No hay horarios disponibles para esa fecha.</p>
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
            </div>
          )}

          <Button disabled={!date || !start} onClick={() => setStep(3)} style={{ marginTop: 8 }}>
            Continuar <ArrowRight size={16} />
          </Button>
        </div>
      )}

      {step === 3 && service && (
        <div className="stack" style={{ gap: 16 }}>
          <h2 style={{ fontSize: 22, fontFamily: 'var(--font-brand)' }}>Tus datos</h2>
          <div className="card" style={{ background: 'var(--lavender-soft)' }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>{service.name}</div>
            <div className="small muted row" style={{ gap: 6 }}>
              <Clock size={14} /> {formatDateLong(date)} · {start}
            </div>
            <div className="small muted row" style={{ gap: 6, marginTop: 4 }}>
              <Sparkles size={14} /> {assignedName}
            </div>
          </div>

          <Field label="Nombre y apellido" required>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" />
          </Field>
          <Field label="Teléfono" required>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="351 555 0000" inputMode="tel" />
          </Field>
          <Field label="Correo (opcional)">
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@mail.com" type="email" />
          </Field>

          {error && (
            <div className="card" style={{ background: 'var(--danger-soft)', borderColor: '#ecd0d0' }}>
              <p className="small" style={{ color: 'var(--danger)', fontWeight: 600 }}>
                {error}
              </p>
            </div>
          )}

          <div className="row" style={{ gap: 10 }}>
            <Button variant="secondary" onClick={() => setStep(2)} style={{ flex: 1 }}>
              <ArrowLeft size={16} /> Volver
            </Button>
            <Button onClick={confirm} style={{ flex: 1 }}>
              Confirmar reserva
            </Button>
          </div>
        </div>
      )}

      {step === 4 && created && (
        <ResultCard
          icon={<Check size={26} />}
          title="¡Turno agendado!"
          message={`${created.serviceName} · ${formatDateLong(created.date)} a las ${created.start} con ${created.professionalName}.`}
          action={
            <Link to="/portal" className="btn btn--primary">
              Hacer otra reserva
            </Link>
          }
        />
      )}
    </PortalFrame>
  )
}

function PortalFrame({ children }: { children: ReactNode }) {
  const { state } = useStore()
  return (
    <div className="holo" style={{ minHeight: '100vh' }}>
      <div className="portal-shell">
        <div className="portal-head">
          <div className="portal-head__mark">L</div>
          <div>
            <div className="portal-head__name">{state.business.name}</div>
            <div className="portal-head__city">{state.business.city} · Reservas online</div>
          </div>
        </div>
        {children}
      </div>
    </div>
  )
}

function ResultCard({
  icon,
  title,
  message,
  action,
}: {
  icon: ReactNode
  title: string
  message: string
  action?: ReactNode
}) {
  return (
    <div className="surface" style={{ padding: 'var(--space-7)', textAlign: 'center' }}>
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          background: 'var(--lavender-soft)',
          color: 'var(--violet)',
          display: 'grid',
          placeItems: 'center',
          margin: '0 auto 16px',
        }}
      >
        {icon}
      </div>
      <h2 style={{ fontSize: 22, fontFamily: 'var(--font-brand)' }}>{title}</h2>
      <p className="muted" style={{ margin: '12px 0 24px', fontSize: 15 }}>
        {message}
      </p>
      {action}
    </div>
  )
}
