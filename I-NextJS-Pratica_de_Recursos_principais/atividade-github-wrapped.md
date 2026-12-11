# Atividade Prática — GitHub Wrapped com Next.js 16 + Supabase

Programação para Internet II · IFPI · Prof. Rogério Silva · 09/12/2026

## Visão geral

Você vai construir o **GitHub Wrapped**: um app web que transforma a atividade pública de um usuário do GitHub numa retrospectiva em telas, no estilo *stories* do Spotify Wrapped. Cada retrospectiva gerada é salva no banco e ganha um link público para compartilhar.

**Objetivo de aprendizagem:** aplicar, num app real, os 10 recursos macro do Next.js 16 vistos em aula, com dados de uma API externa (GitHub) persistidos em banco na nuvem (Supabase).

**Formato:** trabalho individual · entrega até 16/12/2026, pelo Google Classroom · apresentação por vídeo no YouTube (ver Entregáveis).

## Stack do projeto

| Camada | Tecnologia | Observação |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript | Criar com `npx create-next-app@latest --yes` (Cache Components já vem ligado) |
| Banco de dados | Supabase (preferencial) ou outro banco em nuvem com plano gratuito | Precisa ser acessado direto pelo Next.js, sem servidor de backend separado. Exemplos compatíveis: Firebase Firestore, Neon (Postgres), Turso (SQLite), MongoDB Atlas |
| Dados externos | [API REST do GitHub](https://docs.github.com/en/rest) | Sem token: 60 requisições/hora. Com token pessoal: 5.000/hora ([limites](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)) |
| Estilo | Tailwind CSS ou CSS Modules | Livre |
| Hospedagem | Vercel, plano gratuito (Hobby) | URL pública ativa até a correção |
| Código | Repositório público no GitHub | Histórico de commits ao longo do desenvolvimento |

O app não tem backend separado: o próprio Next.js faz o papel de servidor (Server Components, Server Actions e API Routes) e é publicado inteiro na Vercel, sem custo.

Segredos ficam só no servidor, em `.env.local` e nas variáveis do deploy: `GITHUB_TOKEN` e `SUPABASE_SECRET_KEY` nunca levam o prefixo `NEXT_PUBLIC_` e nunca são lidos em Client Components.

## Funcionalidades do app

O app tem sete funcionalidades; as telas da retrospectiva são o centro do trabalho.

1. **Home:** campo para digitar um usuário do GitHub e botão “Gerar Wrapped”, mais a lista dos Wrappeds mais vistos.
2. **Capa** (`/[usuario]`): avatar, nome, ano e botão “Começar”.
3. **Telas da retrospectiva** (`/[usuario]/[tela]`), no mínimo cinco:
    1. **Números do ano:** repositórios públicos, seguidores e total de estrelas recebidas.
    2. **Linguagens:** as 5 mais usadas, pela linguagem principal de cada repositório.
    3. **Repositório destaque:** o de mais estrelas, com descrição e link.
    4. **Ritmo:** dia da semana e faixa de horário com mais atividade. A API de eventos só devolve os últimos 30 dias (até 300 eventos), então a tela deve dizer isso.
    5. **Resumo:** um card final com os destaques, pronto para compartilhar.
4. **Player de stories:** barra de progresso, avanço automático a cada \[N\] segundos, clique ou setas do teclado para avançar e voltar.
5. **Reações:** visitantes reagem ao Wrapped (fogo, palmas, uau); as reações ficam salvas no banco e a contagem aparece no resumo.
6. **Atualizar:** botão que busca os dados de novo no GitHub, regrava o Wrapped e atualiza o que está em cache.
7. **Ranking** (`/ranking`): Wrappeds mais vistos e mais reagidos.

As métricas são calculadas uma vez, ao gerar o Wrapped, e guardadas no banco. As telas leem do banco, o que deixa a navegação rápida e poupa o limite da API do GitHub.

## Requisitos técnicos: os 10 recursos do Next.js

Cada recurso tem um requisito mínimo. O README deve indicar em que arquivo cada um foi atendido.

| # | Recurso | Requisito mínimo |
| --- | --- | --- |
| 1 | Sistema de Roteamento | Rotas estáticas (`/`, `/ranking`), dinâmicas (`/[usuario]`, `/[usuario]/[tela]`), um route group e uma intercepting route que abre “Compartilhar” como modal |
| 2 | Sistema de Layouts | Layout raiz com `metadata` e `next/font`; layout do player que persiste entre as telas (a barra de progresso não remonta) |
| 3 | Sistema de Navegação | `<Link>` entre as telas; `useRouter` para o avanço automático e as setas do teclado |
| 4 | Loading e Streaming | `loading.tsx` nas telas da retrospectiva; ao menos dois `<Suspense>` independentes na Home ou no Ranking |
| 5 | Tratamento de Erros | `notFound()` com `not-found.tsx` próprio para usuário inexistente; `error.tsx` com “Tentar de novo” para falha ou limite da API |
| 6 | Server Components | Toda busca de dados em Server Components; `'use client'` só no player, nas reações e no formulário |
| 7 | Busca de Dados | Funções em `lib/` que chamam a API do GitHub e o banco no servidor; o token nunca chega ao navegador |
| 8 | Sistema de Cache | `'use cache'` + `cacheLife` + `cacheTag` nas chamadas ao GitHub e no ranking |
| 9 | Server Actions | `gerarWrapped` (salva no banco e redireciona) e `reagir` (com `useActionState` e estado pendente); validar a entrada; chamar `updateTag` depois de salvar |
| 10 | API Routes | `GET /api/wrapped/[usuario]` devolve o JSON salvo (404 se não existir); `POST /api/wrapped/[usuario]/view` registra uma visualização |

## Modelo de dados

Duas tabelas (ou coleções) bastam. As métricas calculadas ficam num campo JSON (`jsonb` no Postgres), e as reações têm tabela própria. Com outro banco, mantenha as mesmas entidades e adapte o script.

| Tabela | Guarda | Campos principais |
| --- | --- | --- |
| `wrapped` | Uma retrospectiva por usuário e ano | `id`, `username`, `year`, `data` (jsonb com as métricas), `views`, `created_at`, `updated_at` |
| `reactions` | Cada reação de visitante | `id`, `wrapped_id`, `kind` (fogo, palmas, uau), `created_at` |

Script de partida (SQL Editor do Supabase), que você pode estender:

```sql
create table wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

-- leitura pública; escrita só pelo servidor (chave secreta)
alter table wrapped enable row level security;
alter table reactions enable row level security;
create policy "leitura publica" on wrapped for select using (true);
create policy "leitura publica" on reactions for select using (true);

-- contador de visualizações sem condição de corrida
create function increment_views(w uuid) returns void
language sql as $$
  update wrapped set views = views + 1 where id = w;
$$;
```

O script final do banco deve ir para o repositório em `supabase/schema.sql`.

## Estrutura sugerida e dicas técnicas

A estrutura abaixo cobre os 10 requisitos; você pode adaptá-la, desde que o README explique as mudanças.

```text
app/
├── layout.tsx                       raiz: metadata + next/font
├── (site)/
│   ├── page.tsx                     /
│   ├── ranking/page.tsx             /ranking
│   └── [usuario]/
│       ├── layout.tsx               recebe o slot {modal}
│       ├── page.tsx                 /[usuario]  (capa)
│       ├── not-found.tsx
│       ├── compartilhar/page.tsx    página completa
│       ├── @modal/
│       │   ├── default.tsx
│       │   └── (.)compartilhar/page.tsx   mesma rota como modal
│       └── [tela]/
│           ├── layout.tsx           player e barra de progresso
│           ├── loading.tsx
│           ├── error.tsx
│           └── page.tsx             /[usuario]/[tela]
└── api/wrapped/[usuario]/
    ├── route.ts                     GET: JSON do Wrapped
    └── view/route.ts                POST: registra visualização
lib/
├── github.ts                        chamadas à API (com 'use cache')
├── metrics.ts                       cálculo das métricas
├── supabase.ts                      cliente do servidor
└── actions.ts                       gerarWrapped, reagir
```

**Endpoints do GitHub úteis**

- `GET /users/{usuario}`: perfil, avatar, seguidores e repositórios públicos.
- `GET /users/{usuario}/repos?per_page=100`: repositórios, com linguagem principal e estrelas.
- `GET /users/{usuario}/events/public?per_page=100`: atividade recente, base da tela Ritmo. Só cobre os últimos 30 dias e no máximo 300 eventos ([documentação](https://docs.github.com/en/rest/activity/events)).

**Dicas**

- Envie o token no cabeçalho `Authorization: Bearer ${process.env.GITHUB_TOKEN}`, só no servidor.
- Use o Supabase apenas no servidor, com `@supabase/supabase-js` e a chave secreta. Assim o navegador nunca fala direto com o banco.
- Dentro de uma função com `'use cache'` não dá para ler `cookies()` ou `headers()`. Para dados públicos, use um cliente do Supabase que não depende de cookies.
- Marque o cache de cada Wrapped com `cacheTag('wrapped-' + usuario)` e chame `updateTag` com a mesma tag em `reagir` e ao atualizar.
- Usuário inexistente faz a API do GitHub responder 404: trate isso chamando `notFound()`.
- Limite de requisições estourado responde 403 ou 429: deixe o erro chegar ao `error.tsx`.

## Bônus opcionais

- **Login com GitHub:** Supabase Auth com provedor GitHub, uma área “Meus Wrappeds” e `proxy.ts` protegendo essa área.
- **Avatares otimizados:** `next/image`, liberando `avatars.githubusercontent.com` em `remotePatterns`.
- **Comparar dois usuários:** rota `/vs/[a]/[b]` com as métricas lado a lado.

## Desenvolvimento com agentes de IA

**Recomendação forte:** desenvolva com um agente de programação, como Claude Code, Codex, Agy ou OpenCode. Use o agente como par de programação; o aprendizado vem de entender cada passo, não de receber o app pronto.

Este enunciado também está disponível em Markdown (`atividade-github-wrapped.md`, no Classroom). Entregue esse arquivo ao agente como contexto inicial para elaborar o plano.

1. **Plano antes do código:** peça ao agente um plano de implementação, salvo como `PLANO.md` no repositório, com uma etapa para cada recurso do Next.js. Revise e ajuste o plano antes de começar.
2. **Uma etapa por vez:** gere e implemente uma etapa de cada vez; rode, teste e faça um commit ao fim de cada uma.
3. **Entenda antes de seguir:** peça ao agente que explique o que gerou e por que o Next.js resolve daquele jeito. Se você não consegue explicar a etapa, não avance.
4. **Registre o aprendizado:** ao fim de cada etapa, anote no `PLANO.md` em poucas linhas o que aprendeu sobre aquele recurso.
5. **Use o AGENTS.md:** o `create-next-app` já gera esse arquivo, que orienta o agente a seguir a documentação da versão do Next.js instalada no projeto.

## Entregáveis

Entregue até 16/12/2026, pelo Google Classroom, os links do repositório, do app publicado e do vídeo.

- Repositório público no GitHub com o código, o `PLANO.md` e o script do banco (`supabase/schema.sql` ou equivalente).
- README com: como rodar localmente, variáveis de ambiente necessárias e uma tabela “requisito → arquivo(s)” para os 10 recursos.
- App publicado na Vercel (plano gratuito), funcionando com o banco em nuvem.
- Vídeo no YouTube (público ou não listado), de até \[N\] minutos, narrado por você, com sua avaliação crítica do Next.js.

O vídeo é, antes de tudo, a sua avaliação do Next.js. Você narra o que achou de desenvolver com o framework; o app aparece como evidência do que você diz, não como um tour pelas funcionalidades.

Roteiro sugerido:

1. **Primeira impressão:** o que você esperava e o que encontrou ao criar o projeto.
2. **Pontos positivos:** o que o framework resolveu por você e que no React puro daria trabalho, com um ou dois exemplos mostrados no app ou no código.
3. **Pontos negativos:** o que confundiu, travou ou pareceu complicado demais (cache, Server × Client Components, mensagens de erro, documentação, deploy).
4. **Comparação:** como seria fazer o mesmo app com React e bibliotecas, ou com outro framework que você conheça.
5. **Veredito:** em que tipo de projeto você escolheria o Next.js, em qual não escolheria, e por quê.

Opiniões fortes são bem-vindas, desde que justificadas com algo que você viveu no projeto.
