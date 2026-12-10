# Testes do banco

Testes das regras que moram no banco — principalmente o fermento, onde quem conta o tempo de estudo é o servidor e não o navegador.

Eles rodam num Postgres comum, sem Supabase: o arquivo `00-supabase-falso.sql` cria o mínimo que as migrations esperam (os papéis `anon` e `authenticated`, a tabela `auth.users` e a função `auth.uid()`, que aqui lê um ajuste da sessão em vez do JWT).

```bash
# um Postgres descartável (precisa do postgresql instalado)
createdb ponte_teste
psql -d ponte_teste -f supabase/testes/00-supabase-falso.sql
for f in supabase/migrations/*.sql; do psql -d ponte_teste -v ON_ERROR_STOP=1 -f "$f"; done
psql -d ponte_teste -f supabase/testes/fermento.sql
```

Os erros que aparecem na saída são **esperados** — cada bloco diz o que deveria acontecer. Os que têm que falhar:

- uma segunda encomenda no forno (só uma por vez)
- criar uma encomenda já pronta (RLS)
- o anônimo tentando alimentar o fermento (sem permissão)

O resto mostra os números: a primeira batida vale 30 segundos, uma batida logo em seguida vale zero, o dia nunca passa da meta, uma pessoa não enxerga os dias da outra, o pote público não leva nada íntimo, e o bolo só sai quando as porções enchem o pote.

O bloco 15 confere a `confeitaria()` do mural: quem já tirou bolo aparece com o GitHub, a quantidade e o destino do último — e nada mais.
