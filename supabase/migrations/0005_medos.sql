-- "Você não está sozinho": medos sobre o futuro na tecnologia, de forma anônima.
-- Rode no SQL Editor do Supabase, depois das migrações anteriores.
--
-- Privacidade:
--   * não guarda quem respondeu (nem GitHub, nem nome, nem IP);
--   * só aceita opções de uma lista fechada (nada de texto livre para moderar);
--   * visitantes só conseguem INSERIR. Ninguém lê as linhas pelo site;
--   * o site só vê o resumo em números, pela função resumo_medos().
-- Os ids precisam bater com MEDOS em src/lib/cantinho.ts.

create table public.medos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  medos text[] not null
    check (cardinality(medos) between 1 and 3
      and medos <@ array['ia','insuficiente','emprego','rapido','logica','errar','area','ingles']::text[])
);

alter table public.medos enable row level security;

revoke all on table public.medos from public, anon, authenticated;
grant insert on table public.medos to anon;
grant all on table public.medos to service_role;

create policy "Medos anônimos, apenas insert"
  on public.medos for insert to anon with check (true);

-- Resumo público: quantas respostas e quantas vezes cada medo apareceu. Nenhuma linha individual.
create or replace function public.resumo_medos()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.medos),
    'medos', coalesce(
      (select jsonb_object_agg(medo, quantidade)
         from (select unnest(medos) as medo, count(*) as quantidade
                 from public.medos
                group by 1) t),
      '{}'::jsonb
    )
  );
$$;

revoke all on function public.resumo_medos() from public;
grant execute on function public.resumo_medos() to anon;
