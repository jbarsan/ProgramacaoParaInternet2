# Diário de Implementação e Arquitetura — IA.md

Este arquivo registra o que foi gerado em cada etapa do **GitHub Wrapped** e **por que o Next.js 16 resolve cada problema dessa forma**.

---

## Etapa 0 — Ambiente, Chaves e Schema do Banco

### O que foi gerado
- `.env`: centraliza as credenciais do GitHub (`GITHUB_TOKEN`) e do Supabase (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`, além das versões `NEXT_PUBLIC_*`).
- `supabase/schema.sql`: define as tabelas `wrapped` e `reactions`, políticas de RLS (*Row Level Security*) permitindo apenas leitura pública (`select`) e a função SQL `increment_views(w uuid)` para incremento atômico de visualizações.
- `PLANO.md`: roteiro em 10 etapas correspondentes aos 10 recursos do Next.js 16.

### Por que o Next.js resolve assim
- **Separação Servidor vs Navegador em variáveis de ambiente:** No Next.js, apenas variáveis prefixadas com `NEXT_PUBLIC_` são injetadas no bundle JavaScript enviado ao navegador. Variáveis sem esse prefixo (`GITHUB_TOKEN` e `SUPABASE_SECRET_KEY`) existem exclusivamente no ambiente Node.js do servidor (Server Components, Server Actions e Route Handlers), impedindo vazamento de segredos.
- **`cacheComponents: true` no `next.config.ts`:** No Next.js 16, o modelo de cache é explícito via diretiva `'use cache'` (com `cacheComponents: true`), em vez de depender de cache implícito em `fetch()`. Isso permite cachear diretamente funções que consultam APIs externas e bancos de dados, com invalidação granular via `cacheTag` e `updateTag`.

---

## Etapa 1 — Sistema de Roteamento

### O que foi gerado
- `app/(site)/page.tsx` (`/`), `app/(site)/ranking/page.tsx` (`/ranking`) e remoção do `app/page.tsx` inicial.
- `app/(site)/[usuario]/layout.tsx` recebendo `{ children, modal }`, `app/(site)/[usuario]/page.tsx` (capa), `app/(site)/[usuario]/[tela]/page.tsx` (telas da retrospectiva).
- `app/(site)/[usuario]/compartilhar/page.tsx` (página completa) e `app/(site)/[usuario]/@modal/default.tsx` + `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` (modal interceptado).

### Por que o Next.js resolve assim
- **Route Group `(site)`:** Pastas entre parênteses organizam rotas e permitem compartilhar layouts sem adicionar segmentos à URL final.
- **Parallel Route `@modal` + Intercepting Route `(.)compartilhar`:** Slots `@pasta` não contam como segmentos de URL; por isso `(.)compartilhar` (mesmo nível) intercepta `/[usuario]/compartilhar` durante navegações client-side via `<Link>` e exibe o modal sobre a capa, enquanto acessos diretos ou recarregamentos renderizam `compartilhar/page.tsx` em tela cheia.
- **`params` assíncrono + `cacheComponents: true`:** No Next.js 16, `params` é uma `Promise` tratada como dado de runtime. Ao ler `await params` fora de `<Suspense>`, o `next build` acusa erro de prerender (`blocking-prerender-dynamic`). Envolver o subcomponente que faz `await params` em `<Suspense>` ativa o **Partial Prerendering (`◐`)**: o shell HTML é pré-renderizado e o trecho dinâmico é entregue via streaming.

---

## Etapa 2 — Sistema de Layouts

### O que foi gerado
- `app/layout.tsx`: atualizado com `lang="pt-BR"`, `metadata` (`title.template` e `description`) e fontes otimizadas via `next/font/google` (`Geist` e `Geist_Mono`).
- `app/globals.css`: paleta em tons de azul e branco (`#E9F1FA`, `#00ABE4`, `#FFFFFF`).
- `components/StoryShell.tsx` e `app/(site)/[usuario]/[tela]/layout.tsx`: shell persistente do player de stories com barra de progresso de 5 segmentos.

### Por que o Next.js resolve assim
- **Persistência de Layout:** No App Router, `layout.tsx` mantém sua árvore React montada durante navegações entre irmãos do mesmo segmento (`/[usuario]/numeros` → `/[usuario]/linguagens`). Apenas `{children}` muda, evitando remontagem da barra de progresso.
- **`useParams()` sob `cacheComponents: true`:** Como `useParams()` depende da URL em runtime, o Next.js 16 exige que o componente que o consome esteja dentro de `<Suspense>` para que a casca estática da rota possa ser pré-renderizada.
- **`next/font/google`:** Baixa e hospeda as fontes no próprio build, eliminando *layout shift* e requisições externas em tempo de execução no navegador.

---

## Etapa 3 — Sistema de Navegação

### O que foi gerado
- `components/StoryShell.tsx`: atualizado com timer de avanço automático (6s por tela), botão **Pausar / Continuar**, atalhos de teclado (`ArrowRight`, `ArrowLeft` e `Espaço`) via `useRouter`, além de `<Link>` em cada segmento da barra de progresso.

### Por que o Next.js resolve assim
- **`<Link>` vs `useRouter`:** `<Link>` é ideal para navegação declarativa acionada por clique do usuário e aproveita o *prefetching* automático do App Router (com `partialPrefetching: true` habilitado no `next.config.ts`). Já `useRouter()` (`next/navigation`) é necessário para navegação imperativa disparada por efeitos colaterais no cliente — como timers (`setInterval`) e listeners globais de teclado (`keydown`).
- **Soft navigation:** Tanto `<Link>` quanto `router.push()` realizam *soft navigation*: o Next.js busca apenas o payload RSC do novo segmento `[tela]`, mantendo o `StoryShell` no layout montado sem recarregar o documento.

---

## Etapa 4 — Busca de Dados (GitHub + Supabase no Servidor)

### O que foi gerado
- `lib/supabase.ts`: factory `createServerSupabaseClient()` usando `SUPABASE_URL` e `SUPABASE_SECRET_KEY` com `persistSession: false`.
- `lib/github.ts`: `fetchGitHubProfileData(username)` buscando perfil, repositórios (`per_page=100`) e até 3 páginas de eventos públicos (`300` eventos) em paralelo via `Promise.all`, além de erros tipados (`GitHubNotFoundError`, `GitHubApiError`).
- `lib/metrics.ts`: `calculateWrappedMetrics()` calculando números do ano, top 5 linguagens, repositório destaque e ritmo (dia da semana e faixa de horário).
- `lib/wrapped.ts`: funções CRUD e ranking (`getWrappedByUsername`, `upsertWrapped`, `getReactionCounts`, `addReaction`, `incrementWrappedViews`, `getMostViewedWrappeds`, `getMostReactedWrappeds`).

### Por que o Next.js resolve assim
- **Segurança no servidor:** Módulos em `lib/` importados apenas por Server Components, Server Actions e Route Handlers rodam exclusivamente no servidor Node.js. Nenhum segredo (`GITHUB_TOKEN`, `SUPABASE_SECRET_KEY`) é serializado para o cliente.
- **Cliente Supabase sem `cookies()`:** Como `cacheComponents: true` proíbe leitura de `cookies()` ou `headers()` dentro de escopos `'use cache'`, usar `@supabase/supabase-js` diretamente com `persistSession: false` permite que futuras funções cacheadas consultem o banco sem erro de compilação.

---

## Etapa 5 — Server Components

### O que foi gerado
- `components/GenerateForm.tsx` (`'use client'`): formulário da Home com validação básica do nome de usuário.
- `components/ReactionsBar.tsx` (`'use client'`): exibição das reações (`fogo`, `palmas`, `uau`).
- `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx` e `app/(site)/[usuario]/[tela]/page.tsx`: convertidos para buscar dados reais do Supabase e do GitHub diretamente no servidor.
- `next.config.ts`: adicionado `images.remotePatterns` para `avatars.githubusercontent.com` com `next/image`.

### Por que o Next.js resolve assim
- **Server Components por padrão:** Componentes sem `'use client'` executam apenas no servidor, podem ser `async`, acessam variáveis de ambiente privadas (`GITHUB_TOKEN`, `SUPABASE_SECRET_KEY`) com segurança e não aumentam o JavaScript enviado ao navegador.
- **Leaf Client Components:** Ao empurrar `'use client'` apenas para as "folhas" interativas (`GenerateForm`, `StoryShell`, `ReactionsBar`), o Next.js mantém o restante da árvore renderizada no servidor.
- **Partial Prerender (`◐`) automático:** Quando `/` e `/ranking` passaram a consultar o banco dentro de `<Suspense>`, o `next build` gerou automaticamente uma casca estática com streaming para as listas dinâmicas.

---

## Etapa 6 — Loading e Streaming

### O que foi gerado
- `app/(site)/[usuario]/[tela]/loading.tsx`: skeleton animado (`animate-pulse`) no formato do card de stories.
- `components/Skeletons.tsx`: componente `ListSkeleton` reutilizado nos fallbacks da Home e do Ranking.
- `app/(site)/page.tsx` e `app/(site)/ranking/page.tsx`: cada página possui dois `<Suspense>` independentes (`MostViewedList` / `MostReactedList` na Home; `MostViewedSection` / `MostReactedSection` no Ranking).

### Por que o Next.js resolve assim
- **`loading.tsx`:** O Next.js envolve automaticamente o `page.tsx` do segmento em um `<Suspense fallback={<Loading />}>`. Como o `StoryShell` está no `layout.tsx` acima, ele permanece visível e estável enquanto apenas o miolo da tela exibe o skeleton.
- **`<Suspense>` independentes:** Em vez de bloquear toda a página até a consulta mais lenta terminar, cada `<Suspense>` faz streaming do próprio HTML assim que sua `Promise` resolve no servidor.

---

## Etapa 7 — Tratamento de Erros

### O que foi gerado
- `app/(site)/[usuario]/not-found.tsx`: página 404 dedicada para usuário inexistente no GitHub ou tela inválida.
- `app/(site)/[usuario]/error.tsx` e `app/(site)/[usuario]/[tela]/error.tsx` (`'use client'`): *Error Boundaries* com mensagem amigável e botão **Tentar de novo** chamando `reset()`.
- `app/(site)/[usuario]/page.tsx` e `app/(site)/[usuario]/[tela]/page.tsx`: capturam `GitHubNotFoundError` para chamar `notFound()` e deixam `GitHubApiError` (403/429) propagar para `error.tsx`.

### Por que o Next.js resolve assim
- **`notFound()` + `not-found.tsx`:** Diferente de exceções genéricas, `notFound()` sinaliza ao Next.js para responder com status 404 sem acionar o *Error Boundary* de falha técnica (`error.tsx`).
- **`error.tsx` precisa ser `'use client'`:** Ele envolve a rota em um `React ErrorBoundary` no navegador, permitindo capturar erros de renderização/fetch no servidor e tentar recuperar o segmento via `reset()` sem perder o layout pai.

---

## Etapa 8 — Sistema de Cache

### O que foi gerado
- `lib/github.ts`: `fetchGitHubProfileData` agora usa `'use cache'`, `cacheLife("hours")` e `cacheTag('github-' + usuario, 'wrapped-' + usuario)`.
- `lib/wrapped.ts`: `getWrappedByUsername`, `getReactionCounts`, `getMostViewedWrappeds` e `getMostReactedWrappeds` passaram a usar `'use cache'`, `cacheLife` (`"hours"` / `"minutes"`) e `cacheTag` (`'wrapped-' + usuario`, `'ranking'`).

### Por que o Next.js resolve assim
- **Cache explícito (`'use cache'`):** Ao contrário de versões anteriores em que `fetch` tinha cache implícito, o Next.js 16 exige `'use cache'` para cachear funções/componentes (inclusive consultas diretas ao Supabase que não usam `fetch`).
- **Promoção automática no build:** Como todas as leituras de `/` e `/ranking` passaram a usar `'use cache'` com `cacheLife("minutes")` (sem `cookies()` ou `headers()`), o `next build` passou a exibir `Revalidate: 1m, Expire: 1h` para essas rotas, mantendo o desempenho estático com atualização periódica e invalidação por tag.

---

## Etapa 9 — Server Actions

### O que foi gerado
- `lib/actions.ts` (`'use server'`): `gerarWrapped`, `reagir` e `atualizarWrapped`, com validação de entrada (`parseUsername`, `VALID_KINDS`), persistência no Supabase, `updateTag` e `redirect`.
- `components/GenerateForm.tsx`, `components/ReactionsBar.tsx` e `components/RefreshButton.tsx`: conectados às Server Actions via `useActionState`, exibindo `isPending` e mensagens de erro.

### Por que o Next.js resolve assim
- **RPC transparente via `<form action>`:** O Next.js gera endpoints internos para funções `'use server'` e serializa o `FormData` automaticamente.
- **`updateTag` para *read-your-own-writes*:** No Next.js 16, `updateTag` só pode ser chamado dentro de Server Actions e expira imediatamente a tag para que a própria resposta da action já re-renderize os dados atualizados (como a contagem de reações).
- **`redirect()` fora de `try/catch`:** No App Router, `redirect()` lança um erro especial de controle de fluxo; capturá-lo dentro de `try/catch` impediria o redirecionamento.

---

## Etapa 10 — API Routes e Finalização

### O que foi gerado
- `app/api/wrapped/[usuario]/route.ts` (`GET`): devolve o JSON salvo do Wrapped no Supabase ou `404` se não existir.
- `app/api/wrapped/[usuario]/view/route.ts` (`POST`): incrementa o contador de visualizações via `incrementWrappedViews` (`increment_views` no Postgres) e revalida as tags com `revalidateTag`.
- `components/ViewTracker.tsx`: componente client-side silencioso montado na capa para disparar `POST /api/wrapped/[usuario]/view`.

### Por que o Next.js resolve assim
- **Route Handlers (`app/api/.../route.ts`):** Expostos como rotas dinâmicas (`ƒ`) executadas sob demanda no servidor usando `Request` e `NextResponse`.
- **`revalidateTag(tag, "max")` vs `updateTag(tag)`:** No Next.js 16, `updateTag` é exclusivo de Server Actions (para *read-your-own-writes*). Em Route Handlers, usa-se `revalidateTag(tag, "max")` (*stale-while-revalidate*) para atualizar o ranking e a contagem de views sem atrasar a resposta HTTP.

---

## Etapa Bônus — Login com GitHub, `proxy.ts`, `next/image` e `/vs/[a]/[b]`

### O que foi gerado
- `lib/supabase-browser.ts` e `components/AuthControls.tsx`: botões de login com GitHub (`signInWithOAuth`) e logout (`signOut`).
- `app/(site)/auth/callback/page.tsx` e `app/api/auth/session/route.ts`: recebem o retorno OAuth do Supabase, validam o `access_token` no servidor e gravam um cookie HttpOnly `sb-access-token`.
- `proxy.ts`: protege `/meus-wrappeds` redirecionando visitantes sem sessão para `/?auth=required`.
- `app/(site)/meus-wrappeds/page.tsx`: área autenticada que lista os Wrappeds do usuário logado.
- `app/(site)/vs/[a]/[b]/page.tsx` e `components/CompareForm.tsx`: comparação lado a lado de dois perfis do GitHub.
- `next.config.ts`: `images.remotePatterns` liberando `avatars.githubusercontent.com` para `next/image`.

### Por que o Next.js resolve assim
- **`proxy.ts` (Next.js 16):** Substitui o antigo `middleware.ts`, executando antes do roteamento/renderização para redirecionar acessos não autenticados a `/meus-wrappeds` sem nem precisar renderizar a página protegida.
- **Cookie HttpOnly + validação no servidor:** O navegador conclui o fluxo OAuth com o Supabase e envia o `access_token` para `/api/auth/session`, que valida com `supabase.auth.getUser(token)` e grava o cookie HttpOnly para que `proxy.ts` e Server Components autentiquem com segurança.
