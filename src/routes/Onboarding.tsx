import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Copy, ExternalLink, Check } from 'lucide-react'
import { Button, Field, Input, Select } from '../components/ui'
import { useStore } from '../lib/store'
import { portalUrl, useCopy } from '../lib/copy'
import type { ServiceCategory, WorkDay } from '../lib/types'

const steps = ['Centro', 'Servicio', 'Profesional', 'Enlace']

function defaultWorkDays(start: string, end: string, satEnd: string): WorkDay[] {
  const days: WorkDay[] = []
  for (let i = 0; i <= 6; i++) {
    if (i === 0) {
      days.push({ weekday: 0, enabled: false, start, end })
    } else {
      const sat = i === 6
      days.push({ weekday: i as WorkDay['weekday'], enabled: true, start, end: sat ? satEnd : end })
    }
  }
  return days
}

export default function Onboarding() {
  const navigate = useNavigate()
  const { updateBusiness, addService, addProfessional } = useStore()
  const copy = useCopy()

  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [city, setCity] = useState('Córdoba')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')

  const [svcName, setSvcName] = useState('')
  const [svcCategory, setSvcCategory] = useState<ServiceCategory>('facial')
  const [svcDuration, setSvcDuration] = useState('60')
  const [svcPrice, setSvcPrice] = useState('')

  const [profName, setProfName] = useState('')
  const [profRole, setProfRole] = useState('Cosmetóloga')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('18:00')
  const [satEnd, setSatEnd] = useState('14:00')
  const [createdServiceId, setCreatedServiceId] = useState<string | null>(null)
  const [error, setError] = useState('')

  function next() {
    setError('')
    if (step === 0) {
      if (!name.trim()) return setError('Ingresá el nombre del centro.')
      updateBusiness({ name: name.trim(), city, address, phone, initialized: true })
    }
    if (step === 1) {
      if (!svcName.trim()) return setError('Ingresá el nombre del servicio.')
      const svc = addService({
        name: svcName.trim(),
        description: '',
        category: svcCategory,
        duration: Number(svcDuration) || 60,
        price: svcPrice ? Number(svcPrice) : undefined,
        professionalIds: [],
        visible: true,
        active: true,
      })
      setCreatedServiceId(svc.id)
    }
    if (step === 2) {
      if (!profName.trim()) return setError('Ingresá el nombre de la profesional.')
      addProfessional({
        name: profName.trim(),
        role: profRole,
        serviceIds: createdServiceId ? [createdServiceId] : [],
        workDays: defaultWorkDays(startTime, endTime, satEnd),
      })
    }
    setStep(step + 1)
  }

  function back() {
    setError('')
    setStep(Math.max(0, step - 1))
  }

  return (
    <div className="holo" style={{ minHeight: '100vh' }}>
      <div className="portal-shell" style={{ maxWidth: 560 }}>
        <div className="portal-head">
          <div className="portal-head__mark">L</div>
          <div>
            <div className="portal-head__name">LUMA</div>
            <div className="portal-head__city">Configuración inicial</div>
          </div>
        </div>

        <div className="stepper">
          {steps.map((s, i) => (
            <div key={s} className={`stepper__dot ${i <= step ? 'stepper__dot--active' : ''}`} />
          ))}
        </div>

        <div className="surface" style={{ padding: 'var(--space-6)' }}>
          {step === 0 && (
            <div className="stack" style={{ gap: 16 }}>
              <h2 style={{ fontSize: 20 }}>Datos del centro</h2>
              <Field label="Nombre del centro" required>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Serena · Estética & Bienestar" />
              </Field>
              <div className="form-grid">
                <Field label="Ciudad">
                  <Input value={city} onChange={(e) => setCity(e.target.value)} />
                </Field>
                <Field label="Teléfono">
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="351 555 0000" />
                </Field>
              </div>
              <Field label="Dirección">
                <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Av. Colón 850" />
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="stack" style={{ gap: 16 }}>
              <h2 style={{ fontSize: 20 }}>Tu primer servicio</h2>
              <Field label="Nombre del servicio" required>
                <Input value={svcName} onChange={(e) => setSvcName(e.target.value)} placeholder="Limpieza facial profunda" />
              </Field>
              <Field label="Categoría">
                <Select value={svcCategory} onChange={(e) => setSvcCategory(e.target.value as ServiceCategory)}>
                  <option value="facial">Facial</option>
                  <option value="depilacion">Depilación</option>
                  <option value="corporal">Corporal</option>
                </Select>
              </Field>
              <div className="form-grid">
                <Field label="Duración (minutos)">
                  <Input type="number" value={svcDuration} onChange={(e) => setSvcDuration(e.target.value)} />
                </Field>
                <Field label="Precio de referencia (opcional)">
                  <Input type="number" value={svcPrice} onChange={(e) => setSvcPrice(e.target.value)} placeholder="18000" />
                </Field>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="stack" style={{ gap: 16 }}>
              <h2 style={{ fontSize: 20 }}>Una profesional</h2>
              <Field label="Nombre" required>
                <Input value={profName} onChange={(e) => setProfName(e.target.value)} placeholder="Valentina Ruiz" />
              </Field>
              <Field label="Rol">
                <Select value={profRole} onChange={(e) => setProfRole(e.target.value)}>
                  <option>Cosmetóloga</option>
                  <option>Dermatocosmiatra</option>
                  <option>Masoterapeuta</option>
                  <option>Esteticista</option>
                </Select>
              </Field>
              <div className="section-title">Horarios de atención</div>
              <div className="form-grid">
                <Field label="Inicio (lun a vie)">
                  <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                </Field>
                <Field label="Fin (lun a vie)">
                  <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                </Field>
              </div>
              <Field label="Fin los sábados">
                <Input type="time" value={satEnd} onChange={(e) => setSatEnd(e.target.value)} />
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="stack" style={{ gap: 16, alignItems: 'center', textAlign: 'center' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  background: 'var(--lavender-soft)',
                  color: 'var(--violet)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto',
                }}
              >
                <Check size={26} />
              </div>
              <h2 style={{ fontSize: 20 }}>¡Listo! Tu centro ya está configurado.</h2>
              <p className="muted small">
                Compartí este enlace para que tus clientas reserven por su cuenta. Los datos que
                cargaste ya se ven reflejados.
              </p>
              <div
                className="card"
                style={{ width: '100%', background: 'var(--lavender-soft)', textAlign: 'left' }}
              >
                <div className="small muted" style={{ marginBottom: 4 }}>
                  Enlace de reservas
                </div>
                <div style={{ fontWeight: 600, wordBreak: 'break-all' }}>{portalUrl()}</div>
              </div>
              <div className="row" style={{ width: '100%' }}>
                <Button variant="secondary" style={{ flex: 1 }} onClick={() => copy(portalUrl())}>
                  <Copy size={16} /> Copiar enlace
                </Button>
                <a className="btn btn--primary" style={{ flex: 1 }} href={portalUrl()} target="_blank" rel="noreferrer">
                  <ExternalLink size={16} /> Abrir portal
                </a>
              </div>
              <button className="btn btn--ghost btn--block" onClick={() => navigate('/panel/agenda')}>
                Ir al panel
              </button>
            </div>
          )}

          {error && (
            <p className="small" style={{ color: 'var(--danger)', fontWeight: 600, marginTop: 12 }}>
              {error}
            </p>
          )}

          {step < 3 && (
            <div className="row" style={{ marginTop: 24, justifyContent: 'space-between' }}>
              <Button variant="ghost" onClick={back} disabled={step === 0} icon={<ArrowLeft size={16} />}>
                Volver
              </Button>
              <Button onClick={next} icon={<ArrowRight size={16} />}>
                Continuar
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
