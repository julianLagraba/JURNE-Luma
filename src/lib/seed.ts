import type {
  Appointment,
  AppState,
  Block,
  Business,
  Client,
  Professional,
  Service,
  Treatment,
  WorkDay,
} from './types'
import { addDays, addMinutes, toDateStr } from './format'

function workWeek(start: string, end: string, satEnd?: string): WorkDay[] {
  const days: WorkDay[] = []
  for (let i = 0; i <= 6; i++) {
    if (i === 0) {
      days.push({ weekday: 0, enabled: false, start: '09:00', end: '18:00' })
      continue
    }
    const sat = i === 6
    days.push({
      weekday: i as WorkDay['weekday'],
      enabled: true,
      start,
      end: sat && satEnd ? satEnd : end,
    })
  }
  return days
}

export function createSeedState(): AppState {
  const now = new Date()
  let demo = new Date(now)
  if (demo.getDay() === 0) demo = addDays(demo, 1)

  const D0 = toDateStr(demo)
  const D1 = toDateStr(addDays(demo, 1))
  const D2 = toDateStr(addDays(demo, 2))
  const ago = (n: number) => toDateStr(addDays(demo, -n))
  const ahead = (n: number) => toDateStr(addDays(demo, n))

  const business: Business = {
    id: 'b1',
    name: 'Serena · Estética & Bienestar',
    city: 'Córdoba',
    address: 'Av. Colón 850, Córdoba',
    phone: '3515550000',
    initialized: true,
    demoDate: D0,
  }

  const services: Service[] = [
    {
      id: 's1',
      name: 'Depilación láser · Axilas',
      description: 'Sesión de depilación definitiva en axilas con láser de diodo.',
      category: 'depilacion',
      duration: 30,
      price: 12000,
      professionalIds: ['p1', 'p2'],
      visible: true,
      active: true,
    },
    {
      id: 's2',
      name: 'Depilación láser · Bozo',
      description: 'Depilación definitiva de la zona del labio superior.',
      category: 'depilacion',
      duration: 15,
      price: 8000,
      professionalIds: ['p1', 'p2'],
      visible: true,
      active: true,
    },
    {
      id: 's3',
      name: 'Depilación láser · Piernas',
      description: 'Depilación definitiva de piernas completas.',
      category: 'depilacion',
      duration: 60,
      price: 28000,
      professionalIds: ['p2'],
      visible: true,
      active: true,
    },
    {
      id: 's4',
      name: 'Limpieza facial profunda',
      description: 'Higiene facial con extracción, exfoliación e hidratación.',
      category: 'facial',
      duration: 60,
      price: 18000,
      professionalIds: ['p1', 'p2'],
      visible: true,
      active: true,
    },
    {
      id: 's5',
      name: 'Drenaje linfático',
      description: 'Masaje de drenaje para reducir retención de líquidos.',
      category: 'corporal',
      duration: 45,
      price: 15000,
      professionalIds: ['p3'],
      visible: true,
      active: true,
    },
    {
      id: 's6',
      name: 'Tratamiento corporal · VelaSlim',
      description: 'Sesión corporal de moldeado y reducción localizada.',
      category: 'corporal',
      duration: 60,
      price: 22000,
      professionalIds: ['p3'],
      visible: true,
      active: true,
    },
  ]

  const professionals: Professional[] = [
    {
      id: 'p1',
      name: 'Valentina Ruiz',
      role: 'Cosmetóloga',
      serviceIds: ['s1', 's2', 's4'],
      workDays: workWeek('09:00', '18:00', '14:00'),
      blocks: [],
    },
    {
      id: 'p2',
      name: 'Camila Herrera',
      role: 'Dermatocosmiatra',
      serviceIds: ['s1', 's2', 's3', 's4'],
      workDays: workWeek('09:00', '18:00', '14:00'),
      blocks: [],
    },
    {
      id: 'p3',
      name: 'Paula Gutiérrez',
      role: 'Masoterapeuta',
      serviceIds: ['s5', 's6'],
      workDays: workWeek('10:00', '19:00', '14:00'),
      blocks: [],
    },
  ]

  const clients: Client[] = [
    { id: 'c1', name: 'María González', phone: '3515550101', email: 'maria.gonzalez@mail.com' },
    { id: 'c2', name: 'Sofía Torres', phone: '3515550102', email: 'sofia.torres@mail.com' },
    { id: 'c3', name: 'Jimena Castro', phone: '3515550103' },
    { id: 'c4', name: 'Laura Medina', phone: '3515550104', email: 'laura.medina@mail.com' },
    { id: 'c5', name: 'Agustina Paz', phone: '3515550105' },
    { id: 'c6', name: 'Carla Núñez', phone: '3515550106' },
    { id: 'c7', name: 'Florencia Ríos', phone: '3515550107' },
    { id: 'c8', name: 'Rocío Vargas', phone: '3515550108' },
    { id: 'c9', name: 'Milagros Sosa', phone: '3515550109' },
  ]

  const treatments: Treatment[] = [
    {
      id: 't1',
      clientId: 'c4',
      serviceId: 's3',
      totalSessions: 6,
      completedSessions: 3,
      lastSessionDate: ago(35),
      intervalDays: 30,
      status: 'activo',
    },
    {
      id: 't2',
      clientId: 'c2',
      serviceId: 's4',
      totalSessions: 4,
      completedSessions: 1,
      lastSessionDate: ago(20),
      intervalDays: 30,
      status: 'activo',
      nextAppointmentId: 'a8',
    },
    {
      id: 't3',
      clientId: 'c3',
      serviceId: 's5',
      totalSessions: 8,
      completedSessions: 8,
      lastSessionDate: ago(10),
      intervalDays: 14,
      status: 'finalizado',
    },
    {
      id: 't4',
      clientId: 'c1',
      serviceId: 's6',
      totalSessions: 8,
      completedSessions: 2,
      lastSessionDate: ago(14),
      intervalDays: 21,
      status: 'activo',
    },
    {
      id: 't5',
      clientId: 'c5',
      serviceId: 's1',
      totalSessions: 4,
      completedSessions: 2,
      lastSessionDate: ago(30),
      intervalDays: 45,
      status: 'activo',
    },
  ]

  const blockP3: Block = {
    id: 'bl1',
    professionalId: 'p3',
    date: D0,
    start: '13:00',
    end: '14:00',
    reason: 'Cabina en mantenimiento',
  }
  professionals[2].blocks = [blockP3]

  const appt = (
    id: string,
    clientId: string,
    serviceId: string,
    profId: string,
    date: string,
    start: string,
    treatmentId?: string,
  ): Appointment => {
    const svc = services.find((s) => s.id === serviceId)!
    const prof = professionals.find((p) => p.id === profId)!
    const cli = clients.find((c) => c.id === clientId)!
    return {
      id,
      clientId,
      clientName: cli.name,
      serviceId,
      serviceName: svc.name,
      category: svc.category,
      professionalId: profId,
      professionalName: prof.name,
      date,
      start,
      end: addMinutes(start, svc.duration),
      status: 'confirmado',
      treatmentId,
    }
  }

  const appointments: Appointment[] = [
    appt('a1', 'c6', 's1', 'p1', D0, '09:00'),
    appt('a2', 'c7', 's4', 'p1', D0, '09:30'),
    appt('a3', 'c5', 's1', 'p1', D0, '11:00', 't5'),
    appt('a4', 'c9', 's3', 'p2', D0, '09:00'),
    appt('a5', 'c2', 's4', 'p2', D0, '10:30'),
    appt('a6', 'c8', 's5', 'p3', D0, '10:00'),
    appt('a7', 'c1', 's6', 'p3', D0, '11:15'),
    appt('a8', 'c2', 's4', 'p2', D1, '10:00', 't2'),
    appt('a9', 'c3', 's5', 'p3', D2, '11:00'),
  ]

  return {
    version: 1,
    business,
    professionals,
    services,
    clients,
    treatments,
    appointments,
  }
}
