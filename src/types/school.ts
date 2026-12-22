export type DayOfWeek = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab'

export type LessonStatus = 'agendada' | 'concluida' | 'falta' | 'remarcada'

export type TuitionStatus = 'pago' | 'pendente' | 'atrasado'

export type Instrument =
  | 'Piano'
  | 'Violão'
  | 'Teclado'
  | 'Bateria'
  | 'Canto'
  | 'Violino'
  | 'Guitarra'
  | 'Contrabaixo'

export interface Student {
  id: string
  name: string
  email: string
  phone: string
  instrument: Instrument
  teacherId: string
  monthlyFee: number
  dueDay: number
  active: boolean
  notes?: string
  createdAt: string
}

export interface Teacher {
  id: string
  name: string
  email: string
  phone: string
  instruments: Instrument[]
  availability: string
  active: boolean
}

export interface Lesson {
  id: string
  studentId: string
  teacherId: string
  instrument: Instrument
  day: DayOfWeek
  startTime: string
  durationMinutes: number
  room: string
  status: LessonStatus
  notes?: string
}

export interface Tuition {
  id: string
  studentId: string
  monthLabel: string
  amount: number
  dueDate: string
  status: TuitionStatus
  paidAt?: string
  method?: 'Pix' | 'Cartão' | 'Boleto' | 'Dinheiro'
}

export type SupportRole = 'aluno' | 'professor' | 'secretaria'

export type SupportCategory =
  | 'agenda'
  | 'financeiro'
  | 'pedagogico'
  | 'sala_equipamento'
  | 'geral'

export type SupportStatus = 'aberto' | 'em_atendimento' | 'resolvido'

export type SupportPriority = 'normal' | 'alta'

export interface SupportMessage {
  id: string
  senderName: string
  senderRole: SupportRole
  body: string
  createdAt: string
}

export interface SupportTicket {
  id: string
  subject: string
  category: SupportCategory
  requesterName: string
  requesterRole: Exclude<SupportRole, 'secretaria'>
  status: SupportStatus
  priority: SupportPriority
  createdAt: string
  updatedAt: string
  messages: SupportMessage[]
}

export interface SchoolDatabase {
  students: Student[]
  teachers: Teacher[]
  lessons: Lesson[]
  tuitions: Tuition[]
  tickets: SupportTicket[]
}

export const DAYS_OF_WEEK: { key: DayOfWeek; label: string; short: string }[] = [
  { key: 'seg', label: 'Segunda-feira', short: 'Seg' },
  { key: 'ter', label: 'Terça-feira', short: 'Ter' },
  { key: 'qua', label: 'Quarta-feira', short: 'Qua' },
  { key: 'qui', label: 'Quinta-feira', short: 'Qui' },
  { key: 'sex', label: 'Sexta-feira', short: 'Sex' },
  { key: 'sab', label: 'Sábado', short: 'Sáb' },
]

export const INSTRUMENTS: Instrument[] = [
  'Piano',
  'Violão',
  'Teclado',
  'Bateria',
  'Canto',
  'Violino',
  'Guitarra',
  'Contrabaixo',
]
