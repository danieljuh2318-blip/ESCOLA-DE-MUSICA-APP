# Theo Daniel School Music

Aplicação web para gestão de aulas, alunos, professores e mensalidades da **Theo Daniel School Music**.

## Stack

- **Vite + React 19 + TypeScript**
- **TanStack Router** (roteamento baseado em arquivos em `src/routes/`)
- **Tailwind CSS v4** (tokens customizados em `src/index.css`)

## Rotas atuais

| Rota | Arquivo | Descrição |
| --- | --- | --- |
| `/` | `src/routes/index.tsx` | Página inicial com navegação em formato de teclas de piano |
| `/auth` | `src/routes/auth.tsx` | Tela de acesso e entrada rápida em modo demonstração |
| `/privacidade` | `src/routes/privacidade.tsx` | Política de Privacidade (base LGPD) |
| `/aulas` | `src/routes/aulas.tsx` | Agenda semanal agrupada por dia, filtros e status |
| `/alunos` | `src/routes/alunos.tsx` | Cadastro, busca e gestão de matrículas |
| `/professores` | `src/routes/professores.tsx` | Equipe docente, instrumentos e carga semanal |
| `/mensalidades` | `src/routes/mensalidades.tsx` | Controle financeiro, cobranças e baixa de pagamentos |
| `/atendimento` | `src/routes/atendimento.tsx` | Canal de atendimento direto para alunos e professores |

## Persistência atual

Enquanto o backend definitivo (Firebase / Supabase / API própria) não é conectado, os dados de exemplo e todas as criações/edições ficam isolados em `src/data/schoolStore.ts` com persistência em `localStorage`, facilitando a troca futura sem alterar as telas.

## Tokens visuais (`src/index.css`)

- `band` / `band-foreground` / `band-muted`: base escura inspirada em ébano e texto marfim
- `felt` / `felt-foreground`: destaque carmim inspirado no feltro do piano
- `key` / `key-foreground`: teclas claras em marfim
- `font-display`: `Fraunces` (com fallback serifado)
- `font-sans`: `Plus Jakarta Sans`

## Como executar localmente

```bash
npm install
npm run dev
```

Para validar o build de produção:

```bash
npm run build
```
