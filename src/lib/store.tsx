import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  Appointment,
  AppState,
  Block,
  Client,
  Professional,
  Service,
  Treatment,
} from './types'
import { createSeedState } from './seed'
import { addMinutes, uid } from './format'
import { isAvailable, pickProfessional } from './availability'

const KEY = 'luma-state-v1'

function loadInitial(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AppState
      if (parsed && parsed.version === 1 && parsed.business) return parsed
    }
  } catch {
    // ignore corrupted storage
  }
  const seed = createSeedState()
  try {
    localStorage.setItem(KEY, JSON.stringify(seed))
  } catch {
    // ignore quota errors
  }
  return seed
}

export interface NewAppointmentInput {
  clientId?: string
  clientName?: string
  clientPhone?: string
  clientEmail?: string
  serviceId: string
  professionalId: string | null
  date: string
  start: string
  treatmentId?: string
  createClient?: boolean
}

export interface TreatmentInput {
  clientId: string
  serviceId: string
  totalSessions: number
  completedSessions: number
  intervalDays: number
  lastSessionDate?: string
}

interface StoreApi {
  state: AppState
  updateBusiness: (patch: Partial<AppState['business']>) => void
  addClient: (data: { name: string; phone: string; email?: string }) => Client
  updateClient: (id: string, patch: Partial<Client>) => void
  addService: (data: Omit<Service, 'id'>) => Service
  updateService: (id: string, patch: Partial<Service>) => void
  addProfessional: (data: Omit<Professional, 'id' | 'blocks'>) => Professional
  updateProfessional: (id: string, patch: Partial<Professional>) => void
  addBlock: (professionalId: string, block: Omit<Block, 'id' | 'professionalId'>) => void
  removeBlock: (professionalId: string, blockId: string) => void
  addAppointment: (input: NewAppointmentInput) => Appointment
  reschedule: (
    id: string,
    next: { date: string; start: string; professionalId: string },
  ) => void
  cancelAppointment: (id: string) => void
  markNoShow: (id: string) => void
  completeAppointment: (id: string) => void
  addTreatment: (data: TreatmentInput) => Treatment
  updateTreatment: (id: string, patch: Partial<Treatment>) => void
  resetDemo: () => void
}

const StoreCtx = createContext<StoreApi | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitial)

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as AppState
          if (parsed && parsed.version === 1) setState(parsed)
        } catch {
          // ignore
        }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const commit = useCallback((updater: (s: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev)
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  const api = useMemo<StoreApi>(() => {
    return {
      state,

      updateBusiness(patch) {
        commit((s) => ({ ...s, business: { ...s.business, ...patch } }))
      },

      addClient(data) {
        const client: Client = { id: uid('c'), name: data.name, phone: data.phone, email: data.email }
        commit((s) => ({ ...s, clients: [...s.clients, client] }))
        return client
      },

      updateClient(id, patch) {
        commit((s) => ({
          ...s,
          clients: s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }))
      },

      addService(data) {
        const service: Service = { ...data, id: uid('s') }
        commit((s) => ({ ...s, services: [...s.services, service] }))
        return service
      },

      updateService(id, patch) {
        commit((s) => ({
          ...s,
          services: s.services.map((sv) => (sv.id === id ? { ...sv, ...patch } : sv)),
        }))
      },

      addProfessional(data) {
        const professional: Professional = { ...data, id: uid('p'), blocks: [] }
        commit((s) => ({ ...s, professionals: [...s.professionals, professional] }))
        return professional
      },

      updateProfessional(id, patch) {
        commit((s) => ({
          ...s,
          professionals: s.professionals.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        }))
      },

      addBlock(professionalId, block) {
        const b: Block = { ...block, id: uid('bl'), professionalId }
        commit((s) => ({
          ...s,
          professionals: s.professionals.map((p) =>
            p.id === professionalId ? { ...p, blocks: [...p.blocks, b] } : p,
          ),
        }))
      },

      removeBlock(professionalId, blockId) {
        commit((s) => ({
          ...s,
          professionals: s.professionals.map((p) =>
            p.id === professionalId
              ? { ...p, blocks: p.blocks.filter((b) => b.id !== blockId) }
              : p,
          ),
        }))
      },

      addAppointment(input) {
        const svc = state.services.find((s) => s.id === input.serviceId)
        if (!svc) throw new Error('Servicio no encontrado.')

        let clientId = input.clientId
        let clientName = input.clientName
        if (input.createClient || !clientId) {
          if (!input.clientName?.trim()) throw new Error('Ingresá el nombre de la clienta.')
          const client = api.addClient({
            name: input.clientName.trim(),
            phone: input.clientPhone || '',
            email: input.clientEmail,
          })
          clientId = client.id
          clientName = client.name
        } else {
          const c = state.clients.find((x) => x.id === clientId)
          clientName = c?.name ?? input.clientName ?? ''
        }

        const professionalId = pickProfessional(
          state,
          svc,
          input.professionalId,
          input.date,
          input.start,
        )
        if (!professionalId) {
          throw new Error('Ese horario ya no está disponible. Elegí otro horario.')
        }
        if (!isAvailable(state, svc, professionalId, input.date, input.start)) {
          throw new Error('Ese horario ya no está disponible. Elegí otro horario.')
        }

        const prof = state.professionals.find((p) => p.id === professionalId)
        const appointment: Appointment = {
          id: uid('a'),
          clientId: clientId!,
          clientName: clientName!,
          serviceId: svc.id,
          serviceName: svc.name,
          category: svc.category,
          professionalId,
          professionalName: prof?.name ?? '',
          date: input.date,
          start: input.start,
          end: addMinutes(input.start, svc.duration),
          status: 'confirmado',
          treatmentId: input.treatmentId,
        }

        commit((s) => {
          const treatments = s.treatments.map((t) => {
            if (t.id !== input.treatmentId) return t
            const hasNext = t.nextAppointmentId
              ? s.appointments.some(
                  (a) => a.id === t.nextAppointmentId && a.status === 'confirmado',
                )
              : false
            return hasNext ? t : { ...t, nextAppointmentId: appointment.id }
          })
          return {
            ...s,
            appointments: [...s.appointments, appointment],
            treatments,
          }
        })

        return appointment
      },

      reschedule(id, next) {
        const appt = state.appointments.find((a) => a.id === id)
        if (!appt) return
        const svc = state.services.find((s) => s.id === appt.serviceId)
        if (!svc) return
        if (!isAvailable(state, svc, next.professionalId, next.date, next.start, id)) {
          throw new Error('Ese horario ya no está disponible. Elegí otro horario.')
        }
        const prof = state.professionals.find((p) => p.id === next.professionalId)
        commit((s) => ({
          ...s,
          appointments: s.appointments.map((a) =>
            a.id === id
              ? {
                  ...a,
                  date: next.date,
                  start: next.start,
                  end: addMinutes(next.start, svc.duration),
                  professionalId: next.professionalId,
                  professionalName: prof?.name ?? a.professionalName,
                  status: 'confirmado',
                }
              : a,
          ),
        }))
      },

      cancelAppointment(id) {
        commit((s) => {
          const appt = s.appointments.find((a) => a.id === id)
          const appointments = s.appointments.map((a) =>
            a.id === id ? { ...a, status: 'cancelado' as const } : a,
          )
          const treatments = s.treatments.map((t) =>
            appt && t.nextAppointmentId === id ? { ...t, nextAppointmentId: undefined } : t,
          )
          return { ...s, appointments, treatments }
        })
      },

      markNoShow(id) {
        commit((s) => {
          const appt = s.appointments.find((a) => a.id === id)
          const appointments = s.appointments.map((a) =>
            a.id === id ? { ...a, status: 'no_asistio' as const } : a,
          )
          const treatments = s.treatments.map((t) =>
            appt && t.nextAppointmentId === id ? { ...t, nextAppointmentId: undefined } : t,
          )
          return { ...s, appointments, treatments }
        })
      },

      completeAppointment(id) {
        commit((s) => {
          const appt = s.appointments.find((a) => a.id === id)
          if (!appt || appt.status === 'realizado') return s
          const appointments = s.appointments.map((a) =>
            a.id === id ? { ...a, status: 'realizado' as const } : a,
          )
          let treatments = s.treatments
          if (appt.treatmentId) {
            treatments = treatments.map((t) => {
              if (t.id !== appt.treatmentId) return t
              const completed = Math.min(t.totalSessions, t.completedSessions + 1)
              return {
                ...t,
                completedSessions: completed,
                lastSessionDate: appt.date,
                status: completed >= t.totalSessions ? ('finalizado' as const) : ('activo' as const),
                nextAppointmentId: t.nextAppointmentId === id ? undefined : t.nextAppointmentId,
              }
            })
          }
          return { ...s, appointments, treatments }
        })
      },

      addTreatment(data) {
        const treatment: Treatment = {
          id: uid('t'),
          clientId: data.clientId,
          serviceId: data.serviceId,
          totalSessions: data.totalSessions,
          completedSessions: data.completedSessions,
          intervalDays: data.intervalDays,
          lastSessionDate: data.lastSessionDate,
          status:
            data.completedSessions >= data.totalSessions ? 'finalizado' : 'activo',
        }
        commit((s) => ({ ...s, treatments: [...s.treatments, treatment] }))
        return treatment
      },

      updateTreatment(id, patch) {
        commit((s) => ({
          ...s,
          treatments: s.treatments.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }))
      },

      resetDemo() {
        const seed = createSeedState()
        setState(seed)
        try {
          localStorage.setItem(KEY, JSON.stringify(seed))
        } catch {
          // ignore
        }
      },
    }
  }, [state, commit])

  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider')
  return ctx
}
