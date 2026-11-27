import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarPlus, Mail, Phone, Plus, Sparkles } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useUI } from '../../context/ui'
import { useToast } from '../../lib/toast'
import { addDays, formatDateShort, formatPhone, parseDateStr, toDateStr } from '../../lib/format'
import {
  Avatar,
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  Progress,
  Select,
  StatusBadge,
} from '../../components/ui'

export default function ClientDetail() {
  const { id } = useParams()
  const { state, addTreatment } = useStore()
  const { openNewAppointment } = useUI()
  const { toast } = useToast()

  const client = state.clients.find((c) => c.id === id)

  const [modalOpen, setModalOpen] = useState(false)
  const [serviceId, setServiceId] = useState('')
  const [total, setTotal] = useState('6')
  const [completed, setCompleted] = useState('0')
  const [interval, setIntervalDays] = useState('30')
  const [lastDate, setLastDate] = useState('')
  const [error, setError] = useState('')

  const treatments = useMemo(
    () =>
      state.treatments
        .filter((t) => t.clientId === id)
        .sort((a, b) => (a.status === 'finalizado' ? 1 : -1)),
    [state.treatments, id],
  )

  const history = useMemo(
    () =>
      state.appointments
        .filter((a) => a.clientId === id)
        .sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start)),
    [state.appointments, id],
  )

  if (!client) {
    return (
      <EmptyState
        icon={<Sparkles size={24} />}
        title="Clienta no encontrada"
        action={
          <Link to="/panel/clientes">
            <Button variant="secondary">Volver a Clientes</Button>
          </Link>
        }
      />
    )
  }

  function saveTreatment() {
    setError('')
    if (!serviceId) return setError('Elegí un servicio.')
    const totalN = Number(total)
    const completedN = Number(completed)
    if (!totalN || totalN < 1) return setError('El total de sesiones debe ser mayor a 0.')
    if (completedN > totalN) return setError('Las sesiones realizadas no pueden superar el total.')
    addTreatment({
      clientId: client!.id,
      serviceId,
      totalSessions: totalN,
      completedSessions: completedN,
      intervalDays: Number(interval) || 30,
      lastSessionDate: lastDate || undefined,
    })
    toast('Tratamiento registrado')
    setModalOpen(false)
    setServiceId('')
    setTotal('6')
    setCompleted('0')
  }

  return (
    <div>
      <Link to="/panel/clientes" className="small muted row" style={{ marginBottom: 16 }}>
        <ArrowLeft size={15} /> Volver a Clientes
      </Link>

      <div className="card" style={{ padding: 20 }}>
        <div className="row" style={{ gap: 16 }}>
          <Avatar name={client.name} />
          <div className="grow">
            <h2 style={{ fontSize: 20 }}>{client.name}</h2>
            <div className="row" style={{ gap: 16, marginTop: 6, flexWrap: 'wrap' }}>
              <span className="small muted row" style={{ gap: 6 }}>
                <Phone size={14} /> {formatPhone(client.phone)}
              </span>
              {client.email && (
                <span className="small muted row" style={{ gap: 6 }}>
                  <Mail size={14} /> {client.email}
                </span>
              )}
            </div>
          </div>
          <Button onClick={() => openNewAppointment({ clientId: client.id })}>
            <CalendarPlus size={16} /> Reservar turno
          </Button>
        </div>
      </div>

      <div className="row" style={{ justifyContent: 'space-between', margin: '24px 0 12px' }}>
        <h3 style={{ fontSize: 16 }}>Tratamientos</h3>
        <Button size="sm" variant="secondary" onClick={() => setModalOpen(true)}>
          <Plus size={14} /> Registrar tratamiento
        </Button>
      </div>

      {treatments.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={24} />}
          title="Sin tratamientos"
          description="Registrá un tratamiento para hacer seguimiento de sus sesiones."
        />
      ) : (
        <div className="stack">
          {treatments.map((t) => {
            const svc = state.services.find((s) => s.id === t.serviceId)
            const suggested = t.lastSessionDate
              ? toDateStr(addDays(parseDateStr(t.lastSessionDate), t.intervalDays))
              : null
            const saldo = Math.max(0, t.totalSessions - t.completedSessions)
            return (
              <div className="card" key={t.id}>
                <div className="row" style={{ gap: 12 }}>
                  <div className="grow">
                    <div style={{ fontWeight: 700 }}>{svc?.name ?? 'Servicio'}</div>
                    <div className="small muted">
                      {t.status === 'finalizado' ? 'Finalizado' : 'Activo'} · cada{' '}
                      {t.intervalDays} días
                    </div>
                  </div>
                  <StatusBadge status={t.status === 'finalizado' ? 'realizado' : 'confirmado'} />
                </div>
                <div className="row" style={{ gap: 10, marginTop: 14 }}>
                  <div style={{ flex: 1 }}>
                    <Progress value={t.completedSessions} max={t.totalSessions} />
                  </div>
                  <span className="small muted nowrap">
                    {t.completedSessions}/{t.totalSessions}
                  </span>
                </div>
                <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <span className="badge badge--facial">Saldo: {saldo} sesiones</span>
                  {suggested && (
                    <span className="badge badge--corporal">
                      Próxima sugerida: {formatDateShort(suggested)}
                    </span>
                  )}
                  {t.status === 'activo' && saldo > 0 && (
                    <span className="spacer" />
                  )}
                  {t.status === 'activo' && saldo > 0 && (
                    <Button size="sm" onClick={() => openNewAppointment({ clientId: client.id, treatmentId: t.id })}>
                      <CalendarPlus size={14} /> Agendar próxima
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <h3 style={{ fontSize: 16, margin: '24px 0 12px' }}>Historial de turnos</h3>
      {history.length === 0 ? (
        <EmptyState icon={<Sparkles size={24} />} title="Sin turnos todavía" />
      ) : (
        <div className="surface" style={{ overflow: 'hidden' }}>
          {history.map((a) => (
            <div className="list-row" key={a.id} style={{ cursor: 'default' }}>
              <div className="list-row__main">
                <div className="list-row__title">
                  {a.serviceName} · {a.professionalName}
                </div>
                <div className="list-row__sub">
                  {formatDateShort(a.date)} · {a.start}
                </div>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <h3 style={{ fontSize: 18, marginBottom: 16 }}>Registrar tratamiento</h3>
        <div className="stack" style={{ gap: 14 }}>
          <Field label="Servicio" required>
            <Select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              <option value="">Seleccioná un servicio…</option>
              {state.services
                .filter((s) => s.active)
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </Select>
          </Field>
          <div className="form-grid">
            <Field label="Total de sesiones">
              <Input type="number" min={1} value={total} onChange={(e) => setTotal(e.target.value)} />
            </Field>
            <Field label="Ya realizadas">
              <Input type="number" min={0} value={completed} onChange={(e) => setCompleted(e.target.value)} />
            </Field>
          </div>
          <div className="form-grid">
            <Field label="Intervalo (días)">
              <Input type="number" min={1} value={interval} onChange={(e) => setIntervalDays(e.target.value)} />
            </Field>
            <Field label="Última sesión">
              <Input type="date" value={lastDate} onChange={(e) => setLastDate(e.target.value)} />
            </Field>
          </div>
          {error && (
            <p className="small" style={{ color: 'var(--danger)', fontWeight: 600 }}>
              {error}
            </p>
          )}
        </div>
        <div className="row" style={{ marginTop: 24, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={saveTreatment}>Registrar</Button>
        </div>
      </Modal>
    </div>
  )
}
