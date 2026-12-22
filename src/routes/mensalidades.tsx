import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState, type FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { formatBRL, formatShortDate, useSchoolStore } from '../data/schoolStore'
import type { Tuition, TuitionStatus } from '../types/school'

export const Route = createFileRoute('/mensalidades')({
  head: () => ({
    meta: [
      { title: 'Mensalidades — Theo Daniel School Music' },
      { name: 'description', content: 'Controle financeiro e mensalidades da Theo Daniel School Music.' },
    ],
  }),
  component: MensalidadesPage,
})

const STATUS_LABELS: Record<TuitionStatus, string> = {
  pago: 'Pago',
  pendente: 'Pendente',
  atrasado: 'Em atraso',
}

const STATUS_STYLES: Record<TuitionStatus, string> = {
  pago: 'border-emerald-700/60 bg-emerald-950/70 text-emerald-200',
  pendente: 'border-amber-700/60 bg-amber-950/60 text-amber-200',
  atrasado: 'border-felt bg-felt/30 text-felt-foreground',
}

function MensalidadesPage() {
  const { db, addTuition, updateTuitionStatus, deleteTuition } = useSchoolStore()
  const [statusFilter, setStatusFilter] = useState<'todos' | TuitionStatus>('todos')
  const [showForm, setShowForm] = useState(false)

  const [studentId, setStudentId] = useState(db.students[0]?.id ?? '')
  const [monthLabel, setMonthLabel] = useState('Jan/2027')
  const [amount, setAmount] = useState('320')
  const [dueDate, setDueDate] = useState('2027-01-10')
  const [method, setMethod] = useState<NonNullable<Tuition['method']>>('Pix')

  const studentsById = useMemo(
    () => new Map(db.students.map((s) => [s.id, s])),
    [db.students],
  )

  const totals = useMemo(() => {
    return db.tuitions.reduce(
      (acc, item) => {
        if (item.status === 'pago') acc.pago += item.amount
        else if (item.status === 'pendente') acc.pendente += item.amount
        else acc.atrasado += item.amount
        return acc
      },
      { pago: 0, pendente: 0, atrasado: 0 },
    )
  }, [db.tuitions])

  const filtered = useMemo(() => {
    return db.tuitions.filter((item) =>
      statusFilter === 'todos' ? true : item.status === statusFilter,
    )
  }, [db.tuitions, statusFilter])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const resolvedStudent = studentId || db.students[0]?.id
    if (!resolvedStudent) return

    addTuition({
      studentId: resolvedStudent,
      monthLabel: monthLabel.trim() || 'Jan/2027',
      amount: Number(amount) || 0,
      dueDate,
      status: 'pendente',
      method,
    })

    setShowForm(false)
  }

  return (
    <AppShell
      eyebrow="Financeiro"
      title="Mensalidades"
      description="Acompanhe recebimentos, vencimentos e cobranças em aberto."
      action={
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="cursor-pointer rounded-lg bg-felt px-4 py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
        >
          {showForm ? 'Fechar formulário' : '+ Nova cobrança'}
        </button>
      }
    >
      {/* Financial Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Recebido</p>
          <p className="mt-1.5 font-display text-3xl tabular-nums text-emerald-200">
            {formatBRL(totals.pago)}
          </p>
        </div>
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Pendente</p>
          <p className="mt-1.5 font-display text-3xl tabular-nums text-amber-200">
            {formatBRL(totals.pendente)}
          </p>
        </div>
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Em atraso</p>
          <p className="mt-1.5 font-display text-3xl tabular-nums text-band-foreground">
            {formatBRL(totals.atrasado)}
          </p>
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-band-border bg-band-surface p-5 sm:grid-cols-2 lg:grid-cols-5"
        >
          <h2 className="sm:col-span-2 lg:col-span-5 font-display text-2xl text-band-foreground">
            Lançar mensalidade
          </h2>

          <div>
            <label htmlFor="tuition-student" className="mb-1 block text-xs text-band-muted">
              Aluno
            </label>
            <select
              id="tuition-student"
              value={studentId}
              onChange={(e) => {
                const id = e.target.value
                setStudentId(id)
                const match = studentsById.get(id)
                if (match) setAmount(String(match.monthlyFee))
              }}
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
            <label htmlFor="tuition-month" className="mb-1 block text-xs text-band-muted">
              Referência
            </label>
            <input
              id="tuition-month"
              type="text"
              required
              value={monthLabel}
              onChange={(e) => setMonthLabel(e.target.value)}
              placeholder="Jan/2027"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tuition-amount" className="mb-1 block text-xs text-band-muted">
              Valor (R$)
            </label>
            <input
              id="tuition-amount"
              type="number"
              min={0}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tuition-due" className="mb-1 block text-xs text-band-muted">
              Vencimento
            </label>
            <input
              id="tuition-due"
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="tuition-method" className="mb-1 block text-xs text-band-muted">
              Forma preferida
            </label>
            <select
              id="tuition-method"
              value={method}
              onChange={(e) => setMethod(e.target.value as NonNullable<Tuition['method']>)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            >
              <option value="Pix">Pix</option>
              <option value="Cartão">Cartão</option>
              <option value="Boleto">Boleto</option>
              <option value="Dinheiro">Dinheiro</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-5">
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
              Lançar cobrança
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="mt-6 flex flex-wrap gap-1.5">
        {(
          [
            { key: 'todos', label: 'Todas' },
            { key: 'atrasado', label: 'Em atraso' },
            { key: 'pendente', label: 'Pendentes' },
            { key: 'pago', label: 'Pagas' },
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

      {/* Tuition Table / Responsive Cards */}
      <div className="mt-5 space-y-2.5">
        {filtered.map((item) => {
          const student = studentsById.get(item.studentId)
          return (
            <div
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-band-border bg-band-surface px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-band-foreground">
                    {student?.name ?? 'Aluno removido'}
                  </p>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[item.status]}`}
                  >
                    {STATUS_LABELS[item.status]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-band-muted">
                  {item.monthLabel} · Venc. {formatShortDate(item.dueDate)}
                  {item.paidAt ? ` · Pago em ${formatShortDate(item.paidAt)}` : ''}
                  {item.method ? ` · ${item.method}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <span className="font-mono text-sm font-semibold tabular-nums text-band-foreground">
                  {formatBRL(item.amount)}
                </span>

                {item.status !== 'pago' ? (
                  <button
                    type="button"
                    onClick={() => updateTuitionStatus(item.id, 'pago', item.method ?? 'Pix')}
                    className="cursor-pointer rounded-md bg-key px-3 py-1.5 text-xs font-semibold text-key-foreground transition-colors hover:bg-key-hover"
                  >
                    Marcar pago
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => updateTuitionStatus(item.id, 'pendente')}
                    className="cursor-pointer rounded-md border border-band-border px-3 py-1.5 text-xs text-band-muted transition-colors hover:text-band-foreground"
                  >
                    Reabrir
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => deleteTuition(item.id)}
                  className="cursor-pointer rounded-md border border-band-border px-2.5 py-1.5 text-xs text-band-muted transition-colors hover:border-felt hover:text-band-foreground"
                >
                  Remover
                </button>
              </div>
            </div>
          )
        })}

        {filtered.length === 0 && (
          <p className="rounded-xl border border-dashed border-band-border px-4 py-10 text-center text-sm text-band-muted">
            Nenhuma mensalidade encontrada para este filtro.
          </p>
        )}
      </div>
    </AppShell>
  )
}
