import { createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { useSchoolStore } from '../data/schoolStore'
import { INSTRUMENTS, type Instrument } from '../types/school'

export const Route = createFileRoute('/professores')({
  head: () => ({
    meta: [
      { title: 'Professores — Theo Daniel School Music' },
      {
        name: 'description',
        content: 'Equipe docente, instrumentos e disponibilidade da Theo Daniel School Music.',
      },
    ],
  }),
  component: ProfessoresPage,
})

function ProfessoresPage() {
  const { db, addTeacher, toggleTeacherActive } = useSchoolStore()
  const [showForm, setShowForm] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [availability, setAvailability] = useState('Seg a Sex · 14h–20h')
  const [selectedInstruments, setSelectedInstruments] = useState<Instrument[]>(['Piano'])

  const toggleInstrumentChoice = (instrument: Instrument) => {
    setSelectedInstruments((prev) =>
      prev.includes(instrument)
        ? prev.length > 1
          ? prev.filter((item) => item !== instrument)
          : prev
        : [...prev, instrument],
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) return

    addTeacher({
      name: name.trim(),
      email: email.trim() || 'docente@theodaniel.school',
      phone: phone.trim() || '—',
      instruments: selectedInstruments,
      availability: availability.trim() || 'Sob consulta',
      active: true,
    })

    setName('')
    setEmail('')
    setPhone('')
    setSelectedInstruments(['Piano'])
    setShowForm(false)
  }

  return (
    <AppShell
      eyebrow="Equipe docente"
      title="Professores"
      description="Instrumentos ministrados, horários disponíveis e carga semanal por docente."
      action={
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="cursor-pointer rounded-lg bg-felt px-4 py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
        >
          {showForm ? 'Fechar formulário' : '+ Novo professor'}
        </button>
      }
    >
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-band-border bg-band-surface p-5 sm:grid-cols-2"
        >
          <h2 className="sm:col-span-2 font-display text-2xl text-band-foreground">
            Cadastrar professor
          </h2>

          <div>
            <label htmlFor="teacher-name" className="mb-1 block text-xs text-band-muted">
              Nome completo
            </label>
            <input
              id="teacher-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: André Oliveira"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="teacher-email" className="mb-1 block text-xs text-band-muted">
              E-mail
            </label>
            <input
              id="teacher-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="andre@theodaniel.school"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="teacher-phone" className="mb-1 block text-xs text-band-muted">
              Telefone
            </label>
            <input
              id="teacher-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(11) 98888-0000"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="teacher-availability" className="mb-1 block text-xs text-band-muted">
              Disponibilidade
            </label>
            <input
              id="teacher-availability"
              type="text"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            />
          </div>

          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-xs text-band-muted">Instrumentos</legend>
            <div className="flex flex-wrap gap-2">
              {INSTRUMENTS.map((inst) => {
                const selected = selectedInstruments.includes(inst)
                return (
                  <button
                    key={inst}
                    type="button"
                    onClick={() => toggleInstrumentChoice(inst)}
                    className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-felt bg-felt text-felt-foreground'
                        : 'border-band-border bg-band text-band-muted hover:text-band-foreground'
                    }`}
                  >
                    {inst}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="flex justify-end gap-2 sm:col-span-2">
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
              Salvar professor
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {db.teachers.map((teacher) => {
          const activeStudents = db.students.filter(
            (s) => s.teacherId === teacher.id && s.active,
          ).length
          const weeklyLessons = db.lessons.filter((l) => l.teacherId === teacher.id).length

          return (
            <article
              key={teacher.id}
              className="flex flex-col justify-between rounded-xl border border-band-border bg-band-surface p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl leading-tight text-band-foreground">
                      {teacher.name}
                    </h2>
                    <p className="mt-1 text-xs text-band-muted">{teacher.availability}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-2.5 py-0.5 text-xs font-medium ${
                      teacher.active
                        ? 'border-emerald-700/60 bg-emerald-950/70 text-emerald-200'
                        : 'border-band-border bg-band text-band-muted'
                    }`}
                  >
                    {teacher.active ? 'Ativo' : 'Afastado'}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {teacher.instruments.map((inst) => (
                    <span
                      key={inst}
                      className="rounded-md bg-key px-2.5 py-1 text-xs font-medium text-key-foreground"
                    >
                      {inst}
                    </span>
                  ))}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-band-border pt-3 text-xs">
                  <div>
                    <dt className="text-band-muted">Alunos ativos</dt>
                    <dd className="mt-0.5 font-medium text-band-foreground">{activeStudents}</dd>
                  </div>
                  <div>
                    <dt className="text-band-muted">Aulas / semana</dt>
                    <dd className="mt-0.5 font-medium text-band-foreground">{weeklyLessons}</dd>
                  </div>
                  <div>
                    <dt className="text-band-muted">Telefone</dt>
                    <dd className="mt-0.5 text-band-foreground">{teacher.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-band-muted">E-mail</dt>
                    <dd className="mt-0.5 truncate text-band-foreground">{teacher.email}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 flex justify-end border-t border-band-border pt-3">
                <button
                  type="button"
                  onClick={() => toggleTeacherActive(teacher.id)}
                  className="cursor-pointer rounded-md border border-band-border px-3 py-1.5 text-xs text-band-muted transition-colors hover:text-band-foreground"
                >
                  {teacher.active ? 'Marcar como afastado' : 'Reativar docente'}
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </AppShell>
  )
}
