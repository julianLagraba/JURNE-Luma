import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { Button, Field, Input } from '../components/ui'

function HoloScene() {
  return (
    <div className="holo-scene">
      <div
        className="holo-blob"
        style={{
          width: '60%',
          aspectRatio: '1',
          top: '-12%',
          right: '-8%',
          background:
            'radial-gradient(circle at 40% 40%, rgba(157,190,255,0.85), rgba(114,92,179,0.35) 60%, transparent 75%)',
        }}
      />
      <div
        className="holo-blob"
        style={{
          width: '52%',
          aspectRatio: '1',
          bottom: '-14%',
          left: '-10%',
          background:
            'radial-gradient(circle at 60% 50%, rgba(243,179,214,0.85), rgba(234,227,245,0.5) 60%, transparent 78%)',
        }}
      />
      <div
        className="holo-blob"
        style={{
          width: '34%',
          aspectRatio: '1',
          top: '34%',
          left: '18%',
          background:
            'radial-gradient(circle, rgba(234,227,245,0.9), rgba(255,255,255,0) 70%)',
        }}
      />
      <svg
        className="holo-ribbon"
        viewBox="0 0 600 700"
        style={{ width: '88%', height: 'auto', right: '-6%', bottom: '8%', position: 'absolute' }}
        aria-hidden
      >
        <defs>
          <linearGradient id="rib" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E2E6FB" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="#EAE3F5" stopOpacity="0.8" />
            <stop offset="1" stopColor="#F3E5F0" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        <path
          d="M-40 520 C 120 380, 260 640, 420 470 S 620 250, 660 300 L 660 760 L -40 760 Z"
          fill="url(#rib)"
          opacity="0.55"
        />
        <path
          d="M-40 560 C 160 440, 300 660, 460 520 S 620 320, 660 360 L 660 760 L -40 760 Z"
          fill="url(#rib)"
          opacity="0.4"
        />
        <path
          d="M-40 600 C 200 500, 340 680, 500 560 S 640 390, 660 420 L 660 760 L -40 760 Z"
          fill="url(#rib)"
          opacity="0.28"
        />
      </svg>
    </div>
  )
}

export default function Acceso() {
  const navigate = useNavigate()
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')

  function enter(e?: FormEvent) {
    e?.preventDefault()
    navigate('/panel/agenda')
  }

  return (
    <div className="access-shell holo">
      <div className="access-left">
        <div className="access-card">
          <div className="access-logo">
            <div className="access-logo__mark">L</div>
            <span className="access-logo__name">LUMA</span>
          </div>
          <h1>La agenda luminosa de tu centro de estética.</h1>
          <p className="access-card__sub">
            Turnos, sesiones y seguimiento de tratamientos en un solo lugar. Hecho por Jurne
            Studio.
          </p>

          <form onSubmit={enter} className="stack" style={{ gap: 14 }}>
            <Field label="Correo o usuario">
              <Input
                value={user}
                onChange={(e) => setUser(e.target.value)}
                placeholder="recepcion@centro.com"
                autoComplete="username"
              />
            </Field>
            <Field label="Contraseña" hint="El acceso es simulado: no se valida ninguna credencial.">
              <Input
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </Field>
            <Button type="submit" block icon={<ArrowRight size={16} />}>
              Entrar a la demo
            </Button>
          </form>

          <div className="divider" />

          <button className="btn btn--secondary btn--block" onClick={() => navigate('/onboarding')}>
            <Sparkles size={16} /> Configurar mi centro desde cero
          </button>

          <p className="small muted" style={{ marginTop: 16, textAlign: 'center' }}>
            Prototipo frontend · los datos se guardan solo en este navegador.
          </p>
        </div>
      </div>

      <div className="access-right">
        <HoloScene />
      </div>
    </div>
  )
}
