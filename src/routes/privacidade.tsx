import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/privacidade')({
  head: () => ({
    meta: [
      { title: 'Política de Privacidade — Theo Daniel School Music' },
      {
        name: 'description',
        content: 'Informações sobre privacidade e proteção de dados (LGPD) da Theo Daniel School Music.',
      },
    ],
  }),
  component: PrivacidadePage,
})

function PrivacidadePage() {
  return (
    <main className="piano-grain flex min-h-[100svh] flex-col bg-band text-band-foreground">
      <header className="flex items-center justify-between border-b border-band-border px-6 py-5 sm:px-12">
        <Link
          to="/"
          className="text-xs uppercase tracking-[0.25em] text-band-muted transition-colors hover:text-band-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt"
        >
          &larr; Theo Daniel
        </Link>
        <span className="text-xs uppercase tracking-[0.3em] text-band-muted">LGPD</span>
      </header>

      <article className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-6 py-12">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-band-muted">
            Privacidade &amp; Dados
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
            Política de Privacidade
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-band-muted">
            Base inicial da política de privacidade da Theo Daniel School Music, alinhada à Lei
            Geral de Proteção de Dados (Lei nº 13.709/2018).
          </p>
        </div>

        <div className="space-y-4 text-sm leading-relaxed">
          <section className="rounded-xl border border-band-border bg-band-surface p-5">
            <h2 className="font-semibold text-band-foreground">1. Quais dados coletamos</h2>
            <p className="mt-1.5 text-band-muted">
              Dados cadastrais de alunos, responsáveis e professores, agenda de aulas da semana e
              histórico de mensalidades estritamente necessários para a gestão da escola.
            </p>
          </section>

          <section className="rounded-xl border border-band-border bg-band-surface p-5">
            <h2 className="font-semibold text-band-foreground">2. Finalidade e segurança</h2>
            <p className="mt-1.5 text-band-muted">
              As informações são utilizadas apenas para organização pedagógica, comunicação interna
              e controle financeiro, com acesso restrito por perfil.
            </p>
          </section>

          <section className="rounded-xl border border-band-border bg-band-surface p-5">
            <h2 className="font-semibold text-band-foreground">3. Seus direitos</h2>
            <p className="mt-1.5 text-band-muted">
              Alunos e responsáveis podem solicitar confirmação, correção ou exclusão de seus dados
              pessoais diretamente com a secretaria da Theo Daniel School Music.
            </p>
          </section>
        </div>
      </article>

      <div aria-hidden="true" className="h-[3px] bg-felt" />
    </main>
  )
}
