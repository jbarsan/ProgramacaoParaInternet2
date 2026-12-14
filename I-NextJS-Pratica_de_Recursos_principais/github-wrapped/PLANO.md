# Plano de Desenvolvimento — GitHub Wrapped (Next.js + Supabase)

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
> Aprendi como configurar todo o projeto Next.JS, principalmente tendo que ir buscar aprender como gerar e utilizar as secrets key do Github e principalmente do Supabase (que nunca utilizei). Essa etapa 0 (zero) foi interessante e cheia de descobertas para mim, pois pude aprender mais sobre o Supabase, que só já tinha ouvido falar.
---

## Etapa 1 — Sistema de Roteamento
**Requisito:** Rotas estáticas (`/`, `/ranking`), dinâmicas (`/[usuario]`, `/[usuario]/[tela]`), um route group `(site)` e uma intercepting route `@modal/(.)compartilhar` que abre "Compartilhar" como modal (mantendo `/[usuario]/compartilhar` como página completa).
- [x] Criar route group `app/(site)/` com `page.tsx` (`/`) e `ranking/page.tsx` (`/ranking`).
- [x] Criar `app/(site)/[usuario]/layout.tsx` (recebendo o slot `@modal`), `page.tsx` (capa), `compartilhar/page.tsx` (página completa) e `@modal/default.tsx` + `@modal/(.)compartilhar/page.tsx` (modal interceptado).
- [x] Criar `app/(site)/[usuario]/[tela]/page.tsx` para as 5 telas da retrospectiva (`numeros`, `linguagens`, `destaque`, `ritmo`, `resumo`).
- **Teste:** `npm run build` validou todas as rotas estáticas (`○`) e parciais (`◐`), incluindo `/[usuario]/(.)compartilhar`.

**Aprendizado:**
> No Next.js com `cacheComponents: true`, o `params` vem como uma `Promise`, que é um valor que ainda vai chegar quando a requisição acontecer, e não algo pronto na hora do build. Se eu faço `await params` logo no começo da rota dinâmica sem `<Suspense>`, o `next build` trava o prerender porque ele não tem esse dado pronto ainda. O `<Suspense>` serve justamente para avisar ao Next.js: "espera esse dado chegar aqui dentro e mostra um fallback enquanto isso". O route group `(site)` organiza pastas sem alterar a URL. Tive dificuldades para fazer o modal de compartilhamento funcionar, precisei de pesquisar na documentação e, claro, ajuda do Genésio.

---

## Etapa 2 — Sistema de Layouts
**Requisito:** Layout raiz com `metadata` e `next/font`; layout do player em `app/(site)/[usuario]/[tela]/layout.tsx` que persiste entre as telas (barra de progresso não remonta ao trocar `[tela]`).
- [x] Configurar `app/layout.tsx` com `metadata` do GitHub Wrapped, `next/font/google` e tema em tons de azul e branco (`#E9F1FA`, `#00ABE4`, `#FFFFFF`) em `app/globals.css`.
- [x] Criar `app/(site)/[usuario]/[tela]/layout.tsx` + `components/StoryShell.tsx` renderizando o shell persistente do player de stories (barra de progresso e controles).
- **Teste:** `npm run build` e `npm run lint` passaram sem erros, validando o layout persistente e o shell parcial.

**Aprendizado:**
> Entendi que no App Router do Next.js o `layout.tsx` envolve as rotas filhas e não é recriado do zero quando só o trecho final da URL muda. O framework troca apenas o que está dentro de `{children}`. Na prática, isso foi o que manteve o estado da barra de progresso  sem alterações enquanto eu navegava entre as telas. Demorei a entender o porquê dos `useParams()`, precisam estar dentro de um `<Suspense>`. Genésio me explicou que é para não travar o prerendering na hora do build.

---

## Etapa 3 — Sistema de Navegação
**Requisito:** `<Link>` entre as telas; `useRouter` para o avanço automático (timer) e atalhos de teclado (setas esquerda/direita) no player de stories.
- [x] Implementar o componente Client `'use client'` do player (`components/StoryShell.tsx`) com barra de progresso animada, avanço automático a cada 6s, botão Pausar/Continuar e setas `ArrowRight` / `ArrowLeft` (e `Espaço`) usando `useRouter`.
- [x] Conectar botões, barra de progresso e capa com `<Link>` para navegação declarativa com prefetching.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros; navegação por `<Link>` e `useRouter` validada.

**Aprendizado:**
> Vi como o Next.js junta dois jeitos de navegar: o `<Link>`, que já pré-carrega as rotas visíveis e troca só o pedaço da tela que mudou sem recarregar o site inteiro, e o `useRouter` (de `next/navigation`), que uso nos Client Components quando preciso disparar a troca via código, como nos atalhos de teclado (`ArrowLeft` e `ArrowRight`) (Genésio me ajudou aqui. Confesso que não estava sabendo como fazer). Como o `StoryShell` fica lá no `layout.tsx`, tanto a barra de progresso quanto o estado de pausa continuam funcionando sem resetar enquanto o usuário passa de uma tela para outra.

---

## Etapa 4 — Busca de Dados (GitHub + Supabase no Servidor)
**Requisito:** Funções em `lib/` que chamam a API do GitHub e o banco no servidor; o token nunca chega ao navegador.
- [x] Criar `lib/supabase.ts` usando `@supabase/supabase-js` com `SUPABASE_SECRET_KEY` (sem dependência de `cookies()`).
- [x] Criar `lib/github.ts` consultando `/users/{usuario}`, `/users/{usuario}/repos?per_page=100` e `/users/{usuario}/events/public?per_page=100` (até 300 eventos) com `Authorization: Bearer ${process.env.GITHUB_TOKEN}`.
- [x] Criar `lib/metrics.ts` para calcular: números do ano, top 5 linguagens, repositório destaque e ritmo (dia da semana e faixa de horário nos últimos 30 dias / até 300 eventos).
- [x] Criar `lib/wrapped.ts` para ler/salvar retrospectivas e reações no Supabase.
- **Teste:** `npm run build`, `npm run lint` e teste em Node.js validaram a consulta à API do GitHub (`/users/octocat` → 200) e a conexão com a tabela `wrapped` no Supabase.

**Aprendizado:**
> Não tenho muito o que falar dessa seção. Genésio criou o supabase.ts com os módulos que só rodam no servidor e garantiu que as chaves do `GITHUB` e do `SUPABASE` não vazassem para o código enviado ao navegador. Minha dificuldade maior foi entender como o Supabase funcionava.

---

## Etapa 5 — Server Components
**Requisito:** Toda busca de dados em Server Components; `'use client'` apenas no player, nas reações e no formulário.
- [x] Refatorar Home (`/`), Ranking (`/ranking`), Capa (`/[usuario]`) e Telas (`/[usuario]/[tela]`) para buscar dados diretamente em Server Components.
- [x] Isolar interatividade em Client Components pequenos (`components/GenerateForm.tsx`, `components/StoryShell.tsx`, `components/ReactionsBar.tsx`).
- [x] Liberar `avatars.githubusercontent.com` em `next.config.ts` para otimização com `next/image`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros; `/` e `/ranking` passaram a gerar Partial Prerender (`◐`) com streaming via `<Suspense>`.

**Aprendizado:**
> No App Router os componentes já nascem como Server Components por padrão. O que significa que posso escrever funções `async` direto neles para buscar dados no Supabase e na API do GitHub sem expor as chaves no navegador. Aqui eu tive que por em prática o uso do  `use client`. A parte mais difícil é entender o que deve rodar ou não no cliente (Confesso que ainda tenho dificuldades com isso).

---

## Etapa 6 — Loading e Streaming
**Requisito:** `loading.tsx` nas telas da retrospectiva; ao menos dois `<Suspense>` independentes na Home ou no Ranking.
- [x] Criar `app/(site)/[usuario]/[tela]/loading.tsx` com skeleton no estilo stories.
- [x] Na Home (`/`) e no Ranking (`/ranking`), separar as seções assíncronas ("Mais vistos" e "Mais reagidos") em componentes distintos envolvidos por `<Suspense>` independentes usando `components/Skeletons.tsx`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros, confirmando o shell estático com streaming via `<Suspense>` (`◐`).

**Aprendizado:**
> Vi a diferença entre usar o arquivo `loading.tsx` e colocar blocos `<Suspense>` manuais. O `loading.tsx` envolve a página inteira automaticamente e mostra um carregamento imediato quando navego entre as rotas. Fica ótimo durante as consultas no Supabase.

---

## Etapa 7 — Tratamento de Erros
**Requisito:** `notFound()` com `not-found.tsx` próprio para usuário inexistente; `error.tsx` com "Tentar de novo" para falha ou limite da API (403/429).
- [x] Criar `app/(site)/[usuario]/not-found.tsx` amigável e acionar `notFound()` quando o GitHub retornar 404 (`GitHubNotFoundError`) ou quando `[tela]` for inválida.
- [x] Criar `app/(site)/[usuario]/[tela]/error.tsx` e `app/(site)/[usuario]/error.tsx` (`'use client'`) exibindo mensagem clara e botão "Tentar de novo" (`reset()`).
- **Teste:** `npm run build` e `npm run lint` passaram sem erros, validando os limites de erro e `not-found.tsx`.

**Aprendizado:**
> Um recurso muito interessante é o tratamento de erros do Next.js. Criar arquivos únicos de erros e depois chamá-los se aproveitando dos recursos do React é uma ideia perfeita. Estudarei mais sobre esse recurso.

---

## Etapa 8 — Sistema de Cache
**Requisito:** `'use cache'` + `cacheLife` + `cacheTag` nas chamadas ao GitHub e no ranking.
- [x] Aplicar `'use cache'`, `cacheLife(...)` e `cacheTag('wrapped-' + usuario)` / `cacheTag('ranking')` nas funções de leitura em `lib/github.ts` e `lib/wrapped.ts`.
- [x] Garantir que nenhuma função com `'use cache'` leia `cookies()` ou `headers()`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros; `/` e `/ranking` passaram a ser pré-renderizados com `Revalidate: 1m, Expire: 1h`.

**Aprendizado:**
> Um recurso interessante e tive que pedir ajuda ao Genésio para entender (e ainda não consegui entender por completo, sorry). Eu entendi como a diretiva `'use cache'` deixa bem claro o que eu quero guardar em cache. Juntando isso com `cacheLife('minutes' | 'hours')` e `cacheTag(...)`, o próprio framework consegue transformar rotas como `/` e `/ranking` em páginas estáticas que se atualizam sozinhas a cada 1 minuto ou 1 hora, mas ainda me dá controle para invalidar esse cache na hora que eu quiser usando `updateTag` dentro das Server Actions. 

---

## Etapa 9 — Server Actions
**Requisito:** `gerarWrapped` (salva no banco e redireciona) e `reagir` (com `useActionState` e estado pendente), além de `atualizarWrapped`; validar a entrada; chamar `updateTag` depois de salvar.
- [x] Implementar `gerarWrapped`, `reagir` e `atualizarWrapped` em `lib/actions.ts` (`'use server'`).
- [x] Validar `username` e `kind` (`fogo`, `palmas`, `uau`), salvar no Supabase, chamar `updateTag('wrapped-' + usuario)` e `updateTag('ranking')`, e usar `redirect()` fora de `try/catch` em `gerarWrapped`.
- [x] Conectar `GenerateForm.tsx`, `ReactionsBar.tsx` e `RefreshButton.tsx` com `useActionState` e estado `isPending`.
- **Teste:** `npm run build` e `npm run lint` passaram sem erros.

**Aprendizado:**
> Na etapa 5 eu usei o `use client`, aqui eu usei o  `'use server'`. Esa diretiva é interessante, assim como o correspondente para clientes. Eu precisei estudar mais para entender como funciona, já que nunca tinha visto ou utilizado algo do tipo. Como todo esse trabalho e o uso do framework é uma novidade para mim, preciso me aprofundar mais, tanto no `react` quanto no `next.js`, para entender direito como funciona. Por enquanto o Genésio vai fazendo para mim e eu vou lendo e procurando entender como funciona na prática.
---

## Etapa 10 — API Routes e Finalização
**Requisito:** `GET /api/wrapped/[usuario]` devolve o JSON salvo (404 se não existir); `POST /api/wrapped/[usuario]/view` registra uma visualização.
- [x] Criar `app/api/wrapped/[usuario]/route.ts` (`GET`) retornando `200` com JSON ou `404`.
- [x] Criar `app/api/wrapped/[usuario]/view/route.ts` (`POST`) chamando `incrementWrappedViews` no Supabase e `revalidateTag(..., "max")`.
- [x] Disparar `POST /api/wrapped/[usuario]/view` via `components/ViewTracker.tsx` ao abrir a capa e atualizar `README.md` e `IA.md`.
- **Teste:** `npm run build`, `npm run lint` e testes HTTP ponta a ponta nos endpoints `GET` e `POST` e nas rotas `/`, `/ranking`, `/octocat` e `/usuario-inexistente`.

**Aprendizado:**
> Entendi que os Route Handlers (`route.ts`) servem quando eu preciso expor endpoints REST tradicionais dentro do próprio Next.js, trabalhando com os objetos padrão da Web (`Request` e `NextResponse`). A diferença na hora de limpar o cache com `'use cache'` é que, em vez de `updateTag` (que uso nas Server Actions), aqui eu uso `revalidateTag(tag, "max")`. Isso marca a tag para atualizar em segundo plano sem segurar a resposta da requisição da API.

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
> Nessa parte eu tive que procurar entender bem como funciona o sistema de chaves (secret keys) tanto do Github quanto do supabase. Durante o desenvolvimento funcionou perfeitamente, porém, ao subir para a Vercel, a autenticação simplesmente parou de funcionar e eu tive que procurar entender o que estava acontecendo. Descobri que as configurações no supabase e no github auth precisam ter o endereço correto que deve ser redirecionado. Quebrei a cabeça, mas agora está funcionando. Também tive dificuldades com a página de comparações. Ficava dando erro sempre que não conseguia encontrar um dos dois usuários, então tive que recorrer aos universitários (Genésio).


Agradeço desde já ao professor **Rogério da Silva** pela paciência e pelos materiais disponibilizados e ao meu amigo **Genésio** (Google Gemini - Agy) que sempre me ajuda nos momentos mais difíceis.
