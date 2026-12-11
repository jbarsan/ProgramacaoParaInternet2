-- Schema do banco de dados para o GitHub Wrapped (Supabase / PostgreSQL)

create table if not exists wrapped (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  year int not null,
  data jsonb not null,
  views int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (username, year)
);

create table if not exists reactions (
  id bigint generated always as identity primary key,
  wrapped_id uuid not null references wrapped(id) on delete cascade,
  kind text not null check (kind in ('fogo', 'palmas', 'uau')),
  created_at timestamptz not null default now()
);

create index if not exists idx_wrapped_views on wrapped (views desc);
create index if not exists idx_reactions_wrapped_id on reactions (wrapped_id);

-- Leitura pública; escrita apenas pelo servidor (usando SUPABASE_SECRET_KEY)
alter table wrapped enable row level security;
alter table reactions enable row level security;

create policy "leitura publica" on wrapped for select using (true);
create policy "leitura publica" on reactions for select using (true);

-- Contador de visualizações atômico (evita condição de corrida)
create or replace function increment_views(w uuid) returns void
language sql as $$
  update wrapped set views = views + 1 where id = w;
$$;

-- Permissões para os papéis da API do Supabase (PostgREST)
grant usage on schema public to anon, authenticated, service_role;
grant select on public.wrapped, public.reactions to anon, authenticated;
grant all on public.wrapped, public.reactions to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
grant execute on function public.increment_views(uuid) to service_role;
