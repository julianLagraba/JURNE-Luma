export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface WorkDay {
  weekday: Weekday
  enabled: boolean
  start: string
  end: string
}

export interface Block {
  id: string
  professionalId: string
  date: string
  start: string
  end: string
  reason?: string
}

export type ServiceCategory = 'depilacion' | 'facial' | 'corporal'

export interface Service {
  id: string
  name: string
  description: string
  category: ServiceCategory
  duration: number
  price?: number
  professionalIds: string[]
  visible: boolean
  active: boolean
}

export interface Professional {
  id: string
  name: string
  role: string
  serviceIds: string[]
  workDays: WorkDay[]
  blocks: Block[]
}

export interface Client {
  id: string
  name: string
  phone: string
  email?: string
}

export type AppointmentStatus = 'confirmado' | 'realizado' | 'cancelado' | 'no_asistio'

export interface Appointment {
  id: string
  clientId: string
  clientName: string
  serviceId: string
  serviceName: string
  category: ServiceCategory
  professionalId: string
  professionalName: string
  date: string
  start: string
  end: string
  status: AppointmentStatus
  treatmentId?: string
}

export type TreatmentStatus = 'activo' | 'finalizado'

export interface Treatment {
  id: string
  clientId: string
  serviceId: string
  totalSessions: number
  completedSessions: number
  lastSessionDate?: string
  intervalDays: number
  status: TreatmentStatus
  nextAppointmentId?: string
}

export interface Business {
  id: string
  name: string
  city: string
  address: string
  phone: string
  initialized: boolean
  demoDate: string
}

export interface AppState {
  version: number
  business: Business
  professionals: Professional[]
  services: Service[]
  clients: Client[]
  treatments: Treatment[]
  appointments: Appointment[]
}
