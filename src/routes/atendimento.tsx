import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState, type FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { useSchoolStore } from '../data/schoolStore'
import type {
  SupportCategory,
  SupportPriority,
  SupportRole,
  SupportStatus,
} from '../types/school'

export const Route = createFileRoute('/atendimento')({
  head: () => ({
    meta: [
      { title: 'Atendimento — Theo Daniel School Music' },
      {
        name: 'description',
        content:
          'Canal de atendimento direto para alunos e professores da Theo Daniel School Music.',
      },
    ],
  }),
  component: AtendimentoPage,
})

const CATEGORY_LABELS: Record<SupportCategory, string> = {
  agenda: 'Agenda / Remarcação',
  financeiro: 'Financeiro',
  pedagogico: 'Pedagógico',
  sala_equipamento: 'Sala / Equipamento',
  geral: 'Geral',
}

const STATUS_LABELS: Record<SupportStatus, string> = {
  aberto: 'Aberto',
  em_atendimento: 'Em atendimento',
  resolvido: 'Resolvido',
}

const STATUS_STYLES: Record<SupportStatus, string> = {
  aberto: 'border-felt bg-felt/25 text-felt-foreground',
  em_atendimento: 'border-amber-700/60 bg-amber-950/60 text-amber-200',
  resolvido: 'border-emerald-700/60 bg-emerald-950/70 text-emerald-200',
}

const ROLE_LABELS: Record<SupportRole, string> = {
  aluno: 'Aluno',
  professor: 'Professor',
  secretaria: 'Secretaria',
}

function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

function AtendimentoPage() {
  const { db, addTicket, addTicketMessage, updateTicketStatus, deleteTicket } = useSchoolStore()

  const [roleFilter, setRoleFilter] = useState<'todos' | 'aluno' | 'professor'>('todos')
  const [statusFilter, setStatusFilter] = useState<'todos' | SupportStatus>('todos')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(db.tickets[0]?.id ?? null)
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [showForm, setShowForm] = useState(false)

  // Form state for new ticket
  const [requesterRole, setRequesterRole] = useState<'aluno' | 'professor'>('aluno')
  const [selectedRequesterName, setSelectedRequesterName] = useState('')
  const [customRequesterName, setCustomRequesterName] = useState('')
  const [category, setCategory] = useState<SupportCategory>('agenda')
  const [priority, setPriority] = useState<SupportPriority>('normal')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  // Reply state
  const [replyRole, setReplyRole] = useState<SupportRole>('secretaria')
  const [replyBody, setReplyBody] = useState('')

  const counts = useMemo(
    () => ({
      abertos: db.tickets.filter((t) => t.status === 'aberto').length,
      emAtendimento: db.tickets.filter((t) => t.status === 'em_atendimento').length,
      resolvidos: db.tickets.filter((t) => t.status === 'resolvido').length,
    }),
    [db.tickets],
  )

  const filteredTickets = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return db.tickets
      .filter((t) => (roleFilter === 'todos' ? true : t.requesterRole === roleFilter))
      .filter((t) => (statusFilter === 'todos' ? true : t.status === statusFilter))
      .filter((t) => {
        if (!normalized) return true
        return (
          t.subject.toLowerCase().includes(normalized) ||
          t.requesterName.toLowerCase().includes(normalized) ||
          CATEGORY_LABELS[t.category].toLowerCase().includes(normalized)
        )
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db.tickets, roleFilter, statusFilter, query])

  const activeTicket = useMemo(() => {
    if (selectedId) {
      const match = filteredTickets.find((t) => t.id === selectedId)
      if (match) return match
    }
    return filteredTickets[0] ?? null
  }, [filteredTickets, selectedId])

  const directoryOptions = useMemo(() => {
    return requesterRole === 'aluno'
      ? db.students.map((s) => s.name)
      : db.teachers.map((t) => t.name)
  }, [db.students, db.teachers, requesterRole])

  const handleCreateTicket = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!subject.trim() || !body.trim()) return

    const resolvedName =
      customRequesterName.trim() ||
      selectedRequesterName ||
      directoryOptions[0] ||
      (requesterRole === 'aluno' ? 'Aluno' : 'Professor')

    const created = addTicket({
      subject: subject.trim(),
      category,
      requesterName: resolvedName,
      requesterRole,
      priority,
      body: body.trim(),
    })

    setSubject('')
    setBody('')
    setCustomRequesterName('')
    setShowForm(false)
    setRoleFilter('todos')
    setStatusFilter('todos')
    setSelectedId(created.id)
    setMobileDetailOpen(true)
  }

  const effectiveReplyRole: SupportRole =
    activeTicket && replyRole !== 'secretaria' ? activeTicket.requesterRole : 'secretaria'

  const handleSendReply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!activeTicket || !replyBody.trim()) return

    const senderName =
      effectiveReplyRole === 'secretaria' ? 'Secretaria' : activeTicket.requesterName

    addTicketMessage(activeTicket.id, {
      senderName,
      senderRole: effectiveReplyRole,
      body: replyBody.trim(),
    })

    setReplyBody('')
  }

  const handleDeleteTicket = (id: string) => {
    deleteTicket(id)
    if (selectedId === id) {
      setSelectedId(null)
      setMobileDetailOpen(false)
    }
  }

  return (
    <AppShell
      eyebrow="Comunicação"
      title="Canal de atendimento"
      description="Dúvidas, remarcações, avisos de sala e solicitações de alunos e professores em um único histórico."
      action={
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="cursor-pointer rounded-lg bg-felt px-4 py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
        >
          {showForm ? 'Fechar formulário' : '+ Novo chamado'}
        </button>
      }
    >
      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Abertos</p>
          <p className="mt-1.5 font-display text-3xl text-band-foreground">{counts.abertos}</p>
        </div>
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Em atendimento</p>
          <p className="mt-1.5 font-display text-3xl text-amber-200">{counts.emAtendimento}</p>
        </div>
        <div className="rounded-xl border border-band-border bg-band-surface px-5 py-4">
          <p className="text-xs uppercase tracking-[0.2em] text-band-muted">Resolvidos</p>
          <p className="mt-1.5 font-display text-3xl text-emerald-200">{counts.resolvidos}</p>
        </div>
      </div>

      {/* New Ticket Form */}
      {showForm && (
        <form
          onSubmit={handleCreateTicket}
          className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-band-border bg-band-surface p-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <h2 className="font-display text-2xl text-band-foreground sm:col-span-2 lg:col-span-4">
            Abrir novo chamado
          </h2>

          <div>
            <label htmlFor="ticket-role" className="mb-1 block text-xs text-band-muted">
              Quem está abrindo
            </label>
            <select
              id="ticket-role"
              value={requesterRole}
              onChange={(e) => {
                setRequesterRole(e.target.value as 'aluno' | 'professor')
                setSelectedRequesterName('')
              }}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            >
              <option value="aluno">Aluno</option>
              <option value="professor">Professor</option>
            </select>
          </div>

          <div>
            <label htmlFor="ticket-requester" className="mb-1 block text-xs text-band-muted">
              Selecionar {requesterRole}
            </label>
            <select
              id="ticket-requester"
              value={selectedRequesterName}
              onChange={(e) => setSelectedRequesterName(e.target.value)}
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
            >
              <option value="">Escolher da lista...</option>
              {directoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ticket-custom-name" className="mb-1 block text-xs text-band-muted">
              Ou informar outro nome
            </label>
            <input
              id="ticket-custom-name"
              type="text"
              value={customRequesterName}
              onChange={(e) => setCustomRequesterName(e.target.value)}
              placeholder="Opcional"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ticket-category" className="mb-1 block text-xs text-band-muted">
                Assunto
              </label>
              <select
                id="ticket-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SupportCategory)}
                className="w-full rounded-lg border border-band-border bg-band px-2.5 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
              >
                {(Object.keys(CATEGORY_LABELS) as SupportCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ticket-priority" className="mb-1 block text-xs text-band-muted">
                Prioridade
              </label>
              <select
                id="ticket-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as SupportPriority)}
                className="w-full rounded-lg border border-band-border bg-band px-2.5 py-2 text-sm text-band-foreground focus:border-felt focus:outline-none"
              >
                <option value="normal">Normal</option>
                <option value="alta">Alta</option>
              </select>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="ticket-subject" className="mb-1 block text-xs text-band-muted">
              Título do chamado
            </label>
            <input
              id="ticket-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Ex.: Dúvida sobre horário de aula ou manutenção de sala"
              className="w-full rounded-lg border border-band-border bg-band px-3 py-2 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="ticket-body" className="mb-1 block text-xs text-band-muted">
              Mensagem
            </label>
            <textarea
              id="ticket-body"
              rows={3}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Descreva sua solicitação com data, sala ou detalhes úteis..."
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
              Enviar chamado
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por assunto, nome ou categoria..."
          className="w-full rounded-lg border border-band-border bg-band-surface px-3.5 py-2 text-sm text-band-foreground placeholder:text-band-muted/70 focus:border-felt focus:outline-none lg:max-w-sm"
        />

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 rounded-lg border border-band-border bg-band-surface p-0.5 text-xs">
            {(
              [
                { key: 'todos', label: 'Todos' },
                { key: 'aluno', label: 'Alunos' },
                { key: 'professor', label: 'Professores' },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setRoleFilter(item.key)}
                className={`cursor-pointer rounded-md px-2.5 py-1 font-medium transition-colors ${
                  roleFilter === item.key
                    ? 'bg-key text-key-foreground'
                    : 'text-band-muted hover:text-band-foreground'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filtrar por status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'todos' | SupportStatus)}
            className="rounded-lg border border-band-border bg-band-surface px-3 py-1.5 text-xs text-band-foreground focus:border-felt focus:outline-none"
          >
            <option value="todos">Todos os status</option>
            <option value="aberto">Abertos</option>
            <option value="em_atendimento">Em atendimento</option>
            <option value="resolvido">Resolvidos</option>
          </select>
        </div>
      </div>

      {/* Master-Detail Support Workspace */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Ticket List */}
        <section
          aria-label="Lista de chamados"
          className={`space-y-2.5 lg:col-span-5 ${mobileDetailOpen ? 'hidden lg:block' : 'block'}`}
        >
          {filteredTickets.length === 0 ? (
            <p className="rounded-xl border border-dashed border-band-border px-4 py-10 text-center text-sm text-band-muted">
              Nenhum chamado encontrado para os filtros atuais.
            </p>
          ) : (
            filteredTickets.map((ticket) => {
              const selected = activeTicket?.id === ticket.id
              const lastMessage = ticket.messages[ticket.messages.length - 1]
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(ticket.id)
                    setMobileDetailOpen(true)
                  }}
                  className={`w-full cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-felt bg-band-surface'
                      : 'border-band-border bg-band-surface/70 hover:bg-band-surface'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-band-muted">
                      {ROLE_LABELS[ticket.requesterRole]} · {CATEGORY_LABELS[ticket.category]}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[ticket.status]}`}
                    >
                      {STATUS_LABELS[ticket.status]}
                    </span>
                  </div>

                  <h2 className="mt-2 font-medium leading-snug text-band-foreground">
                    {ticket.subject}
                  </h2>

                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-band-muted">
                    {lastMessage?.body}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-band-muted/85">
                    <span>
                      {ticket.requesterName}
                      {ticket.priority === 'alta' ? ' · Prioridade alta' : ''}
                    </span>
                    <span className="tabular-nums">{formatDateTime(ticket.updatedAt)}</span>
                  </div>
                </button>
              )
            })
          )}
        </section>

        {/* Conversation Detail */}
        <section
          aria-label="Conversa do chamado"
          className={`flex min-h-[420px] flex-col rounded-xl border border-band-border bg-band-surface lg:col-span-7 ${
            mobileDetailOpen ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!activeTicket ? (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-band-muted">
              Selecione um chamado ao lado para acompanhar ou responder a conversa.
            </div>
          ) : (
            <>
              <div className="border-b border-band-border p-5">
                <button
                  type="button"
                  onClick={() => setMobileDetailOpen(false)}
                  className="mb-3 inline-flex cursor-pointer items-center gap-1.5 text-xs text-band-muted hover:text-band-foreground lg:hidden"
                >
                  &larr; Voltar aos chamados
                </button>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-[0.25em] text-band-muted">
                      {ROLE_LABELS[activeTicket.requesterRole]} ·{' '}
                      {CATEGORY_LABELS[activeTicket.category]}
                    </p>
                    <h2 className="mt-1.5 font-display text-2xl leading-tight text-band-foreground sm:text-3xl">
                      {activeTicket.subject}
                    </h2>
                    <p className="mt-1 text-xs text-band-muted">
                      Aberto por <span className="text-band-foreground">{activeTicket.requesterName}</span>{' '}
                      em {formatDateTime(activeTicket.createdAt)}
                      {activeTicket.priority === 'alta' ? ' · Prioridade alta' : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label="Alterar status do chamado"
                      value={activeTicket.status}
                      onChange={(e) =>
                        updateTicketStatus(activeTicket.id, e.target.value as SupportStatus)
                      }
                      className={`cursor-pointer rounded-md border px-2.5 py-1.5 text-xs font-medium focus:outline-none ${STATUS_STYLES[activeTicket.status]}`}
                    >
                      {(Object.keys(STATUS_LABELS) as SupportStatus[]).map((statusKey) => (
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
                      onClick={() => handleDeleteTicket(activeTicket.id)}
                      className="cursor-pointer rounded-md border border-band-border px-2.5 py-1.5 text-xs text-band-muted transition-colors hover:border-felt hover:text-band-foreground"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {activeTicket.messages.map((message) => {
                  const isStaff = message.senderRole === 'secretaria'
                  return (
                    <div
                      key={message.id}
                      className={`flex flex-col ${isStaff ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-xl border px-4 py-3 text-sm leading-relaxed sm:max-w-[82%] ${
                          isStaff
                            ? 'border-felt bg-felt/25 text-band-foreground'
                            : 'border-band-border bg-band text-band-foreground'
                        }`}
                      >
                        <div className="mb-1 flex items-center gap-2 text-[11px] text-band-muted">
                          <span className="font-semibold text-band-foreground">
                            {message.senderName}
                          </span>
                          <span>{ROLE_LABELS[message.senderRole]}</span>
                          <span className="tabular-nums">{formatDateTime(message.createdAt)}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{message.body}</p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Reply Composer */}
              <form
                onSubmit={handleSendReply}
                className="border-t border-band-border p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-band-muted">
                  <label className="inline-flex items-center gap-2">
                    <span>Responder como</span>
                    <select
                      value={effectiveReplyRole}
                      onChange={(e) => setReplyRole(e.target.value as SupportRole)}
                      className="rounded-md border border-band-border bg-band px-2.5 py-1 text-xs text-band-foreground focus:border-felt focus:outline-none"
                    >
                      <option value="secretaria">Secretaria</option>
                      <option value={activeTicket.requesterRole}>
                        {activeTicket.requesterName} ({ROLE_LABELS[activeTicket.requesterRole]})
                      </option>
                    </select>
                  </label>
                  <span>{activeTicket.messages.length} mensag{activeTicket.messages.length === 1 ? 'em' : 'ens'}</span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder="Escreva uma resposta..."
                    className="min-w-0 flex-1 rounded-lg border border-band-border bg-band px-3.5 py-2.5 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 cursor-pointer rounded-lg bg-felt px-4 py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
                  >
                    Enviar
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </AppShell>
  )
}
