import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Users } from 'lucide-react'
import { useStore } from '../../lib/store'
import { formatPhone } from '../../lib/format'
import { Avatar, Button, EmptyState, Field, Input, Modal } from '../../components/ui'
import { useToast } from '../../lib/toast'

export default function Clientes() {
  const { state, addClient } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.clients.filter((c) => {
      if (!q) return true
      return c.name.toLowerCase().includes(q) || c.phone.includes(q.replace(/\D/g, ''))
    })
  }, [state.clients, query])

  function save() {
    setError('')
    if (!name.trim()) {
      setError('Ingresá el nombre.')
      return
    }
    if (!phone.trim()) {
      setError('Ingresá el teléfono.')
      return
    }
    addClient({ name: name.trim(), phone: phone.trim(), email: email.trim() || undefined })
    toast('Clienta creada')
    setName('')
    setPhone('')
    setEmail('')
    setModalOpen(false)
  }

  const activeCount = (id: string) =>
    state.treatments.filter((t) => t.clientId === id && t.status === 'activo').length

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Clientes</h1>
          <div className="page-head__sub">{state.clients.length} clientas registradas.</div>
        </div>
        <div className="page-head__actions">
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={16} /> Nueva clienta
          </Button>
        </div>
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
            placeholder="Buscar por nombre o teléfono…"
            style={{ paddingLeft: 36 }}
            aria-label="Buscar clienta"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Users size={24} />}
          title="Sin resultados"
          description="No hay clientas que coincidan con la búsqueda."
        />
      ) : (
        <div className="surface" style={{ overflow: 'hidden' }}>
          {visible.map((c) => (
            <Link to={`/panel/clientes/${c.id}`} key={c.id} className="list-row">
              <Avatar name={c.name} />
              <div className="list-row__main">
                <div className="list-row__title">{c.name}</div>
                <div className="list-row__sub">
                  {formatPhone(c.phone)}
                  {c.email ? ` · ${c.email}` : ''}
                </div>
              </div>
              {activeCount(c.id) > 0 && (
                <span className="badge badge--facial">{activeCount(c.id)} activo</span>
              )}
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <h3 style={{ fontSize: 18, marginBottom: 16 }}>Nueva clienta</h3>
        <div className="stack" style={{ gap: 14 }}>
          <Field label="Nombre y apellido" required error={error && !name.trim() ? error : undefined}>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Juana Pérez" />
          </Field>
          <Field label="Teléfono" required>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="351 555 0000"
              inputMode="tel"
            />
          </Field>
          <Field label="Correo (opcional)">
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@mail.com"
              type="email"
            />
          </Field>
        </div>
        <div className="row" style={{ marginTop: 24, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={save}>Guardar</Button>
        </div>
      </Modal>
    </div>
  )
}
