import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { setDemoSession } from '../data/schoolStore'

export const Route = createFileRoute('/auth')({
  head: () => ({
    meta: [
      { title: 'Entrar — Theo Daniel School Music' },
      {
        name: 'description',
        content:
          'Acesse o portal de aulas, alunos, professores e mensalidades da Theo Daniel School Music.',
      },
    ],
  }),
  component: AuthPage,
})

function AuthPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const enterPanel = (sessionName: string, sessionEmail: string) => {
    setDemoSession({
      name: sessionName,
      email: sessionEmail,
      role: 'admin',
    })
    navigate({ to: '/aulas' })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const resolvedName =
      name.trim() || (email.includes('@') ? email.split('@')[0] : 'Equipe Theo Daniel')
    const resolvedEmail = email.trim() || 'demo@theodaniel.school'
    enterPanel(resolvedName, resolvedEmail)
  }

  return (
    <main className="piano-grain flex min-h-[100svh] flex-col bg-band text-band-foreground">
      <header className="flex items-center justify-between border-b border-band-border px-6 py-5 sm:px-12">
        <Link
          to="/"
          className="text-xs uppercase tracking-[0.25em] text-band-muted transition-colors hover:text-band-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt"
        >
          &larr; Theo Daniel
        </Link>
        <span className="text-xs uppercase tracking-[0.3em] text-band-muted">Acesso</span>
      </header>

      <section className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-xl border border-band-border bg-band-surface p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-band-muted">Portal da Escola</p>
          <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight">
            {mode === 'login' ? 'Entrar na conta' : 'Primeiro acesso'}
          </h1>
          <p className="mt-2 text-sm text-band-muted">
            {mode === 'login'
              ? 'Acesse aulas da semana, alunos, professores e mensalidades.'
              : 'Crie seu acesso como aluno ou membro da equipe.'}
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-lg border border-band-border bg-band p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`cursor-pointer rounded-md py-2 transition-colors ${
                mode === 'login'
                  ? 'bg-felt text-felt-foreground'
                  : 'text-band-muted hover:text-band-foreground'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`cursor-pointer rounded-md py-2 transition-colors ${
                mode === 'register'
                  ? 'bg-felt text-felt-foreground'
                  : 'text-band-muted hover:text-band-foreground'
              }`}
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="mb-1.5 block text-xs text-band-muted">
                  Nome completo
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Ana Beatriz Souza"
                  className="w-full rounded-lg border border-band-border bg-band px-3.5 py-2.5 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-xs text-band-muted">
                E-mail
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@theodaniel.school"
                className="w-full rounded-lg border border-band-border bg-band px-3.5 py-2.5 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-xs text-band-muted">
                Senha
              </label>
              <input
                id="auth-password"
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="w-full rounded-lg border border-band-border bg-band px-3.5 py-2.5 text-sm text-band-foreground placeholder:text-band-muted/60 focus:border-felt focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer rounded-lg bg-felt py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
            >
              {mode === 'login' ? 'Entrar' : 'Continuar'}
            </button>
          </form>

          <div className="mt-5 border-t border-band-border pt-4">
            <button
              type="button"
              onClick={() => enterPanel('Theo Daniel (Demo)', 'demo@theodaniel.school')}
              className="w-full cursor-pointer rounded-lg border border-band-border bg-band py-2.5 text-xs font-medium text-band-muted transition-colors hover:border-key/40 hover:text-band-foreground"
            >
              Explorar painel em modo demonstração
            </button>
            <p className="mt-2.5 text-center text-[11px] leading-relaxed text-band-muted/80">
              Os dados atuais ficam salvos no navegador (<code>localStorage</code>), prontos para
              conectar ao Firebase ou Supabase.
            </p>
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="h-[3px] bg-felt" />
    </main>
  )
}
