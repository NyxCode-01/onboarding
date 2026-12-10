-- ===========================================================================
-- A encomenda e o fermento.
--
-- A encomenda é o plano que a pessoa escolhe no Café: de onde sai, aonde quer
-- chegar, quanto tempo tem por dia e por quantas semanas. O fermento é a
-- constância: cada dia de estudo alimenta o pote, e quando ele enche, a
-- encomenda fica pronta e vira um bolo.
--
-- Três regras guiam tudo aqui:
--
--   1. Quem conta o tempo é o servidor, nunca o navegador. O site só avisa
--      "estou estudando" a cada 30 segundos; esta migration decide quanto
--      isso vale, recusa aviso rápido demais e corta o que passar da meta do
--      dia. Ninguém enche o bolo pelo console.
--
--   2. Estudar 2 horas não vale por 4 dias. O teto do dia é a meta que a
--      própria pessoa escolheu (15, 30, 45 ou 60 minutos).
--
--   3. O que é íntimo fica íntimo. O medo escrito com as próprias palavras e
--      o "porquê" só a dona lê (RLS). O pote em si é público, como o card do
--      mural, porque ele aparece no Meu cantinho da comunidade.
--
-- O dia é o de São Paulo: a comunidade é brasileira, e um dia que vira à
-- meia-noite de Londres cortaria o estudo da noite no meio.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- As encomendas
-- ---------------------------------------------------------------------------

create table public.encomendas (
  id uuid primary key default gen_random_uuid(),
  usuario uuid not null references auth.users (id) on delete cascade,
  -- Preenchido pelo servidor a partir do login do GitHub: não dá para encomendar no nome de outro.
  github text not null,

  partida text not null
    check (partida in ('zero', 'comecando', 'trabalho', 'experiente')),
  -- Id de uma trilha do Café (uma profissão) ou de um destino de "aprender uma coisa".
  destino text not null check (destino ~ '^[a-z0-9-]{2,40}$'),
  minutos_por_dia integer not null check (minutos_por_dia in (15, 30, 45, 60)),
  dias_por_semana integer not null check (dias_por_semana between 3 and 7),
  horario text not null check (horario in ('manha', 'almoco', 'tarde', 'noite')),
  semanas integer not null check (semanas in (4, 8, 12)),
  -- Quer trabalhar fora do Brasil: o plano puxa o inglês e a vitrine para perto.
  fora boolean not null default false,

  -- Os mesmos medos da comunidade (lista fechada), que também entram no resumo anônimo.
  medos text[] not null default '{}'
    check (cardinality(medos) <= 3
      and medos <@ array['ia','insuficiente','emprego','rapido','logica','errar','area','ingles']::text[]),
  -- O medo com as próprias palavras. Só a dona lê.
  medo_texto text check (char_length(medo_texto) <= 500),
  -- A frase para ler quando der vontade de parar. Só a dona lê.
  porque text check (char_length(porque) <= 160),

  estado text not null default 'assando' check (estado in ('assando', 'pronta', 'cancelada')),
  criada_em timestamptz not null default now(),
  pronta_em timestamptz
);

-- Uma encomenda no forno por vez: foco é a regra do plano inteiro.
create unique index encomendas_uma_assando
  on public.encomendas (usuario)
  where estado = 'assando';

create index encomendas_por_github on public.encomendas (lower(github));

alter table public.encomendas enable row level security;

create policy "Cada um vê as próprias encomendas"
  on public.encomendas for select to authenticated
  using (auth.uid() = usuario);

-- Só dá para criar encomenda nova, no próprio nome, ainda no forno.
-- Mudar de estado (pronta, cancelada) só pelas funções abaixo, que conferem as regras.
create policy "Cada um faz a própria encomenda"
  on public.encomendas for insert to authenticated
  with check (auth.uid() = usuario and estado = 'assando' and pronta_em is null);

-- O @usuário vem do login, nunca do que o navegador mandou.
create or replace function public.encomenda_preencher_github()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_github text;
begin
  select lower(coalesce(
           raw_user_meta_data ->> 'user_name',
           raw_user_meta_data ->> 'preferred_username'))
    into v_github
    from auth.users
   where id = new.usuario;

  if v_github is null or v_github = '' then
    raise exception 'A encomenda precisa de um login do GitHub.';
  end if;

  new.github := v_github;
  new.criada_em := now();
  return new;
end;
$$;

create trigger encomendas_antes_de_inserir
  before insert on public.encomendas
  for each row execute function public.encomenda_preencher_github();

-- Os medos escolhidos entram também no resumo anônimo da comunidade, como
-- quando alguém responde a pergunta no Meu cantinho. Só a lista fechada:
-- o texto livre nunca sai daqui.
create or replace function public.encomenda_contar_medos()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if cardinality(new.medos) > 0 then
    insert into public.medos (medos) values (new.medos);
  end if;
  return new;
end;
$$;

create trigger encomendas_depois_de_inserir
  after insert on public.encomendas
  for each row execute function public.encomenda_contar_medos();

-- ---------------------------------------------------------------------------
-- Os dias de estudo (as alimentadas do fermento)
-- ---------------------------------------------------------------------------

create table public.alimentadas (
  usuario uuid not null references auth.users (id) on delete cascade,
  dia date not null,
  segundos integer not null default 0 check (segundos >= 0),
  -- A meta do dia, guardada junto: se a pessoa trocar de encomenda, o passado não muda.
  meta_segundos integer not null check (meta_segundos > 0),
  ultima_batida timestamptz,
  -- Por onde ela passou no dia (trilha/aula), só para mostrar de volta.
  aulas text[] not null default '{}',
  primary key (usuario, dia)
);

alter table public.alimentadas enable row level security;

-- Ler, cada um os próprios dias. Escrever, ninguém: só a função abaixo.
create policy "Cada um vê os próprios dias"
  on public.alimentadas for select to authenticated
  using (auth.uid() = usuario);

/**
 * O site chama isto a cada 30 segundos de estudo ativo numa aula.
 *
 * Vale o tempo real desde o último aviso, até 30 segundos. Aviso com menos de
 * 25 segundos de distância não vale nada, e o dia nunca passa da meta. Sem
 * encomenda no forno, não há o que alimentar e a função devolve null.
 */
create or replace function public.alimentar_fermento(p_aula text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_meta integer;
  v_linha public.alimentadas;
  v_ganho integer;
  v_aula text := nullif(trim(coalesce(p_aula, '')), '');
begin
  if v_uid is null then
    raise exception 'Para alimentar o fermento é preciso entrar com o GitHub.';
  end if;

  select minutos_por_dia * 60 into v_meta
    from public.encomendas
   where usuario = v_uid and estado = 'assando';
  if v_meta is null then
    return null;
  end if;

  if v_aula is not null and v_aula !~ '^[a-z0-9-]{1,40}/[a-z0-9-]{1,80}$' then
    v_aula := null;
  end if;

  insert into public.alimentadas (usuario, dia, meta_segundos)
  values (v_uid, v_hoje, v_meta)
  on conflict (usuario, dia) do nothing;

  select * into v_linha
    from public.alimentadas
   where usuario = v_uid and dia = v_hoje
     for update;

  -- Aviso rápido demais: não conta, mas devolve como está.
  if v_linha.ultima_batida is not null and now() - v_linha.ultima_batida < interval '25 seconds' then
    return jsonb_build_object('dia', v_linha.dia, 'segundos', v_linha.segundos, 'meta_segundos', v_linha.meta_segundos);
  end if;

  v_ganho := case
    when v_linha.ultima_batida is null then 30
    else least(30, greatest(0, floor(extract(epoch from now() - v_linha.ultima_batida))::integer))
  end;

  update public.alimentadas
     set meta_segundos = v_meta,
         segundos = least(v_meta, segundos + v_ganho),
         ultima_batida = now(),
         aulas = case
                   when v_aula is null or v_aula = any(aulas) or cardinality(aulas) >= 40 then aulas
                   else aulas || v_aula
                 end
   where usuario = v_uid and dia = v_hoje
  returning * into v_linha;

  return jsonb_build_object('dia', v_linha.dia, 'segundos', v_linha.segundos, 'meta_segundos', v_linha.meta_segundos);
end;
$$;

-- ---------------------------------------------------------------------------
-- Retirar o bolo e desistir da encomenda
-- ---------------------------------------------------------------------------

/**
 * Quando o pote enche, a encomenda vira bolo.
 *
 * O servidor confere com a conta crua (a soma das porções de cada dia, sem
 * descontar a fome). A conta da tela desconta a fome e por isso é sempre mais
 * difícil: se a tela diz que encheu, aqui também encheu.
 */
create or replace function public.retirar_bolo()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_enc public.encomendas;
  v_porcoes numeric;
begin
  if v_uid is null then
    return false;
  end if;

  select * into v_enc
    from public.encomendas
   where usuario = v_uid and estado = 'assando';
  if not found then
    return false;
  end if;

  select coalesce(sum(least(1.0, segundos::numeric / meta_segundos)), 0) into v_porcoes
    from public.alimentadas
   where usuario = v_uid
     and dia >= (v_enc.criada_em at time zone 'America/Sao_Paulo')::date;

  if v_porcoes < v_enc.semanas * v_enc.dias_por_semana then
    return false;
  end if;

  update public.encomendas
     set estado = 'pronta', pronta_em = now()
   where id = v_enc.id;
  return true;
end;
$$;

/** Trocar de encomenda: a do forno é cancelada, sem apagar nada do histórico. */
create or replace function public.cancelar_encomenda()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return false;
  end if;
  update public.encomendas
     set estado = 'cancelada'
   where usuario = auth.uid() and estado = 'assando';
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- O pote público, para o Meu cantinho da comunidade
-- ---------------------------------------------------------------------------

/**
 * O pote de alguém, pelo @usuário do GitHub.
 *
 * Devolve só o que o desenho precisa: o destino, o tamanho do pote, os dias
 * estudados e quantos bolos a pessoa já tem. Nunca os medos, o texto livre,
 * o "porquê" ou o horário: isso é da encomenda, não do pote.
 */
create or replace function public.fermento_publico(p_github text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with enc as (
    select *
      from public.encomendas
     where lower(github) = lower(trim(p_github))
       and estado in ('assando', 'pronta')
     order by (estado = 'assando') desc, criada_em desc
     limit 1
  )
  select case when not exists (select 1 from enc) then null else (
    select jsonb_build_object(
      'destino', enc.destino,
      'semanas', enc.semanas,
      'dias_por_semana', enc.dias_por_semana,
      'minutos_por_dia', enc.minutos_por_dia,
      'estado', enc.estado,
      'criada_em', enc.criada_em,
      'pronta_em', enc.pronta_em,
      'bolos', (select count(*) from public.encomendas b
                 where lower(b.github) = lower(trim(p_github)) and b.estado = 'pronta'),
      'dias', coalesce((
        select jsonb_agg(jsonb_build_object('dia', a.dia, 'segundos', a.segundos, 'meta_segundos', a.meta_segundos)
                         order by a.dia)
          from public.alimentadas a
         where a.usuario = enc.usuario
           and a.dia >= (enc.criada_em at time zone 'America/Sao_Paulo')::date
      ), '[]'::jsonb)
    )
    from enc
  ) end;
$$;

-- Toda função nasce executável por qualquer um no Postgres (o papel PUBLIC), e o
-- Supabase ainda dá acesso explícito ao anon. Fecha tudo primeiro e abre só o
-- que cada papel precisa: a checagem de auth.uid() dentro das funções fica como
-- segunda tranca, não como a única.
revoke execute on function public.alimentar_fermento(text) from public, anon;
revoke execute on function public.retirar_bolo() from public, anon;
revoke execute on function public.cancelar_encomenda() from public, anon;
revoke execute on function public.encomenda_preencher_github() from public, anon, authenticated;
revoke execute on function public.encomenda_contar_medos() from public, anon, authenticated;

grant execute on function public.alimentar_fermento(text) to authenticated;
grant execute on function public.retirar_bolo() to authenticated;
grant execute on function public.cancelar_encomenda() to authenticated;
grant execute on function public.fermento_publico(text) to anon, authenticated;
