import { createFileRoute, Link } from '@tanstack/react-router'

const PAGE_TITLE = 'Theo Daniel School Music'
const PAGE_DESCRIPTION =
  'Aulas, alunos, professores e mensalidades da Theo Daniel School Music, para a equipe e os alunos.'

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: PAGE_TITLE },
      { name: 'description', content: PAGE_DESCRIPTION },
      { property: 'og:title', content: PAGE_TITLE },
      { property: 'og:description', content: PAGE_DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:locale', content: 'pt_BR' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'theme-color', content: '#161311' },
    ],
  }),
  component: Index,
})

function Index() {
  return (
    <main className="piano-grain flex min-h-[100svh] flex-col overflow-x-hidden bg-band text-band-foreground">
      <div className="flex flex-1 flex-col justify-end px-8 pb-12 pt-16 md:px-16">
        <p className="text-xs font-medium uppercase tracking-[0.4em] text-band-muted">
          School Music
        </p>
        <h1 className="mt-3 font-display text-6xl leading-none tracking-tight md:text-8xl">
          Theo Daniel
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed text-band-muted">
          As aulas da semana, os alunos, os professores e as mensalidades da escola em um só lugar.
        </p>
      </div>

      <div aria-hidden="true" className="h-[3px] bg-felt" />

      <nav
        aria-label="Acesso principal"
        className="flex gap-[3px] bg-band px-[3px] pb-[3px]"
      >
        <Link
          to="/auth"
          className="felt-key-shadow flex h-28 flex-[2] items-end rounded-b-lg bg-felt px-5 pb-5 text-lg font-semibold text-felt-foreground transition-all duration-150 ease-out hover:translate-y-0.5 hover:bg-felt-hover active:translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-felt-foreground sm:px-6"
        >
          Entrar
        </Link>
        <Link
          to="/atendimento"
          className="piano-key-shadow flex h-28 flex-1 items-end rounded-b-lg bg-key px-4 pb-5 text-sm font-medium text-key-foreground transition-all duration-150 ease-out hover:translate-y-0.5 hover:bg-key-hover active:translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-key-foreground sm:px-6"
        >
          Atendimento
        </Link>
        <Link
          to="/privacidade"
          className="piano-key-shadow flex h-28 flex-1 items-end rounded-b-lg bg-key px-4 pb-5 text-sm font-medium text-key-foreground transition-all duration-150 ease-out hover:translate-y-0.5 hover:bg-key-hover active:translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-key-foreground sm:px-6"
        >
          Privacidade
        </Link>
        <div
          aria-hidden="true"
          className="piano-key-shadow hidden h-28 flex-1 rounded-b-lg bg-key sm:block"
        />
        <div
          aria-hidden="true"
          className="piano-key-shadow hidden h-28 flex-1 rounded-b-lg bg-key md:block"
        />
        <div
          aria-hidden="true"
          className="piano-key-shadow hidden h-28 flex-1 rounded-b-lg bg-key md:block"
        />
      </nav>
    </main>
  )
}
