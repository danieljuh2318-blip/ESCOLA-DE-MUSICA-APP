import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { getDemoSession, setDemoSession } from '../data/schoolStore'

interface AppShellProps {
  title: string
  eyebrow: string
  description?: string
  action?: ReactNode
  children: ReactNode
}

const NAV_ITEMS = [
  { to: '/aulas' as const, label: 'Aulas da semana' },
  { to: '/alunos' as const, label: 'Alunos' },
  { to: '/professores' as const, label: 'Professores' },
  { to: '/mensalidades' as const, label: 'Mensalidades' },
  { to: '/atendimento' as const, label: 'Atendimento' },
]

export function AppShell({ title, eyebrow, description, action, children }: AppShellProps) {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const session = getDemoSession()

  const handleLogout = () => {
    setDemoSession(null)
    navigate({ to: '/' })
  }

  return (
    <div className="piano-grain flex min-h-[100svh] flex-col bg-band text-band-foreground md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-band-border bg-band-surface md:flex">
        <div>
          <Link
            to="/"
            className="block border-b border-band-border px-6 py-6 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-felt"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-band-muted">
              School Music
            </p>
            <p className="mt-1 font-display text-2xl leading-none tracking-tight text-band-foreground">
              Theo Daniel
            </p>
          </Link>

          <nav aria-label="Navegação da escola" className="space-y-1 p-4">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.to
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt ${
                    active
                      ? 'bg-felt text-felt-foreground'
                      : 'text-band-muted hover:bg-band hover:text-band-foreground'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-felt-foreground"
                    />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="border-t border-band-border p-4">
          <div className="rounded-lg border border-band-border bg-band px-3.5 py-3">
            <p className="truncate text-xs font-medium text-band-foreground">
              {session?.name ?? 'Modo demonstração'}
            </p>
            <p className="mt-0.5 truncate text-xs text-band-muted">
              {session?.email ?? 'Dados salvos localmente'}
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between px-1 text-xs text-band-muted">
            <Link
              to="/privacidade"
              className="transition-colors hover:text-band-foreground"
            >
              Privacidade
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="cursor-pointer transition-colors hover:text-band-foreground"
            >
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header & Horizontal Nav */}
      <header className="sticky top-0 z-20 border-b border-band-border bg-band-surface/95 backdrop-blur md:hidden">
        <div className="flex items-center justify-between px-4 py-3.5">
          <Link to="/" className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.3em] text-band-muted">
              School Music
            </p>
            <p className="font-display text-xl leading-none text-band-foreground">
              Theo Daniel
            </p>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-band-border px-2.5 py-1 text-xs text-band-muted transition-colors hover:text-band-foreground"
          >
            Sair
          </button>
        </div>
        <nav
          aria-label="Navegação da escola"
          className="flex gap-1.5 overflow-x-auto px-4 pb-3"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-felt text-felt-foreground'
                    : 'border border-band-border bg-band text-band-muted'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
      </header>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div aria-hidden="true" className="h-[3px] w-full bg-felt" />

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
          <header className="flex flex-col gap-4 border-b border-band-border pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.35em] text-band-muted">
                {eyebrow}
              </p>
              <h1 className="mt-2 font-display text-4xl leading-none tracking-tight sm:text-5xl">
                {title}
              </h1>
              {description && (
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-band-muted">
                  {description}
                </p>
              )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </header>

          <div className="mt-7">{children}</div>
        </main>
      </div>
    </div>
  )
}
