# LUMA · Jurne Studio

Prototipo frontend de LUMA: agenda, turnos y seguimiento de sesiones para centros pequeños de
estética y bienestar. Producto de Jurne Studio, pensado para negocios argentinos de una sede.

Es una demo 100% frontend: el acceso, los datos, las reservas y los enlaces funcionan en modo
demostración con persistencia en `localStorage`. No requiere credenciales, variables de entorno,
base de datos ni servicios externos.

## Stack

- React 18 + TypeScript + Vite
- React Router (rutas navegables con recarga)
- Lucide (íconos lineales)
- `@fontsource/syne` y `@fontsource/urbanist` (fuentes autohospedadas, sin CDN)

## Cómo correrlo

```bash
npm install
npm run dev
```

Abrí `http://localhost:5173`.

Para compilar una versión de producción:

```bash
npm run build
npm run preview
```

## Rutas de la demo

| Qué abre                          | URL                                      |
| --------------------------------- | ---------------------------------------- |
| Acceso (pantalla inicial)         | `http://localhost:5173/`                 |
| Panel · Agenda                    | `http://localhost:5173/panel/agenda`     |
| Panel · Próximas sesiones         | `http://localhost:5173/panel/proximas-sesiones` |
| Panel · Clientes / Servicios / Equipo / Configuración | `/panel/clientes`, `/panel/servicios`, `/panel/equipo`, `/panel/configuracion` |
| Portal público de reservas        | `http://localhost:5173/portal`           |
| Enlace de próxima sesión (ejemplo) | `http://localhost:5173/sesion/t1`       |

> El enlace `/sesion/t1` es el tratamiento de depilación láser de Laura Medina (activo, con
> sesiones pendientes). El enlace se puede copiar desde **Próximas sesiones** o desde el detalle
> de un turno.

## Recorridos principales para probar

1. **Crear un turno** desde Agenda (botón *Nuevo turno* o tocando un hueco de la grilla).
2. **Reservar desde el portal** (`/portal`) y ver que el turno aparece en el panel (mismo navegador y origen).
3. **Completar una sesión**: en Agenda, abrí el turno de hoy de *Agustina Paz* y tocá *Marcar realizado*. El progreso de su tratamiento sube de 2 a 3 de 4.
4. **Agendar la próxima sesión** desde el detalle o desde el enlace `/sesion/t1`.
5. **Cancelar** esa continuación y ver que el horario se libera y el tratamiento vuelve a seguimiento.
6. **Probar un conflicto**: reservá un horario en el portal y, en otra pestaña, intentá confirmar ese mismo horario.

## Estructura

```
src/
  lib/          Lógica de dominio compartida (disponibilidad, formatos, seed, store)
  context/      UIProvider (drawers y paneles compartidos)
  components/   Componentes reutilizables (ui, drawers, layout)
  routes/
    panel/      Agenda, Próximas sesiones, Clientes, Servicios, Equipo, Configuración
    portal/     Portal público de reservas y enlace de próxima sesión
  styles/       Tokens de diseño y estilos globales (efecto luminoso/holográfico)
```

- Los datos de demo se generan en `src/lib/seed.ts` en relación con el día actual y se cargan una
  sola vez en `localStorage` (clave `luma-state-v1`).
- La disponibilidad se calcula según la duración completa del servicio, las profesionales
  habilitadas, sus horarios, los bloqueos y las reservas confirmadas (`src/lib/availability.ts`).
- Para reiniciar los datos de ejemplo: **Configuración → Reiniciar datos de la demo**, o borrá la
  clave `luma-state-v1` del `localStorage`.

## Dirección de arte

Blanco, nacarado y holográfico: fondo casi blanco con reflejos perlados que pasan de azul hielo a
lavanda y rosa, curvas amplias, bordes iluminados y halos difusos. Paleta y tipografía definidas en
`src/styles/global.css` (tokens CSS). El movimiento de la luz es sutil y respeta
`prefers-reduced-motion`.
