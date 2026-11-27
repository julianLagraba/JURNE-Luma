import { useState } from 'react'
import { Plus, Pencil, Trash2, UserRound } from 'lucide-react'
import { useStore } from '../../lib/store'
import { useToast } from '../../lib/toast'
import type { Block, Professional, WorkDay } from '../../lib/types'
import { Avatar, Button, EmptyState, Field, Input, Modal } from '../../components/ui'

const weekdayLabels = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

function blankWorkDays(): WorkDay[] {
  return weekdayLabels.map((_, i) => ({
    weekday: i as WorkDay['weekday'],
    enabled: i >= 1 && i <= 5,
    start: '09:00',
    end: '18:00',
  }))
}

function hoursSummary(wd: WorkDay[]): string {
  const week = wd.filter((w) => w.weekday >= 1 && w.weekday <= 5)
  const sat = wd.find((w) => w.weekday === 6)
  const parts: string[] = []
  if (week.length > 0) parts.push(`Lun–Vie ${week[0].start}–${week[0].end}`)
  if (sat?.enabled) parts.push(`Sáb ${sat.start}–${sat.end}`)
  return parts.join(' · ') || 'Sin horarios'
}

export default function Equipo() {
  const { state, addProfessional, updateProfessional } = useStore()
  const { toast } = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Professional | null>(null)
  const [name, setName] = useState('')
  const [role, setRole] = useState('Cosmetóloga')
  const [serviceIds, setServiceIds] = useState<string[]>([])
  const [workDays, setWorkDays] = useState<WorkDay[]>(blankWorkDays())
  const [blocks, setBlocks] = useState<Block[]>([])
  const [newBlock, setNewBlock] = useState({ date: '', start: '12:00', end: '13:00', reason: '' })
  const [error, setError] = useState('')

  function openNew() {
    setEditing(null)
    setName('')
    setRole('Cosmetóloga')
    setServiceIds([])
    setWorkDays(blankWorkDays())
    setBlocks([])
    setNewBlock({ date: '', start: '12:00', end: '13:00', reason: '' })
    setError('')
    setModalOpen(true)
  }

  function openEdit(p: Professional) {
    setEditing(p)
    setName(p.name)
    setRole(p.role)
    setServiceIds(p.serviceIds)
    setWorkDays(p.workDays.map((w) => ({ ...w })))
    setBlocks(p.blocks.map((b) => ({ ...b })))
    setNewBlock({ date: '', start: '12:00', end: '13:00', reason: '' })
    setError('')
    setModalOpen(true)
  }

  function toggleService(id: string) {
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function setDay(idx: number, patch: Partial<WorkDay>) {
    setWorkDays((prev) => prev.map((w, i) => (i === idx ? { ...w, ...patch } : w)))
  }

  function addBlock() {
    if (!newBlock.date) return
    setBlocks((prev) => [
      ...prev,
      {
        id: `bl_${Date.now()}`,
        professionalId: editing?.id ?? '',
        date: newBlock.date,
        start: newBlock.start,
        end: newBlock.end,
        reason: newBlock.reason || undefined,
      },
    ])
    setNewBlock({ date: '', start: '12:00', end: '13:00', reason: '' })
  }

  function save() {
    setError('')
    if (!name.trim()) return setError('Ingresá el nombre.')
    const payload = {
      name: name.trim(),
      role,
      serviceIds,
      workDays,
    }
    if (editing) {
      updateProfessional(editing.id, { ...payload, blocks })
      toast('Profesional actualizada')
    } else {
      const p = addProfessional(payload)
      if (blocks.length > 0) updateProfessional(p.id, { blocks })
      toast('Profesional agregada')
    }
    setModalOpen(false)
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Equipo</h1>
          <div className="page-head__sub">
            Profesionales, servicios asignados y horarios de atención.
          </div>
        </div>
        <div className="page-head__actions">
          <Button onClick={openNew}>
            <Plus size={16} /> Agregar profesional
          </Button>
        </div>
      </div>

      {state.professionals.length === 0 ? (
        <EmptyState icon={<UserRound size={24} />} title="Sin profesionales" />
      ) : (
        <div className="surface" style={{ overflow: 'hidden' }}>
          {state.professionals.map((p) => (
            <div className="list-row" key={p.id} style={{ cursor: 'default', alignItems: 'flex-start' }}>
              <Avatar name={p.name} />
              <div className="list-row__main">
                <div className="list-row__title">{p.name}</div>
                <div className="list-row__sub">{p.role}</div>
                <div className="small muted" style={{ marginTop: 4 }}>
                  {hoursSummary(p.workDays)}
                </div>
                <div className="row" style={{ gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  {p.serviceIds.map((sid) => {
                    const s = state.services.find((x) => x.id === sid)
                    return s ? (
                      <span key={sid} className={`badge badge--${s.category}`}>
                        {s.name}
                      </span>
                    ) : null
                  })}
                  {p.blocks.length > 0 && (
                    <span className="badge badge--cancelado">{p.blocks.length} bloqueo(s)</span>
                  )}
                </div>
              </div>
              <Button size="sm" variant="secondary" onClick={() => openEdit(p)}>
                <Pencil size={14} /> Editar
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
        <h3 style={{ fontSize: 18, marginBottom: 16 }}>
          {editing ? 'Editar profesional' : 'Agregar profesional'}
        </h3>
        <div className="stack" style={{ gap: 14 }}>
          <div className="form-grid">
            <Field label="Nombre" required>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Valentina Ruiz" />
            </Field>
            <Field label="Rol">
              <Input value={role} onChange={(e) => setRole(e.target.value)} />
            </Field>
          </div>

          <Field label="Servicios que realiza">
            <div className="stack" style={{ gap: 8 }}>
              {state.services.map((s) => (
                <label key={s.id} className="row" style={{ gap: 10, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={serviceIds.includes(s.id)}
                    onChange={() => toggleService(s.id)}
                  />
                  <span className="small">{s.name}</span>
                </label>
              ))}
            </div>
          </Field>

          <Field label="Horarios por día">
            <div className="stack" style={{ gap: 6 }}>
              {workDays.map((w, i) => (
                <div key={w.weekday} className="row" style={{ gap: 8 }}>
                  <label className="row" style={{ gap: 6, minWidth: 88, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={w.enabled}
                      onChange={(e) => setDay(i, { enabled: e.target.checked })}
                    />
                    <span className="small">{weekdayLabels[i]}</span>
                  </label>
                  {w.enabled && (
                    <>
                      <Input
                        type="time"
                        value={w.start}
                        style={{ width: 110 }}
                        onChange={(e) => setDay(i, { start: e.target.value })}
                      />
                      <span className="small muted">a</span>
                      <Input
                        type="time"
                        value={w.end}
                        style={{ width: 110 }}
                        onChange={(e) => setDay(i, { end: e.target.value })}
                      />
                    </>
                  )}
                </div>
              ))}
            </div>
          </Field>

          <Field label="Bloqueos puntuales">
            <div className="stack" style={{ gap: 8 }}>
              {blocks.map((b) => (
                <div key={b.id} className="row" style={{ gap: 8 }}>
                  <span className="small" style={{ flex: 1 }}>
                    {b.date} · {b.start}–{b.end} {b.reason ? `· ${b.reason}` : ''}
                  </span>
                  <button
                    className="btn btn--ghost btn--icon"
                    onClick={() => setBlocks((prev) => prev.filter((x) => x.id !== b.id))}
                    aria-label="Quitar bloqueo"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                <Input type="date" value={newBlock.date} onChange={(e) => setNewBlock({ ...newBlock, date: e.target.value })} style={{ width: 150 }} />
                <Input type="time" value={newBlock.start} onChange={(e) => setNewBlock({ ...newBlock, start: e.target.value })} style={{ width: 100 }} />
                <Input type="time" value={newBlock.end} onChange={(e) => setNewBlock({ ...newBlock, end: e.target.value })} style={{ width: 100 }} />
                <Input value={newBlock.reason} onChange={(e) => setNewBlock({ ...newBlock, reason: e.target.value })} placeholder="Motivo" style={{ width: 140 }} />
                <Button size="sm" variant="secondary" onClick={addBlock} disabled={!newBlock.date}>
                  <Plus size={14} /> Agregar
                </Button>
              </div>
            </div>
          </Field>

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
