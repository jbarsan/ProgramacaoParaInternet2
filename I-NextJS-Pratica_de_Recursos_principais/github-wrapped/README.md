# GitHub Wrapped — Next.js + Supabase

Aplicação web que transforma a atividade pública de um usuário do GitHub em uma retrospectiva interativa no estilo *stories*, com persistência no Supabase e link público compartilhável.

## Como rodar localmente

1. Acesse a pasta do projeto:
   ```bash
   cd github-wrapped
   ```
2. Instale as dependências (quando autorizado):
   ```bash
   npm install
   ```
3. Configure o arquivo `.env` na raiz de `github-wrapped/` com as variáveis listadas abaixo.
4. Execute o script `supabase/schema.sql` no SQL Editor do seu projeto Supabase.
5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
   *(Dica em ambientes Linux/IPv6 se o Node apresentar timeout ao chamar `api.github.com`: `NODE_OPTIONS=--dns-result-order=ipv4first npm run dev`)*
6. Acesse [http://localhost:3000](http://localhost:3000).

## Variáveis de ambiente necessárias (`.env`)

| Variável | Onde roda | Descrição |
| --- | --- | --- |
| `GITHUB_TOKEN` | Apenas servidor | Personal Access Token do GitHub (5.000 req/h) |
| `SUPABASE_URL` | Apenas servidor | URL do projeto no Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Apenas servidor | Chave pública do Supabase |
| `SUPABASE_SECRET_KEY` | Apenas servidor | Chave secreta do Supabase (escrita com bypass de RLS) |
| `SUPABASE_JWKS_URL` | Apenas servidor | Endpoint JWKS do Supabase |
| `NEXT_PUBLIC_SUPABASE_URL` | Servidor e cliente | URL pública do Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Servidor e cliente | Chave pública exposta ao cliente (quando necessário) |

> **Importante:** `GITHUB_TOKEN` e `SUPABASE_SECRET_KEY` nunca devem receber o prefixo `NEXT_PUBLIC_`.

## Requisito → Arquivo(s) (10 recursos do Next.js 16)

| #   | Recurso               | Arquivo(s)                                                                                                                                                                                                                                                                                                        |
| --- | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Sistema de Roteamento | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/layout.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/compartilhar/page.tsx`, `app/(site)/[usuario]/@modal/default.tsx`, `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx`, `app/(site)/[usuario]/[tela]/page.tsx` |
| 2   | Sistema de Layouts    | `app/layout.tsx`, `app/globals.css`, `app/(site)/[usuario]/layout.tsx`, `app/(site)/[usuario]/[tela]/layout.tsx`, `components/StoryShell.tsx`                                                                                                                                                                     |
| 3   | Sistema de Navegação  | `components/StoryShell.tsx` (`useRouter`, `<Link>`), `app/(site)/[usuario]/page.tsx` (`<Link>`), `app/(site)/[usuario]/[tela]/page.tsx` (`<Link>`), `app/(site)/page.tsx` (`<Link>`)                                                                                                                              |
| 4   | Loading e Streaming   | `app/(site)/[usuario]/[tela]/loading.tsx`, `components/Skeletons.tsx`, `app/(site)/page.tsx` (`<Suspense>`), `app/(site)/ranking/page.tsx` (`<Suspense>`)                                                                                                                                                         |
| 5   | Tratamento de Erros   | `app/(site)/[usuario]/not-found.tsx`, `app/(site)/[usuario]/error.tsx`, `app/(site)/[usuario]/[tela]/error.tsx`, `app/(site)/[usuario]/page.tsx` (`notFound()`), `app/(site)/[usuario]/[tela]/page.tsx` (`notFound()`)                                                                                            |
| 6   | Server Components     | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/[tela]/page.tsx`, `components/GenerateForm.tsx`, `components/ReactionsBar.tsx`, `components/StoryShell.tsx`                                                                                          |
| 7   | Busca de Dados        | `lib/github.ts`, `lib/supabase.ts`, `lib/metrics.ts`, `lib/wrapped.ts`                                                                                                                                                                                                                                            |
| 8   | Sistema de Cache      | `lib/github.ts`, `lib/wrapped.ts` (`'use cache'`, `cacheLife`, `cacheTag`)                                                                                                                                                                                                                                        |
| 9   | Server Actions        | `lib/actions.ts` (`gerarWrapped`, `reagir`, `atualizarWrapped`, `updateTag`), `components/GenerateForm.tsx`, `components/ReactionsBar.tsx`, `components/RefreshButton.tsx` (`useActionState`)                                                                                                                     |
| 10  | API Routes            | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts`, `components/ViewTracker.tsx`                                                                                                                                                                                                     |

## Bônus implementados

- **Login com GitHub + Área "Meus Wrappeds":**
  - `proxy.ts` protege `/meus-wrappeds` redirecionando para `/?auth=required` se não houver sessão.
  - `app/(site)/auth/callback/page.tsx` e `app/api/auth/session/route.ts` finalizam a autenticação via Supabase Auth e gravam o cookie HttpOnly `sb-access-token`.
  - `app/(site)/meus-wrappeds/page.tsx` lista os Wrappeds do usuário autenticado.
- **Avatares otimizados:** `next/image` com `avatars.githubusercontent.com` configurado em `next.config.ts`.
- **Comparar dois usuários:** rota `/vs/[a]/[b]` (`app/(site)/vs/[a]/[b]/page.tsx`) e formulário na Home (`components/CompareForm.tsx`).

### Como realizar o login com GitHub

1. No painel do **Supabase** (*Authentication → Providers → GitHub*), ative o provedor **GitHub**, informe o **Client ID** (`GITHUB_OAUTH_CLIENT_ID`) e o **Client Secret** (`GITHUB_OAUTH_CLIENT_SECRET`), e utilize a Callback URL (`SUPABASE_OAUTH_CALLBACK_URL`) no OAuth App do GitHub.
2. Em *Authentication → URL Configuration*, adicione `http://localhost:3000/auth/callback` (e a URL do deploy na Vercel) em **Redirect URLs**.
3. Na Home da aplicação, clique em **Entrar com GitHub**, autorize o app no GitHub e você será redirecionado automaticamente para `/meus-wrappeds`.
