import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'

export const Route = createFileRoute('/auth')({
  head: () => ({
    meta: [
      { title: 'Entrar — Theo Daniel School Music' },
      {
        name: 'description',
        content: 'Acesse o portal de aulas, alunos, professores e mensalidades da Theo Daniel School Music.',
      },
    ],
  }),
  component: AuthPage,
})

function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [message, setMessage] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage(
      'Estrutura de login pronta. Conecte seu provedor de autenticação (ex.: Firebase Auth ou Supabase) para ativar o acesso real.',
    )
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
          <p className="text-xs uppercase tracking-[0.35em] text-band-muted">
            Portal da Escola
          </p>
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
              onClick={() => {
                setMode('login')
                setMessage(null)
              }}
              className={`rounded-md py-2 transition-colors ${
                mode === 'login'
                  ? 'bg-felt text-felt-foreground'
                  : 'text-band-muted hover:text-band-foreground'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register')
                setMessage(null)
              }}
              className={`rounded-md py-2 transition-colors ${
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
              className="w-full rounded-lg bg-felt py-2.5 text-sm font-semibold text-felt-foreground transition-colors hover:bg-felt-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-foreground"
            >
              {mode === 'login' ? 'Entrar' : 'Continuar'}
            </button>
          </form>

          {message && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-band-border bg-band px-3.5 py-2.5 text-xs leading-relaxed text-band-muted"
            >
              {message}
            </p>
          )}
        </div>
      </section>

      <div aria-hidden="true" className="h-[3px] bg-felt" />
    </main>
  )
}
