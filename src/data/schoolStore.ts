import { useCallback, useEffect, useState } from 'react'
import type {
  Lesson,
  LessonStatus,
  SchoolDatabase,
  Student,
  Teacher,
  Tuition,
  TuitionStatus,
} from '../types/school'

const STORAGE_KEY = 'theo_daniel_school_db_v1'
const AUTH_KEY = 'theo_daniel_demo_session_v1'

export interface DemoSession {
  name: string
  email: string
  role: 'admin' | 'professor' | 'aluno'
}

const INITIAL_DB: SchoolDatabase = {
  teachers: [
    {
      id: 't-1',
      name: 'Theo Daniel',
      email: 'theo@theodaniel.school',
      phone: '(11) 98765-1001',
      instruments: ['Piano', 'Teclado'],
      availability: 'Seg a Sáb · 09h–19h',
      active: true,
    },
    {
      id: 't-2',
      name: 'Camila Andrade',
      email: 'camila@theodaniel.school',
      phone: '(11) 98765-1002',
      instruments: ['Canto', 'Piano'],
      availability: 'Ter a Sex · 13h–20h',
      active: true,
    },
    {
      id: 't-3',
      name: 'Rafael Nogueira',
      email: 'rafael@theodaniel.school',
      phone: '(11) 98765-1003',
      instruments: ['Violão', 'Guitarra', 'Contrabaixo'],
      availability: 'Seg, Qua e Sex · 14h–21h',
      active: true,
    },
    {
      id: 't-4',
      name: 'Beatriz Lemos',
      email: 'beatriz@theodaniel.school',
      phone: '(11) 98765-1004',
      instruments: ['Violino', 'Bateria'],
      availability: 'Ter, Qui e Sáb · 09h–16h',
      active: true,
    },
  ],
  students: [
    {
      id: 's-1',
      name: 'Lucas Ferreira',
      email: 'lucas.ferreira@email.com',
      phone: '(11) 99123-4401',
      instrument: 'Piano',
      teacherId: 't-1',
      monthlyFee: 320,
      dueDay: 10,
      active: true,
      notes: 'Estudando prelúdios de Chopin e leitura à primeira vista.',
      createdAt: '2026-02-10',
    },
    {
      id: 's-2',
      name: 'Mariana Costa',
      email: 'mariana.costa@email.com',
      phone: '(11) 99123-4402',
      instrument: 'Canto',
      teacherId: 't-2',
      monthlyFee: 290,
      dueDay: 5,
      active: true,
      notes: 'Foco em apoio respiratório e repertório MPB.',
      createdAt: '2026-03-04',
    },
    {
      id: 's-3',
      name: 'Pedro Henrique Alves',
      email: 'pedro.alves@email.com',
      phone: '(11) 99123-4403',
      instrument: 'Violão',
      teacherId: 't-3',
      monthlyFee: 260,
      dueDay: 15,
      active: true,
      notes: 'Iniciante, já domina acordes maiores e menores.',
      createdAt: '2026-05-12',
    },
    {
      id: 's-4',
      name: 'Sofia Martins',
      email: 'sofia.martins@email.com',
      phone: '(11) 99123-4404',
      instrument: 'Violino',
      teacherId: 't-4',
      monthlyFee: 340,
      dueDay: 10,
      active: true,
      notes: 'Preparação para recital de fim de ano.',
      createdAt: '2026-01-22',
    },
    {
      id: 's-5',
      name: 'Gabriel Rocha',
      email: 'gabriel.rocha@email.com',
      phone: '(11) 99123-4405',
      instrument: 'Bateria',
      teacherId: 't-4',
      monthlyFee: 310,
      dueDay: 20,
      active: true,
      notes: 'Trabalhando independência e compassos compostos.',
      createdAt: '2026-06-08',
    },
    {
      id: 's-6',
      name: 'Helena Ribeiro',
      email: 'helena.ribeiro@email.com',
      phone: '(11) 99123-4406',
      instrument: 'Teclado',
      teacherId: 't-1',
      monthlyFee: 280,
      dueDay: 5,
      active: false,
      notes: 'Trancou em novembro por viagem; retorna em fevereiro.',
      createdAt: '2025-09-18',
    },
  ],
  lessons: [
    {
      id: 'l-1',
      studentId: 's-1',
      teacherId: 't-1',
      instrument: 'Piano',
      day: 'seg',
      startTime: '15:00',
      durationMinutes: 50,
      room: 'Sala 01 · Cauda',
      status: 'concluida',
      notes: 'Bom controle de pedal no compasso 16.',
    },
    {
      id: 'l-2',
      studentId: 's-3',
      teacherId: 't-3',
      instrument: 'Violão',
      day: 'seg',
      startTime: '18:00',
      durationMinutes: 50,
      room: 'Sala 03 · Cordas',
      status: 'agendada',
    },
    {
      id: 'l-3',
      studentId: 's-2',
      teacherId: 't-2',
      instrument: 'Canto',
      day: 'ter',
      startTime: '14:30',
      durationMinutes: 50,
      room: 'Sala 02 · Voz',
      status: 'agendada',
    },
    {
      id: 'l-4',
      studentId: 's-4',
      teacherId: 't-4',
      instrument: 'Violino',
      day: 'ter',
      startTime: '10:00',
      durationMinutes: 50,
      room: 'Sala 04 · Acústica',
      status: 'concluida',
    },
    {
      id: 'l-5',
      studentId: 's-1',
      teacherId: 't-1',
      instrument: 'Piano',
      day: 'qua',
      startTime: '15:00',
      durationMinutes: 50,
      room: 'Sala 01 · Cauda',
      status: 'agendada',
    },
    {
      id: 'l-6',
      studentId: 's-5',
      teacherId: 't-4',
      instrument: 'Bateria',
      day: 'qui',
      startTime: '13:30',
      durationMinutes: 50,
      room: 'Estúdio B',
      status: 'remarcada',
      notes: 'Movida para quinta a pedido da família.',
    },
    {
      id: 'l-7',
      studentId: 's-2',
      teacherId: 't-2',
      instrument: 'Canto',
      day: 'sex',
      startTime: '17:00',
      durationMinutes: 50,
      room: 'Sala 02 · Voz',
      status: 'agendada',
    },
    {
      id: 'l-8',
      studentId: 's-4',
      teacherId: 't-4',
      instrument: 'Violino',
      day: 'sab',
      startTime: '10:30',
      durationMinutes: 50,
      room: 'Sala 04 · Acústica',
      status: 'agendada',
    },
  ],
  tuitions: [
    {
      id: 'm-1',
      studentId: 's-1',
      monthLabel: 'Dez/2026',
      amount: 320,
      dueDate: '2026-12-10',
      status: 'pago',
      paidAt: '2026-12-09',
      method: 'Pix',
    },
    {
      id: 'm-2',
      studentId: 's-2',
      monthLabel: 'Dez/2026',
      amount: 290,
      dueDate: '2026-12-05',
      status: 'pago',
      paidAt: '2026-12-05',
      method: 'Cartão',
    },
    {
      id: 'm-3',
      studentId: 's-3',
      monthLabel: 'Dez/2026',
      amount: 260,
      dueDate: '2026-12-15',
      status: 'atrasado',
    },
    {
      id: 'm-4',
      studentId: 's-4',
      monthLabel: 'Dez/2026',
      amount: 340,
      dueDate: '2026-12-10',
      status: 'pago',
      paidAt: '2026-12-10',
      method: 'Pix',
    },
    {
      id: 'm-5',
      studentId: 's-5',
      monthLabel: 'Dez/2026',
      amount: 310,
      dueDate: '2026-12-20',
      status: 'pendente',
    },
  ],
}

function readDb(): SchoolDatabase {
  if (typeof window === 'undefined') return INITIAL_DB
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_DB
    const parsed = JSON.parse(raw) as Partial<SchoolDatabase>
    return {
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : INITIAL_DB.teachers,
      students: Array.isArray(parsed.students) ? parsed.students : INITIAL_DB.students,
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons : INITIAL_DB.lessons,
      tuitions: Array.isArray(parsed.tuitions) ? parsed.tuitions : INITIAL_DB.tuitions,
    }
  } catch {
    return INITIAL_DB
  }
}

function writeDb(db: SchoolDatabase) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

export function getDemoSession(): DemoSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_KEY)
    return raw ? (JSON.parse(raw) as DemoSession) : null
  } catch {
    return null
  }
}

export function setDemoSession(session: DemoSession | null) {
  if (typeof window === 'undefined') return
  if (session) {
    window.localStorage.setItem(AUTH_KEY, JSON.stringify(session))
  } else {
    window.localStorage.removeItem(AUTH_KEY)
  }
}

export function useSchoolStore() {
  const [db, setDb] = useState<SchoolDatabase>(() => readDb())

  useEffect(() => {
    writeDb(db)
  }, [db])

  const addStudent = useCallback((input: Omit<Student, 'id' | 'createdAt'>) => {
    const newStudent: Student = {
      ...input,
      id: createId('s'),
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setDb((prev) => ({ ...prev, students: [newStudent, ...prev.students] }))
    return newStudent
  }, [])

  const toggleStudentActive = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    }))
  }, [])

  const deleteStudent = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      lessons: prev.lessons.filter((l) => l.studentId !== id),
      tuitions: prev.tuitions.filter((m) => m.studentId !== id),
    }))
  }, [])

  const addTeacher = useCallback((input: Omit<Teacher, 'id'>) => {
    const newTeacher: Teacher = { ...input, id: createId('t') }
    setDb((prev) => ({ ...prev, teachers: [...prev.teachers, newTeacher] }))
    return newTeacher
  }, [])

  const toggleTeacherActive = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      teachers: prev.teachers.map((t) => (t.id === id ? { ...t, active: !t.active } : t)),
    }))
  }, [])

  const addLesson = useCallback((input: Omit<Lesson, 'id'>) => {
    const newLesson: Lesson = { ...input, id: createId('l') }
    setDb((prev) => ({ ...prev, lessons: [...prev.lessons, newLesson] }))
    return newLesson
  }, [])

  const updateLessonStatus = useCallback((id: string, status: LessonStatus) => {
    setDb((prev) => ({
      ...prev,
      lessons: prev.lessons.map((l) => (l.id === id ? { ...l, status } : l)),
    }))
  }, [])

  const deleteLesson = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, lessons: prev.lessons.filter((l) => l.id !== id) }))
  }, [])

  const addTuition = useCallback((input: Omit<Tuition, 'id'>) => {
    const newTuition: Tuition = { ...input, id: createId('m') }
    setDb((prev) => ({ ...prev, tuitions: [newTuition, ...prev.tuitions] }))
    return newTuition
  }, [])

  const updateTuitionStatus = useCallback(
    (id: string, status: TuitionStatus, method?: Tuition['method']) => {
      setDb((prev) => ({
        ...prev,
        tuitions: prev.tuitions.map((m) => {
          if (m.id !== id) return m
          if (status === 'pago') {
            return {
              ...m,
              status,
              paidAt: new Date().toISOString().slice(0, 10),
              method: method ?? m.method ?? 'Pix',
            }
          }
          return { ...m, status, paidAt: undefined }
        }),
      }))
    },
    [],
  )

  const deleteTuition = useCallback((id: string) => {
    setDb((prev) => ({ ...prev, tuitions: prev.tuitions.filter((m) => m.id !== id) }))
  }, [])

  const resetDemoData = useCallback(() => {
    setDb(INITIAL_DB)
  }, [])

  return {
    db,
    addStudent,
    toggleStudentActive,
    deleteStudent,
    addTeacher,
    toggleTeacherActive,
    addLesson,
    updateLessonStatus,
    deleteLesson,
    addTuition,
    updateTuitionStatus,
    deleteTuition,
    resetDemoData,
  }
}
