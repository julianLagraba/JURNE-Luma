import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export interface NewAppointmentInitial {
  clientId?: string
  clientName?: string
  serviceId?: string
  professionalId?: string | null
  date?: string
  treatmentId?: string
}

interface UIState {
  newOpen: boolean
  newInitial: NewAppointmentInitial | null
  rescheduleId: string | null
  detailId: string | null
  openNewAppointment: (initial?: NewAppointmentInitial) => void
  openReschedule: (id: string) => void
  openAppointment: (id: string) => void
  closeNewAppointment: () => void
  closeAppointment: () => void
}

const UICtx = createContext<UIState | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [newOpen, setNewOpen] = useState(false)
  const [newInitial, setNewInitial] = useState<NewAppointmentInitial | null>(null)
  const [rescheduleId, setRescheduleId] = useState<string | null>(null)
  const [detailId, setDetailId] = useState<string | null>(null)

  const openNewAppointment = useCallback((initial?: NewAppointmentInitial) => {
    setNewInitial(initial ?? null)
    setRescheduleId(null)
    setNewOpen(true)
  }, [])

  const openReschedule = useCallback((id: string) => {
    setRescheduleId(id)
    setNewInitial(null)
    setDetailId(null)
    setNewOpen(true)
  }, [])

  const openAppointment = useCallback((id: string) => {
    setDetailId(id)
  }, [])

  const closeNewAppointment = useCallback(() => {
    setNewOpen(false)
    setNewInitial(null)
    setRescheduleId(null)
  }, [])

  const closeAppointment = useCallback(() => {
    setDetailId(null)
  }, [])

  const value = useMemo(
    () => ({
      newOpen,
      newInitial,
      rescheduleId,
      detailId,
      openNewAppointment,
      openReschedule,
      openAppointment,
      closeNewAppointment,
      closeAppointment,
    }),
    [
      newOpen,
      newInitial,
      rescheduleId,
      detailId,
      openNewAppointment,
      openReschedule,
      openAppointment,
      closeNewAppointment,
      closeAppointment,
    ],
  )

  return <UICtx.Provider value={value}>{children}</UICtx.Provider>
}

export function useUI(): UIState {
  const ctx = useContext(UICtx)
  if (!ctx) throw new Error('useUI debe usarse dentro de UIProvider')
  return ctx
}
