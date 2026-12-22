import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState, type FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { formatBRL, useSchoolStore } from '../data/schoolStore'
import { INSTRUMENTS, type Instrument } from '../types/school'

export const Route = createFileRoute('/alunos')({
  head: () => ({
    meta: [
      { title: 'Alunos — Theo Daniel School Music' },
      { name: 'description', content: 'Cadastro e acompanhamento de alunos da Theo Daniel School Music.' },
    ],
  }),
  component: AlunosPage,
})

function AlunosPage() {
  const { db, addStudent, toggleStudentActive, deleteStudent } = useSchoolStore()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ativos' | 'inativos' | 'todos'>('ativos')
  const [showForm, setShowForm] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [instrument, setInstrument] = useState<Instrument>('Piano')
  const [teacherId, setTeacherId] = useState(db.teachers[0]?.id ?? '')
  const [monthlyFee, setMonthlyFee] = useState('320')
  const [dueDay, setDueDay] = useState('10')
  const [notes, setNotes] = useState('')

  const teachersById = useMemo(
    () => new Map(db.teachers.map((t) => [t.id, t])),
    [db.teachers],
  )

  const filteredStudents = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return db.students
      .filter((s) => {
        if (statusFilter === 'ativos') return s.active
        if (statusFilter === 'inativos') return !s.active
        return true
      })
      .filter((s) => {
        if (!normalized) return true
        return (
          s.name.toLowerCase().includes(normalized) ||
          s.instrument.toLowerCase().includes(normalized) ||
          s.email.toLowerCase().includes(normalized)
        )
      })
  }, [db.students, query, statusFilter])

  const activeCount = useMemo(() => db.students.filter((s) => s.active).length, [db.students])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) return

    addStudent({
      name: name.trim(),
      email: email.trim() || 'sem-email@theodaniel.school',
      phone: phone.trim() || '—',
      instrument,
      teacherId: teacherId || db.teachers[0]?.id || '',
      monthlyFee: Number(monthlyFee) || 0,
      dueDay: Math.min(28, Math.max(1, Number(dueDay) || 10)),
      active: true,
      notes: notes.trim() || undefined,
    })

    setName('')
    setEmail('')
    setPhone('')
    setNotes('')
    setShowForm(false)
  }

  return (
    <AppShell
      eyebrow="Matrículas"
      title="Alunos"
      description={`${activeCount} ${activeCount === 1 ? 'aluno ativo' : 'alunos ativos'} de ${db.students.length} cadastrados na escola.`}
      action={
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="cursor-pointer rounded-lg bg-felt px-4 py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
        >
          {showForm ? 'Fechar formulário' : '+ Novo aluno'}
        </button>
      }
    >
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-band-border bg-band-surface p-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <h2 className="sm:col-span-2 lg:col-span-3 font-display text-2xl text-band-foreground">
            Cadastrar aluno
          </h2>

          <div>
            <label htmlFor="student-name" className="mb-1 block text-xs text-band-muted">
              Nome completo
            </label>
            <input
              id="student-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Clara Mendes"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="student-email" className="mb-1 block text-xs text-band-muted">
              E-mail
            </label>
            <input
              id="student-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="clara@email.com"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="student-phone" className="mb-1 block text-xs text-band-muted">
              Telefone / WhatsApp
            </label>
            <input
              id="student-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(11) 99999-0000"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="student-instrument" className="mb-1 block text-xs text-band-muted">
              Instrumento
            </label>
            <select
              id="student-instrument"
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
            <label htmlFor="student-teacher" className="mb-1 block text-xs text-band-muted">
              Professor responsável
            </label>
            <select
              id="student-teacher"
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

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="student-fee" className="mb-1 block text-xs text-band-muted">
                Mensalidade (R$)
              </label>
              <input
                id="student-fee"
                type="number"
                min={0}
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(e.target.value)}
                className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="student-due" className="mb-1 block text-xs text-band-muted">
                Dia venc.
              </label>
              <input
                id="student-due"
                type="number"
                min={1}
                max={28}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
              />
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="student-notes" className="mb-1 block text-xs text-band-muted">
              Observações pedagógicas (opcional)
            </label>
            <input
              id="student-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Nível intermediário, prefere aulas à tarde"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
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
              Salvar aluno
            </button>
          </div>
        </form>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nome, instrumento ou e-mail..."
          className="w-full rounded-lg border border-band-border bg-band-surface px-3.5 py-2 text-sm text-band-foreground placeholder:text-band-muted/70 focus:border-felt focus:outline-none sm:max-w-sm"
        />

        <div className="flex gap-1.5">
          {(
            [
              { key: 'ativos', label: 'Ativos' },
              { key: 'inativos', label: 'Inativos' },
              { key: 'todos', label: 'Todos' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setStatusFilter(item.key)}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === item.key
                  ? 'bg-key text-key-foreground'
                  : 'border border-band-border bg-band-surface text-band-muted hover:text-band-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Students Grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredStudents.map((student) => {
          const teacher = teachersById.get(student.teacherId)
          return (
            <article
              key={student.id}
              className="flex flex-col justify-between rounded-xl border border-band-border bg-band-surface p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-2xl leading-tight text-band-foreground">
                      {student.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-band-muted">
                      {student.instrument} · Prof. {teacher?.name ?? '—'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-2.5 py-0.5 text-xs font-medium ${
                      student.active
                        ? 'bg-emerald-950/70 text-emerald-200 border border-emerald-700/60'
                        : 'bg-band text-band-muted border border-band-border'
                    }`}
                  >
                    {student.active ? 'Ativo' : 'Inativo'}
                  </span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-band-border pt-3 text-xs">
                  <div>
                    <dt className="text-band-muted">Mensalidade</dt>
                    <dd className="mt-0.5 font-medium tabular-nums text-band-foreground">
                      {formatBRL(student.monthlyFee)} (dia {student.dueDay})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-band-muted">Contato</dt>
                    <dd className="mt-0.5 truncate text-band-foreground">{student.phone}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-band-muted">E-mail</dt>
                    <dd className="mt-0.5 truncate text-band-foreground">{student.email}</dd>
                  </div>
                </dl>

                {student.notes && (
                  <p className="mt-3 text-xs leading-relaxed text-band-muted">{student.notes}</p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-end gap-2 border-t border-band-border pt-3">
                <button
                  type="button"
                  onClick={() => toggleStudentActive(student.id)}
                  className="cursor-pointer rounded-md border border-band-border px-3 py-1.5 text-xs text-band-muted transition-colors hover:text-band-foreground"
                >
                  {student.active ? 'Trancar / Inativar' : 'Reativar'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteStudent(student.id)}
                  className="cursor-pointer rounded-md border border-band-border px-3 py-1.5 text-xs text-band-muted transition-colors hover:border-felt hover:text-band-foreground"
                >
                  Excluir
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {filteredStudents.length === 0 && (
        <p className="mt-6 rounded-xl border border-dashed border-band-border px-4 py-10 text-center text-sm text-band-muted">
          Nenhum aluno encontrado.
        </p>
      )}
    </AppShell>
  )
}
