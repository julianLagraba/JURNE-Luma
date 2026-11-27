import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  CalendarDays,
  CalendarClock,
  Users,
  Sparkles,
  UserRound,
  Settings,
  Plus,
  Copy,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react'
import { AppointmentDetailDrawer, AppointmentFormDrawer } from '../../components/AppointmentDrawers'
import { useUI } from '../../context/ui'
import { portalUrl, useCopy } from '../../lib/copy'
import { useStore } from '../../lib/store'

const navItems = [
  { to: '/panel/agenda', label: 'Agenda', icon: CalendarDays },
  { to: '/panel/proximas-sesiones', label: 'Próximas sesiones', icon: CalendarClock },
  { to: '/panel/clientes', label: 'Clientes', icon: Users },
  { to: '/panel/servicios', label: 'Servicios', icon: Sparkles },
  { to: '/panel/equipo', label: 'Equipo', icon: UserRound },
  { to: '/panel/configuracion', label: 'Configuración', icon: Settings },
]

const titles: Record<string, string> = {
  agenda: 'Agenda',
  'proximas-sesiones': 'Próximas sesiones',
  clientes: 'Clientes',
  servicios: 'Servicios',
  equipo: 'Equipo',
  configuracion: 'Configuración',
}

export default function PanelLayout() {
  const location = useLocation()
  const { openNewAppointment } = useUI()
  const { state } = useStore()
  const copy = useCopy()
  const [menuOpen, setMenuOpen] = useState(false)

  const section = location.pathname.split('/')[2] || 'agenda'
  const title = titles[section] ?? 'Agenda'

  return (
    <div className="app-shell panel-bg">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="sidebar__logo">L</div>
          <span className="sidebar__brandname">LUMA</span>
        </div>
        <nav className="sidebar__nav" aria-label="Menú principal">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon size={18} className="nav-item__icon" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          <div className="small muted" style={{ padding: '0 12px' }}>
            {state.business.name}
          </div>
        </div>
      </aside>

      <div className="panel-main">
        <header className="topbar">
          <button
            className="btn btn--ghost btn--icon"
            style={{ display: 'none' }}
            aria-label="Menú"
          >
            <Menu size={20} />
          </button>
          <span className="topbar__title">{title}</span>
          <span className="topbar__spacer" />
          <div className="topbar__actions">
            <button
              className="btn btn--secondary btn--sm hide-sm"
              onClick={() => copy(portalUrl())}
            >
              <Copy size={15} /> Copiar enlace del portal
            </button>
            <a className="btn btn--secondary btn--sm" href={portalUrl()} target="_blank" rel="noreferrer">
              <ExternalLink size={15} /> Abrir portal
            </a>
            <button
              className="btn btn--primary btn--sm hide-sm"
              onClick={() => openNewAppointment()}
            >
              <Plus size={16} /> Nuevo turno
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Navegación móvil">
        <NavLink
          to="/panel/agenda"
          className={({ isActive }) => `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`}
        >
          <CalendarDays size={20} />
          Agenda
        </NavLink>
        <NavLink
          to="/panel/proximas-sesiones"
          className={({ isActive }) => `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`}
        >
          <CalendarClock size={20} />
          Próximas
        </NavLink>
        <button className="mobile-nav__fab" onClick={() => openNewAppointment()} aria-label="Nuevo turno">
          <Plus size={24} />
        </button>
        <button className="mobile-nav__item" onClick={() => setMenuOpen(true)}>
          <Menu size={20} />
          Menú
        </button>
        <NavLink
          to="/panel/clientes"
          className={({ isActive }) => `mobile-nav__item ${isActive ? 'mobile-nav__item--active' : ''}`}
        >
          <Users size={20} />
          Clientes
        </NavLink>
      </nav>

      {menuOpen && (
        <>
          <div className="backdrop" onClick={() => setMenuOpen(false)} />
          <div className="drawer" style={{ width: 320 }}>
            <div className="drawer__head">
              <h3>Menú</h3>
              <span className="spacer" />
              <button className="btn btn--ghost btn--icon" onClick={() => setMenuOpen(false)} aria-label="Cerrar">
                <X size={18} />
              </button>
            </div>
            <div className="drawer__body">
              <div className="stack">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  >
                    <item.icon size={18} className="nav-item__icon" />
                    {item.label}
                  </NavLink>
                ))}
                <div className="divider" />
                <button className="btn btn--secondary" onClick={() => copy(portalUrl())}>
                  <Copy size={15} /> Copiar enlace del portal
                </button>
                <a className="btn btn--secondary" href={portalUrl()} target="_blank" rel="noreferrer">
                  <ExternalLink size={15} /> Abrir portal
                </a>
              </div>
            </div>
          </div>
        </>
      )}

      <AppointmentFormDrawer />
      <AppointmentDetailDrawer />
    </div>
  )
}
