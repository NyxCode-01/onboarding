import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Globe2,
  GraduationCap,
  Lock,
} from "lucide-react";

import { ESTUDOS_URL } from "@/config";
import { PoteDeFermento } from "@/components/fermento/pote";
import { hojeEmSaoPaulo, type EstadoDoFermento } from "@/lib/fermento";
import { MAX_MEDOS, MEDOS } from "@/lib/medos-lista";

import { ONBOARDING_URL, buscarTrilha } from "../catalogo";
import { useConta } from "../conta/conta";
import {
  apagarRascunho,
  cancelarEncomenda,
  guardarRascunho,
  lerRascunho,
  levarAoForno,
  useForno,
  type Rascunho,
} from "../encomenda/dados";
import {
  DESTINOS,
  FALAS,
  FORA_DO_BRASIL,
  GRADUACOES,
  HORARIOS,
  MINUTOS,
  PARTIDAS,
  RECOMENDACAO_FACULDADE,
  SEMANAS,
  SINAIS,
  buscarDestino,
  type Partida,
} from "../encomenda/destinos";
import { dataBonita } from "../encomenda/datas";
import { BotaoEntrarGithub } from "../encomenda/painel";
import { montarPlano, proximaAula } from "../encomenda/plano";

/**
 * O balcão de encomendas: o pedido de um plano de estudos, passo a passo.
 *
 * Cada passo é um ingrediente que cai na tigela lá em cima. O padeiro fala
 * uma frase em cada um, e o pedido inteiro fica guardado neste navegador até
 * ir para o forno — inclusive durante a ida e a volta do GitHub.
 */

const PASSOS = [
  { id: "balcao", ingrediente: "🧑‍🍳", nome: "Balcão" },
  { id: "partida", ingrediente: "🌾", nome: "Ponto de partida" },
  { id: "destino", ingrediente: "🍫", nome: "Sabor" },
  { id: "medos", ingrediente: "🧂", nome: "Uma pitada de medo" },
  { id: "tempo", ingrediente: "⏱️", nome: "Tempo por dia" },
  { id: "horario", ingrediente: "🕰️", nome: "Horário" },
  { id: "prazo", ingrediente: "🔥", nome: "Tempo de forno" },
  { id: "porque", ingrediente: "💌", nome: "Para quem" },
  { id: "comanda", ingrediente: "🧾", nome: "Comanda" },
] as const;
type PassoId = (typeof PASSOS)[number]["id"];

const RESPOSTA_PARTIDA: Record<Partida, string> = {
  zero: "Do zero é o melhor lugar para começar: nada para desaprender.",
  comecando: "Travar faz parte. A diferença agora é que vai ter um ritmo.",
  trabalho: "Você já sabe o caminho da cozinha. Vamos pular o que você já tem.",
  experiente:
    "Estrada conta muito. Sentir-se para trás é sinal de que você enxerga o próximo nível.",
};

const SUGESTOES_PORQUE = [
  "Pela minha família",
  "Para trabalhar fora do Brasil",
  "Para provar para mim que eu consigo",
  "Para mudar de vida",
];

const VAZIO: Rascunho = {
  partida: "zero",
  destino: "",
  fora: false,
  medos: [],
  medo_texto: "",
  minutos_por_dia: 30,
  dias_por_semana: 5,
  horario: "noite",
  semanas: 12,
  porque: "",
};

function linkDoMedo(url: string): string {
  if (url.startsWith(ESTUDOS_URL)) return url.slice(ESTUDOS_URL.length) || "/";
  if (url.startsWith("/")) return ONBOARDING_URL + url;
  return url;
}

function somarDias(dias: number): string {
  const [a = 1970, m = 1, d = 1] = hojeEmSaoPaulo().split("-").map(Number);
  const data = new Date(Date.UTC(a, m - 1, d + dias));
  return data.toISOString().slice(0, 10);
}

export function PaginaEncomenda() {
  const conta = useConta();
  const forno = useForno();
  const inicio = useRef(lerRascunho());
  const [passo, setPasso] = useState(() => Math.min(inicio.current?.passo ?? 0, PASSOS.length - 1));
  const [r, setR] = useState<Rascunho>(() => ({ ...VAZIO, ...inicio.current }));
  const [partidaEscolhida, setPartidaEscolhida] = useState(Boolean(inicio.current?.partida));
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [pronto, setPronto] = useState(false);
  const topo = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = "Encomenda · Estudos Unidunedev";
  }, []);

  useEffect(() => {
    if (!pronto) guardarRascunho({ ...r, passo });
  }, [r, passo, pronto]);

  const id: PassoId = PASSOS[passo]?.id ?? "balcao";
  const destino = buscarDestino(r.destino);
  const plano = useMemo(() => (r.destino ? montarPlano(r) : null), [r]);
  const retirada = somarDias(r.semanas * 7);
  const temNoForno = forno.fase === "pronto" && forno.encomenda?.estado === "assando";

  function mudar<K extends keyof Rascunho>(campo: K, valor: Rascunho[K]) {
    setR((atual) => ({ ...atual, [campo]: valor }));
  }

  function ir(novo: number) {
    setPasso(Math.max(0, Math.min(PASSOS.length - 1, novo)));
    setErro("");
    requestAnimationFrame(() =>
      topo.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  const podeSeguir =
    id === "partida" ? partidaEscolhida : id === "destino" ? Boolean(destino) : true;

  async function enviar() {
    if (conta.fase !== "dentro") return;
    setEnviando(true);
    setErro("");
    try {
      if (temNoForno) await cancelarEncomenda();
      await levarAoForno(conta.conta.id, r);
      apagarRascunho();
      setPronto(true);
      requestAnimationFrame(() => topo.current?.scrollIntoView({ behavior: "smooth" }));
    } catch {
      setErro("O forno não acendeu. Confira sua internet e tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  if (pronto && plano) return <NoForno r={r} plano={plano} />;

  return (
    <main className="balcao" ref={topo}>
      <div className="balcao-luz" aria-hidden="true" />
      <header className="balcao-topo">
        <p className="kicker">🧾 BALCÃO DE ENCOMENDAS</p>
        <Tigela passo={passo} />
      </header>

      <div className="balcao-cartao">
        <div className="balcao-padeiro">
          <span className="balcao-padeiro-rosto" aria-hidden="true">
            🧑‍🍳
          </span>
          <p key={id} className="balcao-fala">
            {id === "balcao" ? FALAS.balcao : FALAS[id]}
          </p>
        </div>

        <div key={id} className="balcao-passo">
          {id === "balcao" && (
            <div className="passo-balcao">
              <h1>
                Encomende o seu futuro.
                <br />
                <em>A gente assa junto.</em>
              </h1>
              <p>
                Em dois minutos você escolhe aonde quer chegar, quanto tempo cabe no seu dia e por
                quantas semanas. A gente transforma isso em uma receita: o que estudar em cada
                semana, aqui no Café.
              </p>
              <ul className="passo-balcao-como">
                <li>
                  <span aria-hidden="true">🫙</span> Cada dia de estudo alimenta o seu pote de
                  fermento.
                </li>
                <li>
                  <span aria-hidden="true">⏳</span> Existe um teto por dia: estudar 3 horas não
                  enche o pote de uma vez. Constância vale mais.
                </li>
                <li>
                  <span aria-hidden="true">🎂</span> Pote cheio vira bolo, e o bolo vai para a sua
                  vitrine.
                </li>
              </ul>
            </div>
          )}

          {id === "partida" && (
            <fieldset className="passo-opcoes">
              <legend>De onde você sai?</legend>
              {PARTIDAS.map((p) => (
                <Opcao
                  key={p.id}
                  marcada={partidaEscolhida && r.partida === p.id}
                  onClick={() => {
                    mudar("partida", p.id);
                    setPartidaEscolhida(true);
                  }}
                  emoji={p.emoji}
                  titulo={p.nome}
                  texto={p.texto}
                />
              ))}
              {partidaEscolhida && <p className="passo-eco">{RESPOSTA_PARTIDA[r.partida]}</p>}
            </fieldset>
          )}

          {id === "destino" && (
            <div className="passo-destino">
              <fieldset className="destino-grade">
                <legend>Aonde você quer chegar?</legend>
                {DESTINOS.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    className={"destino-cartao" + (r.destino === d.id ? " marcado" : "")}
                    aria-pressed={r.destino === d.id}
                    onClick={() => mudar("destino", d.id)}
                  >
                    {d.recomendado && (
                      <span className="destino-recomendado">⭐ a gente recomenda</span>
                    )}
                    <span className="destino-emoji" aria-hidden="true">
                      {d.emoji}
                    </span>
                    <strong>{d.nome}</strong>
                    <small className={`destino-sinal destino-sinal--${d.sinal}`}>
                      {SINAIS[d.sinal].rotulo}
                    </small>
                  </button>
                ))}
              </fieldset>

              {destino && (
                <article key={destino.id} className="destino-detalhe">
                  <h3>
                    {destino.emoji} {destino.nome}
                  </h3>
                  <p>
                    <strong>O que faz:</strong> {destino.oQueE}
                  </p>
                  <p>
                    <strong>E a IA?</strong> {destino.comIA}
                  </p>
                  <p className="destino-caminho">
                    <strong>A receita passa por:</strong>{" "}
                    {plano?.caminho.map((t) => {
                      const trilha = buscarTrilha(t);
                      return (
                        <span key={t}>
                          {trilha?.emoji} {trilha?.nome ?? t}
                        </span>
                      );
                    })}
                  </p>
                </article>
              )}

              <label className="destino-fora">
                <input
                  type="checkbox"
                  checked={r.fora}
                  onChange={(e) => mudar("fora", e.target.checked)}
                />
                <span>
                  <Globe2 size={17} /> Quero trabalhar fora do Brasil
                  <small>O inglês e o LinkedIn entram cedo na receita, não no fim.</small>
                </span>
              </label>

              <details className="destino-faculdade">
                <summary>
                  <GraduationCap size={17} /> E a faculdade? ADS, Engenharia, Ciência da Computação…
                </summary>
                <div className="faculdade-grade">
                  {GRADUACOES.map((g) => (
                    <div key={g.nome} className="faculdade-cartao">
                      <strong>{g.nome}</strong>
                      <small>{g.tipo}</small>
                      <p>{g.texto}</p>
                    </div>
                  ))}
                </div>
                <p className="faculdade-recomendacao">{RECOMENDACAO_FACULDADE}</p>
                <p className="faculdade-fora">
                  🌍 {FORA_DO_BRASIL.texto}{" "}
                  <a href={FORA_DO_BRASIL.link.url} target="_blank" rel="noreferrer">
                    {FORA_DO_BRASIL.link.rotulo} <ExternalLink size={12} />
                  </a>
                </p>
              </details>
            </div>
          )}

          {id === "medos" && (
            <div className="passo-medos">
              <fieldset className="medos-chips">
                <legend>O que te dá medo no futuro? (até {MAX_MEDOS}, se quiser)</legend>
                {MEDOS.map((m) => {
                  const marcado = r.medos.includes(m.id);
                  const cheio = !marcado && r.medos.length >= MAX_MEDOS;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      className={"medo-chip" + (marcado ? " marcado" : "")}
                      aria-pressed={marcado}
                      disabled={cheio}
                      onClick={() =>
                        mudar(
                          "medos",
                          marcado ? r.medos.filter((x) => x !== m.id) : [...r.medos, m.id],
                        )
                      }
                    >
                      {marcado && <Check size={14} />} {m.texto}
                    </button>
                  );
                })}
              </fieldset>

              <label className="medo-texto">
                <span>Ou escreva do seu jeito</span>
                <textarea
                  maxLength={500}
                  rows={3}
                  value={r.medo_texto}
                  onChange={(e) => mudar("medo_texto", e.target.value)}
                  placeholder="Pode desabafar. Ninguém além de você lê isso."
                />
                <small>
                  <Lock size={12} /> Só você vê. Os medos marcados entram, sem o seu nome, no “Você
                  não está sozinho” da comunidade.
                </small>
              </label>

              {r.medos.length > 0 && (
                <div className="medo-respostas">
                  {MEDOS.filter((m) => r.medos.includes(m.id)).map((m) => (
                    <article key={m.id} className="medo-resposta">
                      <strong>{m.texto}</strong>
                      <p>{m.resposta}</p>
                      {m.link && (
                        <a href={linkDoMedo(m.link.url)}>
                          {m.link.rotulo} <ArrowRight size={13} />
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {id === "tempo" && (
            <div className="passo-tempo">
              <fieldset className="passo-opcoes passo-opcoes--linha">
                <legend>Quanto tempo por dia, de verdade?</legend>
                {MINUTOS.map((m) => (
                  <Opcao
                    key={m.valor}
                    marcada={r.minutos_por_dia === m.valor}
                    onClick={() => mudar("minutos_por_dia", m.valor)}
                    titulo={m.nome}
                    texto={m.texto}
                    destaque={m.valor === 30}
                  />
                ))}
              </fieldset>

              <fieldset className="tempo-dias">
                <legend>Quantos dias por semana?</legend>
                <div className="tempo-dias-botoes">
                  {[3, 4, 5, 6, 7].map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={r.dias_por_semana === n ? "marcado" : undefined}
                      aria-pressed={r.dias_por_semana === n}
                      onClick={() => mudar("dias_por_semana", n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="passo-eco">
                  {r.dias_por_semana === 7
                    ? "Todo dia, sem folga. Se a vida apertar, tudo bem baixar depois."
                    : `${7 - r.dias_por_semana} ${7 - r.dias_por_semana === 1 ? "dia" : "dias"} de descanso por semana — o fermento não sente fome neles.`}{" "}
                  São <strong>{r.minutos_por_dia * r.dias_por_semana} min</strong> por semana.
                </p>
              </fieldset>
            </div>
          )}

          {id === "horario" && (
            <fieldset className="passo-opcoes">
              <legend>Qual horário costuma sobrar?</legend>
              {HORARIOS.map((h) => (
                <Opcao
                  key={h.id}
                  marcada={r.horario === h.id}
                  onClick={() => mudar("horario", h.id)}
                  emoji={h.emoji}
                  titulo={h.nome}
                />
              ))}
              <p className="passo-eco">
                Dica de padeiro: amarre o estudo em algo que você já faz todo dia — depois do café,
                antes do banho. Fica mais fácil do que lembrar.
              </p>
            </fieldset>
          )}

          {id === "prazo" && (
            <fieldset className="passo-opcoes passo-opcoes--linha">
              <legend>Por quanto tempo no forno?</legend>
              {SEMANAS.map((s) => (
                <Opcao
                  key={s.valor}
                  marcada={r.semanas === s.valor}
                  onClick={() => mudar("semanas", s.valor)}
                  titulo={s.nome}
                  texto={s.texto}
                  destaque={s.valor === 12}
                />
              ))}
              {plano && (
                <p className="passo-eco">
                  Retirada prevista em <strong>{dataBonita(retirada)}</strong>. Cabem{" "}
                  <strong>{plano.semanas.reduce((n, s) => n + s.aulas.length, 0)} aulas</strong> no
                  seu ritmo
                  {plano.depois.length > 0
                    ? ` — e ${plano.depois.length} ficam para a próxima encomenda. Sem pressa.`
                    : "."}
                </p>
              )}
            </fieldset>
          )}

          {id === "porque" && (
            <div className="passo-porque">
              <label>
                <span>Termine a frase: eu estou fazendo isso…</span>
                <input
                  type="text"
                  maxLength={160}
                  value={r.porque}
                  onChange={(e) => mudar("porque", e.target.value)}
                  placeholder="por quem ou pelo quê?"
                />
                <small>{160 - r.porque.length} letras. Só você vê.</small>
              </label>
              <div className="porque-sugestoes">
                {SUGESTOES_PORQUE.map((s) => (
                  <button key={s} type="button" onClick={() => mudar("porque", s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {id === "comanda" && plano && destino && (
            <Comanda r={r} plano={plano} retirada={retirada} />
          )}
        </div>

        {id === "comanda" ? (
          <div className="balcao-fechar">
            {conta.fase === "dentro" ? (
              <>
                {temNoForno && (
                  <p className="balcao-aviso">
                    Você já tem um bolo no forno. Levando este, o pote atual vai para o lixo e
                    começa um novo.
                  </p>
                )}
                <button
                  type="button"
                  className="botao encomenda-botao balcao-forno"
                  disabled={enviando}
                  onClick={() => void enviar()}
                >
                  🔥 {enviando ? "Acendendo o forno…" : "Levar ao forno"}
                </button>
                <small>
                  Você entrou como <strong>@{conta.conta.github}</strong>
                </small>
              </>
            ) : conta.fase === "indisponivel" ? (
              <p className="balcao-aviso">
                O login ainda não foi ligado neste site. Sua encomenda ficou guardada aqui e espera
                por você.
              </p>
            ) : (
              <>
                <BotaoEntrarGithub texto="Entrar com GitHub e levar ao forno" />
                <small>
                  <Lock size={12} /> Sem senha: o GitHub confirma que é você, e o seu pedido espera
                  aqui enquanto isso.
                </small>
              </>
            )}
            {erro && (
              <p className="encomenda-erro" role="alert">
                {erro}
              </p>
            )}
          </div>
        ) : null}

        <nav className="balcao-nav" aria-label="Passos da encomenda">
          {passo > 0 ? (
            <button type="button" className="balcao-voltar" onClick={() => ir(passo - 1)}>
              <ArrowLeft size={16} /> Voltar
            </button>
          ) : (
            <Link to="/" className="balcao-voltar">
              <ArrowLeft size={16} /> Cardápio
            </Link>
          )}
          <span className="balcao-contagem">
            {passo === 0 ? "" : `${passo} de ${PASSOS.length - 1}`}
          </span>
          {id !== "comanda" && (
            <button
              type="button"
              className="botao encomenda-botao"
              disabled={!podeSeguir}
              onClick={() => ir(passo + 1)}
            >
              {id === "balcao"
                ? "Começar o pedido"
                : id === "porque"
                  ? "Ver a comanda"
                  : "Continuar"}
              <ArrowRight size={16} />
            </button>
          )}
        </nav>
      </div>
    </main>
  );
}

/** A tigela lá em cima: cada passo feito é um ingrediente que caiu dentro. */
function Tigela({ passo }: { passo: number }) {
  const ingredientes = PASSOS.slice(1, -1);
  return (
    <div className="tigela" aria-label={`Passo ${Math.max(passo, 0)} de ${PASSOS.length - 1}`}>
      <ol className="tigela-ingredientes">
        {ingredientes.map((p, i) => {
          const dentro = passo > i + 1;
          const agora = passo === i + 1;
          return (
            <li
              key={p.id}
              className={dentro ? "dentro" : agora ? "agora" : undefined}
              title={p.nome}
            >
              <span aria-hidden="true">{p.ingrediente}</span>
              <small>{p.nome}</small>
            </li>
          );
        })}
      </ol>
      <div className="tigela-barra" aria-hidden="true">
        <span style={{ width: `${(Math.max(0, passo - 1) / ingredientes.length) * 100}%` }} />
      </div>
    </div>
  );
}

function Opcao({
  marcada,
  onClick,
  emoji,
  titulo,
  texto,
  destaque,
}: {
  marcada: boolean;
  onClick: () => void;
  emoji?: string;
  titulo: string;
  texto?: string;
  destaque?: boolean;
}) {
  return (
    <button
      type="button"
      className={"opcao" + (marcada ? " marcada" : "")}
      aria-pressed={marcada}
      onClick={onClick}
    >
      {emoji && (
        <span className="opcao-emoji" aria-hidden="true">
          {emoji}
        </span>
      )}
      <span className="opcao-texto">
        <strong>
          {titulo} {destaque && <em className="opcao-destaque">recomendado</em>}
        </strong>
        {texto && <small>{texto}</small>}
      </span>
      <span className="opcao-marca" aria-hidden="true">
        {marcada && <Check size={16} />}
      </span>
    </button>
  );
}

function Comanda({
  r,
  plano,
  retirada,
}: {
  r: Rascunho;
  plano: ReturnType<typeof montarPlano>;
  retirada: string;
}) {
  const destino = buscarDestino(r.destino);
  const partida = PARTIDAS.find((p) => p.id === r.partida);
  const horario = HORARIOS.find((h) => h.id === r.horario);
  const primeiras = plano.semanas.slice(0, 3);
  return (
    <div className="ticket">
      <div className="ticket-papel">
        <p className="ticket-titulo">
          COMANDA · {destino?.emoji} {destino?.nome}
        </p>
        <dl>
          <div>
            <dt>Partida</dt>
            <dd>
              {partida?.emoji} {partida?.nome}
            </dd>
          </div>
          <div>
            <dt>Ritmo</dt>
            <dd>
              {r.minutos_por_dia} min · {r.dias_por_semana}× por semana
            </dd>
          </div>
          <div>
            <dt>Horário</dt>
            <dd>
              {horario?.emoji} {horario?.nome}
            </dd>
          </div>
          <div>
            <dt>Forno</dt>
            <dd>
              {r.semanas} semanas · retirada em {dataBonita(retirada)}
            </dd>
          </div>
          {r.fora && (
            <div>
              <dt>Extra</dt>
              <dd>🌍 Inglês e vitrine cedo</dd>
            </div>
          )}
          {r.porque && (
            <div>
              <dt>Para</dt>
              <dd>“{r.porque}”</dd>
            </div>
          )}
        </dl>
        <p className="ticket-receita-titulo">A receita, começando:</p>
        <ol className="ticket-semanas">
          {primeiras.map((s) => (
            <li key={s.numero}>
              <strong>Semana {s.numero}</strong>
              <span>
                {s.aulas.length > 0
                  ? [...new Set(s.aulas.map((a) => `${a.emoji} ${a.trilhaNome}`))].join(" · ")
                  : "Prática"}
              </span>
            </li>
          ))}
          {plano.semanas.length > 3 && (
            <li className="ticket-mais">+ {plano.semanas.length - 3} semanas no forno</li>
          )}
        </ol>
        <p className="ticket-pote">
          🫙 Pote de <strong>{r.semanas * r.dias_por_semana} porções</strong>: uma por dia de
          estudo, até {r.minutos_por_dia} min.
        </p>
      </div>
      <p className="ticket-privacidade">
        <Lock size={12} /> Seu pote aparece no seu cantinho da comunidade (o destino e os dias de
        estudo), e quando virar bolo você ganha lugar na confeitaria do mural. Os medos que você
        escreveu e o seu porquê ficam só com você.
      </p>
    </div>
  );
}

/** Depois do forno: o pote nasce, e já tem aula para hoje. */
function NoForno({ r, plano }: { r: Rascunho; plano: ReturnType<typeof montarPlano> }) {
  const destino = buscarDestino(r.destino);
  const aula = proximaAula(plano, []);
  const [nivel, setNivel] = useState(0);
  useEffect(() => {
    const t = window.setTimeout(() => setNivel(0.04), 600);
    return () => window.clearTimeout(t);
  }, []);
  const estado: EstadoDoFermento = {
    nivel,
    capacidade: r.semanas * r.dias_por_semana,
    porcoes: 0,
    perdas: 0,
    hoje: 0,
    humor: "alimentando",
    sequencia: 0,
    diasAlimentados: 0,
    cheio: false,
  };
  return (
    <main className="balcao balcao--forno">
      <div className="balcao-luz" aria-hidden="true" />
      <div className="balcao-cartao balcao-cartao--forno">
        <div className="forno-pote">
          <span className="forno-vapor" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <PoteDeFermento estado={estado} tamanho="grande" />
        </div>
        <p className="kicker">🔥 NO FORNO</p>
        <h1>
          Sua encomenda de {destino?.emoji} {destino?.nome} está assando.
        </h1>
        <p>
          O pote nasceu. Agora ele precisa de você: {r.minutos_por_dia} minutos, {r.dias_por_semana}{" "}
          dias por semana. Comece hoje, nem que seja um pouquinho — é o primeiro dia que faz o
          fermento acordar.
        </p>
        <div className="forno-acoes">
          {aula && (
            <Link
              to="/$trilha/$aula"
              params={{ trilha: aula.trilha, aula: aula.slug }}
              className="botao encomenda-botao"
            >
              {aula.emoji} Primeira aula: {aula.titulo} <ArrowRight size={16} />
            </Link>
          )}
          <Link to="/" hash="minha-encomenda" className="balcao-voltar">
            Ver no meu cantinho
          </Link>
        </div>
      </div>
    </main>
  );
}
