import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState, type FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { useSchoolStore } from '../data/schoolStore'
import {
  DAYS_OF_WEEK,
  INSTRUMENTS,
  type DayOfWeek,
  type Instrument,
  type LessonStatus,
} from '../types/school'

export const Route = createFileRoute('/aulas')({
  head: () => ({
    meta: [
      { title: 'Aulas da semana — Theo Daniel School Music' },
      { name: 'description', content: 'Grade semanal de aulas da Theo Daniel School Music.' },
    ],
  }),
  component: AulasPage,
})

const STATUS_LABELS: Record<LessonStatus, string> = {
  agendada: 'Agendada',
  concluida: 'Concluída',
  remarcada: 'Remarcada',
  falta: 'Falta',
}

const STATUS_STYLES: Record<LessonStatus, string> = {
  agendada: 'border-band-border bg-band text-band-foreground',
  concluida: 'border-emerald-700/60 bg-emerald-950/60 text-emerald-200',
  remarcada: 'border-amber-700/60 bg-amber-950/60 text-amber-200',
  falta: 'border-felt bg-felt/25 text-felt-foreground',
}

function AulasPage() {
  const { db, addLesson, updateLessonStatus, deleteLesson } = useSchoolStore()
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | 'todos'>('todos')
  const [selectedTeacher, setSelectedTeacher] = useState<string>('todos')
  const [showForm, setShowForm] = useState(false)

  const [studentId, setStudentId] = useState(db.students[0]?.id ?? '')
  const [teacherId, setTeacherId] = useState(db.teachers[0]?.id ?? '')
  const [instrument, setInstrument] = useState<Instrument>('Piano')
  const [day, setDay] = useState<DayOfWeek>('seg')
  const [startTime, setStartTime] = useState('16:00')
  const [durationMinutes, setDurationMinutes] = useState('50')
  const [room, setRoom] = useState('Sala 01 · Cauda')
  const [notes, setNotes] = useState('')

  const studentsById = useMemo(
    () => new Map(db.students.map((s) => [s.id, s])),
    [db.students],
  )
  const teachersById = useMemo(
    () => new Map(db.teachers.map((t) => [t.id, t])),
    [db.teachers],
  )

  const filteredLessons = useMemo(() => {
    return db.lessons
      .filter((l) => (selectedDay === 'todos' ? true : l.day === selectedDay))
      .filter((l) => (selectedTeacher === 'todos' ? true : l.teacherId === selectedTeacher))
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
  }, [db.lessons, selectedDay, selectedTeacher])

  const counts = useMemo(() => {
    return {
      total: db.lessons.length,
      concluidas: db.lessons.filter((l) => l.status === 'concluida').length,
      agendadas: db.lessons.filter((l) => l.status === 'agendada').length,
    }
  }, [db.lessons])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const resolvedStudent = studentId || db.students[0]?.id
    const resolvedTeacher = teacherId || db.teachers[0]?.id
    if (!resolvedStudent || !resolvedTeacher) return

    addLesson({
      studentId: resolvedStudent,
      teacherId: resolvedTeacher,
      instrument,
      day,
      startTime,
      durationMinutes: Number(durationMinutes) || 50,
      room: room.trim() || 'Sala 01',
      status: 'agendada',
      notes: notes.trim() || undefined,
    })

    setNotes('')
    setShowForm(false)
  }

  return (
    <AppShell
      eyebrow="Agenda"
      title="Aulas da semana"
      description="Acompanhe horários, salas, professores e presenças em um só lugar."
      action={
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="cursor-pointer rounded-lg bg-felt px-4 py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
        >
          {showForm ? 'Fechar formulário' : '+ Nova aula'}
        </button>
      }
    >
      {/* Compact Metrics Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Na semana</p>
          <p className="mt-1.5 font-display text-3xl text-band-foreground">{counts.total}</p>
        </div>
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Concluídas</p>
          <p className="mt-1.5 font-display text-3xl text-band-foreground">{counts.concluidas}</p>
        </div>
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Agendadas</p>
          <p className="mt-1.5 font-display text-3xl text-band-foreground">{counts.agendadas}</p>
        </div>
      </div>

      {/* Add Lesson Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-band-border bg-band-surface p-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <h2 className="sm:col-span-2 lg:col-span-4 font-display text-2xl text-band-foreground">
            Agendar nova aula
          </h2>

          <div>
            <label htmlFor="lesson-student" className="mb-1 block text-xs text-band-muted">
              Aluno
            </label>
            <select
              id="lesson-student"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            >
              {db.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lesson-teacher" className="mb-1 block text-xs text-band-muted">
              Professor
            </label>
            <select
              id="lesson-teacher"
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            >
              {db.teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lesson-instrument" className="mb-1 block text-xs text-band-muted">
              Instrumento
            </label>
            <select
              id="lesson-instrument"
              value={instrument}
              onChange={(e) => setInstrument(e.target.value as Instrument)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            >
              {INSTRUMENTS.map((inst) => (
                <option key={inst} value={inst}>
                  {inst}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lesson-day" className="mb-1 block text-xs text-band-muted">
              Dia
            </label>
            <select
              id="lesson-day"
              value={day}
              onChange={(e) => setDay(e.target.value as DayOfWeek)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            >
              {DAYS_OF_WEEK.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="lesson-time" className="mb-1 block text-xs text-band-muted">
              Horário
            </label>
            <input
              id="lesson-time"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lesson-duration" className="mb-1 block text-xs text-band-muted">
              Duração (min)
            </label>
            <input
              id="lesson-duration"
              type="number"
              min={20}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lesson-room" className="mb-1 block text-xs text-band-muted">
              Sala
            </label>
            <input
              id="lesson-room"
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lesson-notes" className="mb-1 block text-xs text-band-muted">
              Observação (opcional)
            </label>
            <input
              id="lesson-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Levar partitura nova"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-lg border border-band-border px-4 py-2 text-xs font-medium text-band-muted transition-colors hover:text-band-foreground"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-felt px-4 py-2 text-xs font-semibold text-felt-foreground transition-colors hover:bg-felt-hover"
            >
              Salvar aula
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedDay('todos')}
            className={`shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedDay === 'todos'
                ? 'bg-key text-key-foreground'
                : 'border border-band-border bg-band-surface text-band-muted hover:text-band-foreground'
            }`}
          >
            Todos os dias
          </button>
          {DAYS_OF_WEEK.map((d) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelectedDay(d.key)}
              className={`shrink-0 cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedDay === d.key
                  ? 'bg-key text-key-foreground'
                  : 'border border-band-border bg-band-surface text-band-muted hover:text-band-foreground'
              }`}
            >
              {d.short}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-xs text-band-muted">
          <span>Professor</span>
          <select
            value={selectedTeacher}
            onChange={(e) => setSelectedTeacher(e.target.value)}
            className="rounded-md border border-band-border bg-band-surface px-2.5 py-1.5 text-xs text-band-foreground focus:border-felt focus:outline-none"
          >
            <option value="todos">Todos</option>
            {db.teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Grouped Schedule */}
      <div className="mt-6 space-y-6">
        {DAYS_OF_WEEK.filter((d) => selectedDay === 'todos' || d.key === selectedDay).map((d) => {
          const dayLessons = filteredLessons.filter((l) => l.day === d.key)
          if (dayLessons.length === 0 && selectedDay === 'todos') return null

          return (
            <section key={d.key}>
              <h2 className="mb-3 flex items-baseline justify-between border-b border-band-border pb-2">
                <span className="font-display text-2xl text-band-foreground">{d.label}</span>
                <span className="text-xs text-band-muted">
                  {dayLessons.length} {dayLessons.length === 1 ? 'aula' : 'aulas'}
                </span>
              </h2>

              {dayLessons.length === 0 ? (
                <p className="rounded-xl border border-dashed border-band-border px-4 py-6 text-center text-sm text-band-muted">
                  Nenhuma aula encontrada para este filtro.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {dayLessons.map((lesson) => {
                    const student = studentsById.get(lesson.studentId)
                    const teacher = teachersById.get(lesson.teacherId)

                    return (
                      <div
                        key={lesson.id}
                        className="flex flex-col gap-3 rounded-xl border border-band-border bg-band-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="shrink-0 text-right tabular-nums">
                            <p className="font-mono text-sm font-semibold text-band-foreground">
                              {lesson.startTime}
                            </p>
                            <p className="text-xs text-band-muted">{lesson.durationMinutes} min</p>
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-band-foreground">
                              {student?.name ?? 'Aluno removido'} ·{' '}
                              <span className="text-band-muted">{lesson.instrument}</span>
                            </p>
                            <p className="mt-0.5 text-xs text-band-muted">
                              Prof. {teacher?.name ?? '—'} · {lesson.room}
                            </p>
                            {lesson.notes && (
                              <p className="mt-1.5 text-xs text-band-muted/85">{lesson.notes}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status da aula de ${student?.name ?? 'aluno'}`}
                            value={lesson.status}
                            onChange={(e) =>
                              updateLessonStatus(lesson.id, e.target.value as LessonStatus)
                            }
                            className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium focus:outline-none ${STATUS_STYLES[lesson.status]}`}
                          >
                            {(Object.keys(STATUS_LABELS) as LessonStatus[]).map((statusKey) => (
                              <option
                                key={statusKey}
                                value={statusKey}
                                className="bg-band text-band-foreground"
                              >
                                {STATUS_LABELS[statusKey]}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => deleteLesson(lesson.id)}
                            className="cursor-pointer rounded-md border border-band-border px-2.5 py-1 text-xs text-band-muted transition-colors hover:border-felt hover:text-band-foreground"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })}

        {filteredLessons.length === 0 && (
          <p className="rounded-xl border border-dashed border-band-border px-4 py-10 text-center text-sm text-band-muted">
            Nenhuma aula encontrada com os filtros selecionados.
          </p>
        )}
      </div>
    </AppShell>
  )
}
