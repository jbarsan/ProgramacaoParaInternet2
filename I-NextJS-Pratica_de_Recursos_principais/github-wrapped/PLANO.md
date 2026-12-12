# Plano de Desenvolvimento — GitHub Wrapped (Next.js 16 + Supabase)

Este plano divide a construção do **GitHub Wrapped** em etapas incrementais, alinhadas aos **10 recursos macro do Next.js 16** definidos em [REQUISITOS.md](./REQUISITOS.md). Cada etapa deve ser implementada, executada e testada antes de avançar para a próxima.

**Identidade visual:** Tons de azul e branco — Azul claro (`#E9F1FA`), azul brilhante (`#00ABE4`) e branco (`#FFFFFF`).

---

## Etapa 0 — Ambiente, Chaves, Banco de Dados e Dependências
- [x] Criar `.env` com `GITHUB_TOKEN`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- [x] Testar conectividade das chaves do GitHub (`api.github.com/rate_limit`) e do Supabase (`/rest/v1/`).
- [x] Criar `supabase/schema.sql` com as tabelas `wrapped`, `reactions`, políticas RLS e função `increment_views`.
- [x] Executar `supabase/schema.sql` no SQL Editor do Supabase (ou via API/CLI autorizado). *(Observação: adicionados os `GRANT`s de schema/tabelas no `supabase/schema.sql` para liberar acesso via PostgREST).*
- [x] Instalar `@supabase/supabase-js` (mediante autorização do usuário).

**Aprendizado:**
> As chaves privadas (`GITHUB_TOKEN` e `SUPABASE_SECRET_KEY`) nunca usam o prefixo `NEXT_PUBLIC_` para que o Next.js não as exponha no bundle do navegador. O `next.config.ts` já vem com `cacheComponents: true`, habilitando o modelo de cache do Next.js 16.

---

## Etapa 1 — Sistema de Roteamento
**Requisito:** Rotas estáticas (`/`, `/ranking`), dinâmicas (`/[usuario]`, `/[usuario]/[tela]`), um route group `(site)` e uma intercepting route `@modal/(.)compartilhar` que abre "Compartilhar" como modal (mantendo `/[usuario]/compartilhar` como página completa).
- [x] Criar route group `app/(site)/` com `page.tsx` (`/`) e `ranking/page.tsx` (`/ranking`).
- [x] Criar `app/(site)/[usuario]/layout.tsx` (recebendo o slot `@modal`), `page.tsx` (capa), `compartilhar/page.tsx` (página completa) e `@modal/default.tsx` + `@modal/(.)compartilhar/page.tsx` (modal interceptado).
- [x] Criar `app/(site)/[usuario]/[tela]/page.tsx` para as 5 telas da retrospectiva (`numeros`, `linguagens`, `destaque`, `ritmo`, `resumo`).
- **Teste:** `npm run build` validou todas as rotas estáticas (`○`) e parciais (`◐`), incluindo `/[usuario]/(.)compartilhar`.

**Aprendizado:**
> No Next.js 16 com `cacheComponents: true`, `params` é uma `Promise` considerada dado de runtime. Ler `await params` diretamente no topo de uma rota dinâmica sem `<Suspense>` bloqueia o prerender e falha o `next build`. Isolar a leitura de `params` em um subcomponente dentro de `<Suspense>` ativa o Partial Prerendering (`◐`). Já o route group `(site)` organiza URLs sem afetar o caminho, e `@modal/(.)compartilhar` intercepta a navegação client-side enquanto mantém `/[usuario]/compartilhar` acessível diretamente.

---

## Etapa 2 — Sistema de Layouts
**Requisito:** Layout raiz com `metadata` e `next/font`; layout do player em `app/(site)/[usuario]/[tela]/layout.tsx` que persiste entre as telas (barra de progresso não remonta ao trocar `[tela]`).
- [x] Configurar `app/layout.tsx` com `metadata` do GitHub Wrapped, `next/font/google` e tema em tons de azul e branco (`#E9F1FA`, `#00ABE4`, `#FFFFFF`) em `app/globals.css`.
- [x] Criar `app/(site)/[usuario]/[tela]/layout.tsx` + `components/StoryShell.tsx` renderizando o shell persistente do player de stories (barra de progresso e controles).
- **Teste:** `npm run build` e `npm run lint` passaram sem erros, validando o layout persistente e o shell parcial.

**Aprendizado:**
> No App Router do Next.js, um `layout.tsx` envolve suas rotas filhas e **não remonta** quando apenas o segmento filho (`[tela]`) muda — apenas `{children}` é substituído. Assim, a barra de progresso no `StoryShell` preserva seu estado entre as telas. Além disso, com `cacheComponents: true`, até mesmo hooks client-side que leem parâmetros de URL dinâmicos (como `useParams()`) exigem um limite `<Suspense>` acima deles para não bloquear o prerendering.

---

## Etapa 3 — Sistema de Navegação
**Requisito:** `<Link>` entre as telas; `useRouter` para o avanço automático (timer) e atalhos de teclado (setas esquerda/direita) no player de stories.
- [x] Implementar o componente Client `'use client'` do player (`components/StoryShell.tsx`) com barra de progresso animada, avanço automático a cada 6s, botão Pausar/Continuar e setas `ArrowRight` / `ArrowLeft` (e `Espaço`) usando `useRouter`.
- [x] Conectar botões, barra de progresso e capa com `<Link>` para navegação declarativa com prefetching.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros; navegação por `<Link>` e `useRouter` validada.

**Aprendizado:**
> O Next.js combina navegação declarativa via `<Link>` (que faz *prefetch* automático das rotas visíveis e troca apenas o segmento alterado sem recarregar a página) com navegação programática via `useRouter` (`next/navigation`) em Client Components para eventos como timers e atalhos de teclado (`ArrowLeft`/`ArrowRight`). Como o `StoryShell` vive no `layout.tsx`, o estado de pausa e a barra de progresso continuam vivos durante as trocas de tela.

---

## Etapa 4 — Busca de Dados (GitHub + Supabase no Servidor)
**Requisito:** Funções em `lib/` que chamam a API do GitHub e o banco no servidor; o token nunca chega ao navegador.
- [x] Criar `lib/supabase.ts` usando `@supabase/supabase-js` com `SUPABASE_SECRET_KEY` (sem dependência de `cookies()`).
- [x] Criar `lib/github.ts` consultando `/users/{usuario}`, `/users/{usuario}/repos?per_page=100` e `/users/{usuario}/events/public?per_page=100` (até 300 eventos) com `Authorization: Bearer ${process.env.GITHUB_TOKEN}`.
- [x] Criar `lib/metrics.ts` para calcular: números do ano, top 5 linguagens, repositório destaque e ritmo (dia da semana e faixa de horário nos últimos 30 dias / até 300 eventos).
- [x] Criar `lib/wrapped.ts` para ler/salvar retrospectivas e reações no Supabase.
- **Teste:** `npm run build`, `npm run lint` e teste em Node.js validaram a consulta à API do GitHub (`/users/octocat` → 200) e a conexão com a tabela `wrapped` no Supabase.

**Aprendizado:**
> Centralizar as chamadas externas e de banco em `lib/` (módulos server-only) garante que `GITHUB_TOKEN` e `SUPABASE_SECRET_KEY` nunca entrem no bundle do cliente. Além disso, o cliente do Supabase foi configurado com `persistSession: false` e sem ler `cookies()`, preparando o terreno para o uso de `'use cache'` na Etapa 8.

---

## Etapa 5 — Server Components
**Requisito:** Toda busca de dados em Server Components; `'use client'` apenas no player, nas reações e no formulário.
- [x] Refatorar Home (`/`), Ranking (`/ranking`), Capa (`/[usuario]`) e Telas (`/[usuario]/[tela]`) para buscar dados diretamente em Server Components.
- [x] Isolar interatividade em Client Components pequenos (`components/GenerateForm.tsx`, `components/StoryShell.tsx`, `components/ReactionsBar.tsx`).
- [x] Liberar `avatars.githubusercontent.com` em `next.config.ts` para otimização com `next/image`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros; `/` e `/ranking` passaram a gerar Partial Prerender (`◐`) com streaming via `<Suspense>`.

**Aprendizado:**
> No App Router, componentes são **Server Components por padrão**: eles podem ser `async` e consultar diretamente o Supabase e a API do GitHub sem expor tokens ao navegador e sem enviar o código de busca para o bundle JavaScript do cliente. Apenas as partes interativas (formulário, player de stories e barra de reações) recebem `'use client'`.

---

## Etapa 6 — Loading e Streaming
**Requisito:** `loading.tsx` nas telas da retrospectiva; ao menos dois `<Suspense>` independentes na Home ou no Ranking.
- [x] Criar `app/(site)/[usuario]/[tela]/loading.tsx` com skeleton no estilo stories.
- [x] Na Home (`/`) e no Ranking (`/ranking`), separar as seções assíncronas ("Mais vistos" e "Mais reagidos") em componentes distintos envolvidos por `<Suspense>` independentes usando `components/Skeletons.tsx`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros, confirmando o shell estático com streaming via `<Suspense>` (`◐`).

**Aprendizado:**
> No App Router, `loading.tsx` envolve automaticamente o `page.tsx` em um `<Suspense>` gerenciado pelo framework, exibindo feedback imediato durante navegações entre telas. Já os blocos `<Suspense>` manuais e independentes na Home e no Ranking permitem **Streaming SSR**: a casca estática e o formulário aparecem instantaneamente, enquanto cada lista é enviada pelo servidor assim que sua respectiva consulta ao Supabase termina, sem que uma bloqueie a outra.

---

## Etapa 7 — Tratamento de Erros
**Requisito:** `notFound()` com `not-found.tsx` próprio para usuário inexistente; `error.tsx` com "Tentar de novo" para falha ou limite da API (403/429).
- [x] Criar `app/(site)/[usuario]/not-found.tsx` amigável e acionar `notFound()` quando o GitHub retornar 404 (`GitHubNotFoundError`) ou quando `[tela]` for inválida.
- [x] Criar `app/(site)/[usuario]/[tela]/error.tsx` e `app/(site)/[usuario]/error.tsx` (`'use client'`) exibindo mensagem clara e botão "Tentar de novo" (`reset()`).
- **Teste:** `npm run build` e `npm run lint` passaram sem erros, validando os limites de erro e `not-found.tsx`.

**Aprendizado:**
> No App Router, erros esperados de recurso ausente (como HTTP 404 da API do GitHub) são tratados com `notFound()`, que interrompe a renderização e exibe o `not-found.tsx` mais próximo. Já falhas inesperadas ou de limite de taxa (HTTP 403/429) são deixadas propagar até o `error.tsx` (`'use client'`), que funciona como um *Error Boundary* do React e oferece `reset()` para tentar renderizar novamente sem recarregar toda a aplicação.

---

## Etapa 8 — Sistema de Cache
**Requisito:** `'use cache'` + `cacheLife` + `cacheTag` nas chamadas ao GitHub e no ranking.
- [x] Aplicar `'use cache'`, `cacheLife(...)` e `cacheTag('wrapped-' + usuario)` / `cacheTag('ranking')` nas funções de leitura em `lib/github.ts` e `lib/wrapped.ts`.
- [x] Garantir que nenhuma função com `'use cache'` leia `cookies()` ou `headers()`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros; `/` e `/ranking` passaram a ser pré-renderizados com `Revalidate: 1m, Expire: 1h`.

**Aprendizado:**
> No Next.js 16 (`cacheComponents: true`), a diretiva `'use cache'` torna explícito o que deve ser armazenado em cache. Combinada com `cacheLife('minutes' | 'hours')` e `cacheTag(...)`, o framework inclusive promove rotas como `/` e `/ranking` a estáticas com revalidação automática (`1m` / `1h`), mantendo o controle fino para invalidação sob demanda via `updateTag` nas Server Actions.

---

## Etapa 9 — Server Actions
**Requisito:** `gerarWrapped` (salva no banco e redireciona) e `reagir` (com `useActionState` e estado pendente), além de `atualizarWrapped`; validar a entrada; chamar `updateTag` depois de salvar.
- [x] Implementar `gerarWrapped`, `reagir` e `atualizarWrapped` em `lib/actions.ts` (`'use server'`).
- [x] Validar `username` e `kind` (`fogo`, `palmas`, `uau`), salvar no Supabase, chamar `updateTag('wrapped-' + usuario)` e `updateTag('ranking')`, e usar `redirect()` fora de `try/catch` em `gerarWrapped`.
- [x] Conectar `GenerateForm.tsx`, `ReactionsBar.tsx` e `RefreshButton.tsx` com `useActionState` e estado `isPending`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros.

**Aprendizado:**
> Server Actions (`'use server'`) permitem que `<form action={formAction}>` envie dados direto para funções no servidor sem criar endpoints manuais. Com `useActionState` do React 19, o cliente recebe `isPending` e erros validados automaticamente. Após gravar no banco, `updateTag(...)` expira o cache imediatamente (padrão *read-your-own-writes*) antes da próxima renderização — e `redirect()` deve ficar fora de `try/catch` porque o Next.js usa uma exceção interna (`NEXT_REDIRECT`) para redirecionar.

---

## Etapa 10 — API Routes e Finalização
**Requisito:** `GET /api/wrapped/[usuario]` devolve o JSON salvo (404 se não existir); `POST /api/wrapped/[usuario]/view` registra uma visualização.
- [x] Criar `app/api/wrapped/[usuario]/route.ts` (`GET`) retornando `200` com JSON ou `404`.
- [x] Criar `app/api/wrapped/[usuario]/view/route.ts` (`POST`) chamando `incrementWrappedViews` no Supabase e `revalidateTag(..., "max")`.
- [x] Disparar `POST /api/wrapped/[usuario]/view` via `components/ViewTracker.tsx` ao abrir a capa e atualizar `README.md` e `IA.md`.
- **Teste:** `npm run build`, `npm run lint` e testes HTTP ponta a ponta nos endpoints `GET` e `POST` e nas rotas `/`, `/ranking`, `/octocat` e `/usuario-inexistente`.

**Aprendizado:**
> Route Handlers (`route.ts`) permitem expor endpoints REST tradicionais no mesmo projeto Next.js, usando objetos padrão da Web (`Request` e `NextResponse`). Diferente das Server Actions (onde se usa `updateTag`), em Route Handlers a invalidação de cache com `'use cache'` é feita via `revalidateTag(tag, "max")`, que marca a tag para revalidação em segundo plano sem bloquear a resposta da API.

---

## Etapa Bônus — Login com GitHub, Avatares Otimizados e Comparação (`/vs/[a]/[b]`)
- [x] **Login com GitHub (Supabase Auth + `proxy.ts` + `/meus-wrappeds`):**
  - `lib/supabase-browser.ts` para iniciar o fluxo OAuth com GitHub (`signInWithOAuth`).
  - `app/(site)/auth/callback/page.tsx` + `app/api/auth/session/route.ts` (`POST`/`DELETE`) gravando cookie HttpOnly `sb-access-token`.
  - `proxy.ts` protegendo `/meus-wrappeds` na borda (redireciona para `/?auth=required` se não houver cookie).
  - `app/(site)/meus-wrappeds/page.tsx` listando os Wrappeds do usuário autenticado.
- [x] **Avatares otimizados (`next/image`):** `avatars.githubusercontent.com` liberado em `next.config.ts` (`images.remotePatterns`).
- [x] **Comparar dois usuários (`/vs/[a]/[b]`):** `app/(site)/vs/[a]/[b]/page.tsx` e `components/CompareForm.tsx` exibindo métricas lado a lado.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros; `proxy.ts` reconhecido como `ƒ Proxy (Middleware)` e rotas `/meus-wrappeds` e `/vs/[a]/[b]` validadas.

**Aprendizado:**
> No Next.js 16, o arquivo `middleware.ts` foi substituído por `proxy.ts`, que intercepta requisições antes da renderização para proteger rotas privadas (`/meus-wrappeds`). Além disso, ler `searchParams` ou `cookies()` em Server Components sob `cacheComponents: true` exige envolvê-los em `<Suspense>` para manter a casca estática da página.
