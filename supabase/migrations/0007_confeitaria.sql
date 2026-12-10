-- A confeitaria do mural: quem já tirou bolo do forno.
--
-- O mural da comunidade mostra, em destaque, quem completou uma encomenda no
-- Café de Estudos. Esta função devolve só o que já é público no pote de cada
-- um (o GitHub, quantos bolos e o destino do último), mais um número anônimo:
-- quantos fermentos estão no forno agora. Nada de medos, porquê ou horário.

create or replace function public.confeitaria()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with prontas as (
    select lower(github) as github, destino, pronta_em
      from public.encomendas
     where estado = 'pronta'
  ),
  por_pessoa as (
    select github,
           count(*)::int as bolos,
           max(pronta_em) as ultimo,
           (array_agg(destino order by pronta_em desc))[1] as destino
      from prontas
     group by github
  )
  select jsonb_build_object(
    'no_forno', (select count(*)::int from public.encomendas where estado = 'assando'),
    'confeiteiros', coalesce((
      select jsonb_agg(
               jsonb_build_object('github', github, 'bolos', bolos, 'destino', destino, 'ultimo', ultimo)
               order by bolos desc, ultimo desc)
        from (select * from por_pessoa order by bolos desc, ultimo desc limit 60) t
    ), '[]'::jsonb)
  );
$$;

revoke execute on function public.confeitaria() from public;
grant execute on function public.confeitaria() to anon, authenticated;
