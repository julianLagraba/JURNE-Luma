import { useState } from 'react'
import { Eye, EyeOff, Pencil, Plus, Sparkles } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useToast } from '../../lib/toast'
import { durationLabel, formatPrice } from '../../lib/format'
import type { Service, ServiceCategory } from '../../lib/types'
import { Button, CategoryBadge, EmptyState, Field, Input, Modal, Select } from '../../components/ui'

const emptyForm = {
  name: '',
  description: '',
  category: 'facial' as ServiceCategory,
  duration: '60',
  price: '',
  professionalIds: [] as string[],
  visible: true,
}

export default function Servicios() {
  const { state, addService, updateService } = useStore()
  const { toast } = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  function openNew() {
    setEditing(null)
    setForm(emptyForm)
    setModalOpen(true)
  }

  function openEdit(s: Service) {
    setEditing(s)
    setForm({
      name: s.name,
      description: s.description,
      category: s.category,
      duration: String(s.duration),
      price: s.price != null ? String(s.price) : '',
      professionalIds: s.professionalIds,
      visible: s.visible,
    })
    setModalOpen(true)
  }

  function toggleProf(id: string) {
    setForm((f) => ({
      ...f,
      professionalIds: f.professionalIds.includes(id)
        ? f.professionalIds.filter((x) => x !== id)
        : [...f.professionalIds, id],
    }))
  }

  function save() {
    setError('')
    if (!form.name.trim()) return setError('Ingresá el nombre del servicio.')
    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      duration: Number(form.duration) || 60,
      price: form.price ? Number(form.price) : undefined,
      professionalIds: form.professionalIds,
      visible: form.visible,
    }
    if (editing) {
      updateService(editing.id, data)
      toast('Servicio actualizado')
    } else {
      addService({ ...data, active: true })
      toast('Servicio creado')
    }
    setModalOpen(false)
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Servicios</h1>
          <div className="page-head__sub">
            El catálogo público refleja los cambios que hagas acá.
          </div>
        </div>
        <div className="page-head__actions">
          <Button onClick={openNew}>
            <Plus size={16} /> Nuevo servicio
          </Button>
        </div>
      </div>

      {state.services.length === 0 ? (
        <EmptyState icon={<Sparkles size={24} />} title="Sin servicios" description="Creá tu primer servicio." />
      ) : (
        <div className="surface" style={{ overflow: 'hidden' }}>
          {state.services.map((s) => (
            <div className="list-row" key={s.id} style={{ cursor: 'default', alignItems: 'flex-start' }}>
              <div className="list-row__main">
                <div className="row" style={{ gap: 8 }}>
                  <span className="list-row__title">{s.name}</span>
                  <CategoryBadge category={s.category} />
                  {!s.active && <span className="badge badge--cancelado">Desactivado</span>}
                </div>
                <div className="list-row__sub">
                  {durationLabel(s.duration)}
                  {s.price != null ? ` · ${formatPrice(s.price)}` : ''} ·{' '}
                  {s.professionalIds.length} profesional(es)
                </div>
              </div>
              <div className="row" style={{ gap: 6, flexShrink: 0 }}>
                <span className={`badge ${s.visible ? 'badge--confirmado' : 'badge--cancelado'}`}>
                  {s.visible ? <Eye size={12} /> : <EyeOff size={12} />}{' '}
                  {s.visible ? 'Visible' : 'Oculto'}
                </span>
                <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>
                  <Pencil size={14} /> Editar
                </Button>
                <Button
                  size="sm"
                  variant={s.active ? 'ghost' : 'secondary'}
                  onClick={() => {
                    updateService(s.id, { active: !s.active })
                    toast(s.active ? 'Servicio desactivado' : 'Servicio reactivado')
                  }}
                >
                  {s.active ? 'Desactivar' : 'Activar'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <h3 style={{ fontSize: 18, marginBottom: 16 }}>
          {editing ? 'Editar servicio' : 'Nuevo servicio'}
        </h3>
        <div className="stack" style={{ gap: 14 }}>
          <Field label="Nombre" required>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Limpieza facial profunda" />
          </Field>
          <Field label="Descripción breve">
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="form-grid">
            <Field label="Categoría">
              <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ServiceCategory })}>
                <option value="facial">Facial</option>
                <option value="depilacion">Depilación</option>
                <option value="corporal">Corporal</option>
              </Select>
            </Field>
            <Field label="Duración (min)">
              <Input type="number" min={5} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            </Field>
          </div>
          <Field label="Precio de referencia (opcional)">
            <Input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="18000" />
          </Field>
          <Field label="Profesionales habilitadas">
            <div className="stack" style={{ gap: 8 }}>
              {state.professionals.map((p) => (
                <label key={p.id} className="row" style={{ gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.professionalIds.includes(p.id)}
                    onChange={() => toggleProf(p.id)}
                  />
                  <span className="small">{p.name}</span>
                </label>
              ))}
            </div>
          </Field>
          <label className="row" style={{ gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(e) => setForm({ ...form, visible: e.target.checked })}
            />
            <span className="small" style={{ fontWeight: 600 }}>
              Visible en el portal público
            </span>
          </label>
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
          <Button onClick={save}>Guardar</Button>
        </div>
      </Modal>
    </div>
  )
}
