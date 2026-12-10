\set ON_ERROR_STOP 0
\pset tuples_only on
insert into auth.users values
  ('11111111-1111-1111-1111-111111111111', '{"user_name":"clehdev"}'),
  ('22222222-2222-2222-2222-222222222222', '{"user_name":"outra-pessoa"}');

\echo '--- 1. encomenda no nome certo, mesmo mandando outro @'
set role authenticated;
set teste.uid = '11111111-1111-1111-1111-111111111111';
insert into public.encomendas (usuario, github, partida, destino, minutos_por_dia, dias_por_semana, horario, semanas, medos, medo_texto, porque)
values ('11111111-1111-1111-1111-111111111111', 'impostor', 'experiente', 'back-end', 30, 5, 'noite', 4, '{ia,ingles}', 'medo de ficar para tras', 'trabalhar fora');
select 'github gravado = ' || github from public.encomendas;

\echo '--- 2. os medos entraram no resumo anonimo'
reset role;
select 'linhas em medos = ' || count(*) from public.medos;

\echo '--- 3. segunda encomenda no forno: tem que falhar'
set role authenticated;
insert into public.encomendas (usuario, github, partida, destino, minutos_por_dia, dias_por_semana, horario, semanas)
values ('11111111-1111-1111-1111-111111111111', 'x', 'zero', 'mobile', 15, 3, 'manha', 4);

\echo '--- 4. criar ja pronta: tem que falhar (RLS)'
reset role; update public.encomendas set estado='cancelada'; set role authenticated;
insert into public.encomendas (usuario, github, partida, destino, minutos_por_dia, dias_por_semana, horario, semanas, estado)
values ('11111111-1111-1111-1111-111111111111', 'x', 'zero', 'mobile', 15, 3, 'manha', 4, 'pronta');
reset role; update public.encomendas set estado='assando'; set role authenticated;

\echo '--- 5. alimentar: primeira batida vale 30s'
select public.alimentar_fermento('back-end/o-que-faz');
\echo '--- 6. batida logo em seguida: nao vale nada'
select public.alimentar_fermento('back-end/o-que-faz');
\echo '--- 7. 40s depois: vale 30 (nunca mais que 30)'
reset role; update public.alimentadas set ultima_batida = now() - interval '40 seconds'; set role authenticated;
select public.alimentar_fermento('back-end/ferramentas');
\echo '--- 8. teto do dia: quase na meta + 1 batida nao passa de 1800'
reset role; update public.alimentadas set segundos = 1790, ultima_batida = now() - interval '5 minutes'; set role authenticated;
select public.alimentar_fermento('back-end/conceitos');
\echo '--- 9. aula com formato estranho e ignorada'
reset role; update public.alimentadas set ultima_batida = now() - interval '1 minute'; set role authenticated;
select public.alimentar_fermento('<script>alert(1)</script>');
reset role; select 'aulas do dia = ' || array_to_string(aulas, ', ') from public.alimentadas;

\echo '--- 10. outra pessoa nao ve a encomenda de clehdev'
set role authenticated; set teste.uid = '22222222-2222-2222-2222-222222222222';
select 'encomendas visiveis para outra pessoa = ' || count(*) from public.encomendas;
select 'dias visiveis para outra pessoa = ' || count(*) from public.alimentadas;

\echo '--- 11. anonimo nao alimenta'
reset role; set role anon; set teste.uid = '';
select public.alimentar_fermento('back-end/o-que-faz');

\echo '--- 12. o pote publico, sem nada intimo'
select public.fermento_publico('clehdev');
select 'tem medo_texto? ' || (public.fermento_publico('clehdev')::text like '%medo%') || ' / tem porque? ' || (public.fermento_publico('clehdev')::text like '%trabalhar fora%');
select 'quem nao tem encomenda = ' || coalesce(public.fermento_publico('ninguem')::text, 'null');

\echo '--- 13. bolo: com 1 dia nao sai; com 20 dias cheios sai'
reset role; set role authenticated; set teste.uid = '11111111-1111-1111-1111-111111111111';
select 'retirar com pouco = ' || public.retirar_bolo();
reset role;
insert into public.alimentadas (usuario, dia, segundos, meta_segundos)
select '11111111-1111-1111-1111-111111111111', (now() at time zone 'America/Sao_Paulo')::date + g, 1800, 1800
  from generate_series(1, 19) g;
set role authenticated;
select 'retirar com 20 porcoes = ' || public.retirar_bolo();
reset role; select 'estado = ' || estado || ', bolos = ' || (public.fermento_publico('clehdev')->>'bolos') from public.encomendas;

\echo '--- 14. sem encomenda no forno, alimentar devolve null'
set role authenticated;
select 'alimentar sem forno = ' || coalesce(public.alimentar_fermento('back-end/roadmap')::text, 'null');

\echo '--- 15. a confeitaria do mural: quem tirou bolo, sem nada intimo'
reset role; set role anon;
select public.confeitaria();
select 'tem medo ou porque? ' || (public.confeitaria()::text ~ '(medo|porque|horario|trabalhar fora)');
