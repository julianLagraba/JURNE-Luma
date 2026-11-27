import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { X, AlertTriangle } from 'lucide-react'
import type { AppointmentStatus, ServiceCategory } from '../lib/types'

/* ---------- Button ---------- */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'violet' | 'soft' | 'danger'
  size?: 'md' | 'sm'
  block?: boolean
  icon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  icon,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const cls = [
    'btn',
    `btn--${variant}`,
    size === 'sm' ? 'btn--sm' : '',
    block ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <button className={cls} {...rest}>
      {icon}
      {children}
    </button>
  )
}

/* ---------- Form fields ---------- */
interface FieldProps {
  label?: string
  hint?: string
  error?: string
  children: ReactNode
  required?: boolean
}

export function Field({ label, hint, error, children, required }: FieldProps) {
  return (
    <div className="field">
      {label && (
        <label className="field__label">
          {label}
          {required && <span style={{ color: 'var(--violet)' }}> *</span>}
        </label>
      )}
      {children}
      {hint && !error && <span className="field__hint">{hint}</span>}
      {error && <span className="field__error">{error}</span>}
    </div>
  )
}

export function Input({
  className = '',
  invalid,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input className={`input ${invalid ? 'input--error' : ''} ${className}`} {...rest} />
  )
}

export function Select({
  className = '',
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`select ${className}`} {...rest}>
      {children}
    </select>
  )
}

export function Textarea({
  className = '',
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`textarea ${className}`} {...rest} />
}

/* ---------- Badges ---------- */
const statusLabels: Record<AppointmentStatus, string> = {
  confirmado: 'Confirmado',
  realizado: 'Realizado',
  cancelado: 'Cancelado',
  no_asistio: 'No asistió',
}

export function statusLabel(s: AppointmentStatus): string {
  return statusLabels[s]
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  return <span className={`badge badge--${status}`}>{statusLabels[status]}</span>
}

export function CategoryBadge({ category }: { category: ServiceCategory }) {
  const labels: Record<ServiceCategory, string> = {
    depilacion: 'Depilación',
    facial: 'Facial',
    corporal: 'Corporal',
  }
  return <span className={`badge badge--${category}`}>{labels[category]}</span>
}

/* ---------- Progress ---------- */
export function Progress({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className="progress" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className="progress__bar" style={{ width: `${pct}%` }} />
    </div>
  )
}

/* ---------- Empty state ---------- */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="empty">
      <div className="empty__icon">{icon}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

/* ---------- Segmented ---------- */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="segmented" role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          className={`segmented__item ${value === o.value ? 'segmented__item--active' : ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ---------- Avatar ---------- */
const avatarColors = ['#725CB3', '#5B8DB8', '#B372A3', '#8A6DC0', '#4E7D6B', '#B3865B']

export function Avatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  const color = avatarColors[hash % avatarColors.length]
  return (
    <div className="avatar" style={{ background: color }} aria-hidden>
      {initials}
    </div>
  )
}

/* ---------- Modal ---------- */
export function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="modal">
      <div className="backdrop" onClick={onClose} />
      <div className="modal__card" role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal open={open} onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 13,
            background: 'var(--danger-soft)',
            color: 'var(--danger)',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <AlertTriangle size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: 18 }}>{title}</h3>
          <p className="muted small" style={{ marginTop: 6 }}>
            {message}
          </p>
        </div>
      </div>
      <div className="row" style={{ marginTop: 24, justifyContent: 'flex-end' }}>
        <Button variant="secondary" onClick={onClose}>
          Volver
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}

/* ---------- Drawer ---------- */
export function Drawer({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean
  onClose: () => void
  title: ReactNode
  children: ReactNode
  footer?: ReactNode
}) {
  if (!open) return null
  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className="drawer" role="dialog" aria-modal="true">
        <div className="drawer__head">
          <h3>{title}</h3>
          <span className="spacer" />
          <button className="btn btn--ghost btn--icon" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <div className="drawer__body">{children}</div>
        {footer && <div className="drawer__foot">{footer}</div>}
      </div>
    </>
  )
}
