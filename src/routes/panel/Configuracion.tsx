import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, ExternalLink, RefreshCw, Save, Settings } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useToast } from '../../lib/toast'
import { portalUrl, useCopy } from '../../lib/copy'
import { Button, ConfirmDialog, Field, Input } from '../../components/ui'

export default function Configuracion() {
  const { state, updateBusiness, resetDemo } = useStore()
  const { toast } = useToast()
  const copy = useCopy()
  const [name, setName] = useState(state.business.name)
  const [city, setCity] = useState(state.business.city)
  const [address, setAddress] = useState(state.business.address)
  const [phone, setPhone] = useState(state.business.phone)
  const [confirmReset, setConfirmReset] = useState(false)

  function save() {
    updateBusiness({ name: name.trim() || state.business.name, city, address, phone })
    toast('Configuración guardada')
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Configuración</h1>
          <div className="page-head__sub">Datos del establecimiento y enlace público.</div>
        </div>
      </div>

      <div className="surface" style={{ padding: 'var(--space-6)', maxWidth: 560 }}>
        <div className="stack" style={{ gap: 16 }}>
          <Field label="Nombre del centro">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <div className="form-grid">
            <Field label="Ciudad">
              <Input value={city} onChange={(e) => setCity(e.target.value)} />
            </Field>
            <Field label="Teléfono">
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
          </div>
          <Field label="Dirección">
            <Input value={address} onChange={(e) => setAddress(e.target.value)} />
          </Field>
          <div>
            <Button onClick={save}>
              <Save size={16} /> Guardar cambios
            </Button>
          </div>
        </div>

        <div className="divider" />

        <div className="section-title">Portal público de reservas</div>
        <div
          className="card"
          style={{ background: 'var(--lavender-soft)', marginBottom: 12 }}
        >
          <div className="small muted" style={{ marginBottom: 4 }}>
            Enlace para compartir con tus clientas
          </div>
          <div style={{ fontWeight: 600, wordBreak: 'break-all' }}>{portalUrl()}</div>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <Button variant="secondary" onClick={() => copy(portalUrl())}>
            <Copy size={16} /> Copiar enlace
          </Button>
          <a className="btn btn--secondary" href={portalUrl()} target="_blank" rel="noreferrer">
            <ExternalLink size={16} /> Abrir portal
          </a>
        </div>

        <div className="divider" />

        <div className="section-title">Otras opciones</div>
        <div className="stack" style={{ gap: 10 }}>
          <Link to="/onboarding" className="btn btn--secondary">
            <Settings size={16} /> Volver a la configuración inicial
          </Link>
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            <RefreshCw size={16} /> Reiniciar datos de la demo
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reiniciar demo"
        message="Se descartarán todos los cambios y se restaurarán los datos de ejemplo."
        confirmLabel="Reiniciar"
        onConfirm={() => {
          resetDemo()
          setConfirmReset(false)
          toast('Demo reiniciada')
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  )
}
