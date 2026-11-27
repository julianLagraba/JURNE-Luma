import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Acceso from './routes/Acceso'
import Onboarding from './routes/Onboarding'
import PanelLayout from './routes/panel/PanelLayout'
import Agenda from './routes/panel/Agenda'
import ProximasSesiones from './routes/panel/ProximasSesiones'
import Clientes from './routes/panel/Clientes'
import ClientDetail from './routes/panel/ClientDetail'
import Servicios from './routes/panel/Servicios'
import Equipo from './routes/panel/Equipo'
import Configuracion from './routes/panel/Configuracion'
import Portal from './routes/portal/Portal'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Acceso />} />
        <Route path="/acceso" element={<Acceso />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/panel" element={<PanelLayout />}>
          <Route index element={<Navigate to="agenda" replace />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="proximas-sesiones" element={<ProximasSesiones />} />
          <Route path="clientes" element={<Clientes />} />
          <Route path="clientes/:id" element={<ClientDetail />} />
          <Route path="servicios" element={<Servicios />} />
          <Route path="equipo" element={<Equipo />} />
          <Route path="configuracion" element={<Configuracion />} />
        </Route>
        <Route path="/portal" element={<Portal />} />
        <Route path="/sesion/:treatmentId" element={<Portal />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
