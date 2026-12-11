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
