import { Link } from "@tanstack/react-router";
import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Github,
  HeartHandshake,
  Lock,
  Pencil,
  Sparkles,
  UserPlus,
  Users,
  Vote,
} from "lucide-react";

import { CenaDoEstilo, ChatPreview, STYLES } from "@/components/style-picker";
import { ESTUDOS_URL, REPO_URL } from "@/config";
import type { AulaSugerida } from "@/lib/aulas-missoes";
import {
  MAX_MEDOS,
  MEDOS,
  cardTurbinado,
  dataCurta,
  diasNaComunidade,
  porcentagensDosMedos,
  quemPodeAjudar,
  temasDaGalera,
  textoDeTempo,
  turmaDo,
  type Carimbo,
  type FiltroTurma,
  type MedoId,
  type pulsoDa,
} from "@/lib/cantinho";
import { NOME_DO_ESTILO, TEMAS, type Estilo, type Member } from "@/lib/community";
import { useMedos } from "@/lib/medos";
import type { LINGUAGENS_MISSAO, Missao } from "@/lib/missoes";

// ---------- Pecinhas ----------

function iniciais(nome: string) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

/** Avatar com plano B: se a imagem não carregar, aparecem as iniciais. */
export function Avatar({ membro, tamanho }: { membro: Member; tamanho: number }) {
  const [falhou, setFalhou] = useState(false);
  return (
    <span className="ct-avatar" style={{ width: tamanho, height: tamanho }}>
      {falhou ? (
        <span className="ct-avatar-iniciais" aria-hidden="true">
          {iniciais(membro.nome)}
        </span>
      ) : (
        <img
          src={membro.avatar}
          alt=""
          width={tamanho}
          height={tamanho}
          loading="lazy"
          onError={() => setFalhou(true)}
        />
      )}
    </span>
  );
}

function Titulo({ kicker, titulo, texto }: { kicker: string; titulo: string; texto?: string }) {
  return (
    <header className="ct-titulo">
      <p className="ct-kicker">{kicker}</p>
      <h2>{titulo}</h2>
      {texto && <p className="ct-titulo-texto">{texto}</p>}
    </header>
  );
}

// ---------- O passaporte ----------

/** Linha "legível por máquina" do passaporte, só por diversão. */
function linhaDeMaquina(membro: Member, numero: number) {
  const usuario = membro.github.toUpperCase().replace(/-/g, "<");
  const nome = membro.nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]+/g, "<");
  const a = `P<UNI<${usuario}<<${nome}`.padEnd(44, "<").slice(0, 44);
  const b = `${String(numero).padStart(4, "0")}<${membro.entrouEm.replace(/-/g, "")}<CAFE<COMMIT`
    .padEnd(44, "<")
    .slice(0, 44);
  return [a, b];
}

export function Passaporte({
  membro,
  numero,
  total,
  dias,
}: {
  membro: Member;
  numero: number;
  total: number;
  dias: number;
}) {
  const [linha1, linha2] = linhaDeMaquina(membro, numero);
  return (
    <article className="ct-passaporte" aria-label={`Passaporte de ${membro.nome}`}>
      <div className="ct-passaporte-topo">
        <span>Unidunedev · Passaporte de dev</span>
        <span className="ct-passaporte-numero">nº {String(numero).padStart(3, "0")}</span>
      </div>
      <div className="ct-passaporte-corpo">
        <div className="ct-passaporte-foto">
          <Avatar membro={membro} tamanho={112} />
          {membro.estilo && (
            <span
              className={`ct-voto ct-voto--${membro.estilo}`}
              title={`Votou no estilo ${NOME_DO_ESTILO[membro.estilo]} para o projeto da galera`}
            >
              <small>votou em</small>
              <strong>{NOME_DO_ESTILO[membro.estilo]}</strong>
            </span>
          )}
        </div>
        <dl className="ct-passaporte-dados">
          <div className="ct-dado ct-dado--nome">
            <dt>Nome</dt>
            <dd>{membro.nome}</dd>
          </div>
          <div className="ct-dado">
            <dt>GitHub</dt>
            <dd>
              <a href={`https://github.com/${membro.github}`} target="_blank" rel="noreferrer">
                @{membro.github}
              </a>
            </dd>
          </div>
          <div className="ct-dado">
            <dt>Período</dt>
            <dd>{membro.periodo === "Já formado" ? "Formado(a)" : membro.periodo}</dd>
          </div>
          <div className="ct-dado">
            <dt>Na mesa desde</dt>
            <dd>
              {dataCurta(membro.entrouEm)}{" "}
              <small>· {dias === 0 ? "hoje" : textoDeTempo(dias).replace(" na mesa", "")}</small>
            </dd>
          </div>
          <div className="ct-dado ct-dado--largo">
            <dt>Áreas</dt>
            <dd className="ct-chips">
              {membro.areas.map((a) => (
                <span key={a}>{a}</span>
              ))}
            </dd>
          </div>
        </dl>
      </div>
      {membro.frase && <blockquote className="ct-passaporte-frase">“{membro.frase}”</blockquote>}
      <p className="ct-passaporte-mrz" aria-hidden="true">
        <span>{linha1}</span>
        <span>{linha2}</span>
      </p>
      <p className="sr-only">
        Pessoa número {numero} de {total} na comunidade.
      </p>
    </article>
  );
}

// ---------- Carimbos ----------

export function Carimbos({ carimbos }: { carimbos: Carimbo[] }) {
  const [aberto, setAberto] = useState<string>(carimbos.find((c) => !c.ganhou)?.id ?? "mesa");
  const atual = carimbos.find((c) => c.id === aberto);
  const ganhos = carimbos.filter((c) => c.ganhou).length;
  return (
    <section className="ct-carimbos" aria-labelledby="ct-carimbos-titulo">
      <div className="ct-carimbos-cabeca">
        <p className="ct-kicker" id="ct-carimbos-titulo">
          Carimbos do passaporte
        </p>
        <span className="ct-carimbos-conta">
          {ganhos} de {carimbos.length}
        </span>
      </div>
      <ul className="ct-carimbos-grade">
        {carimbos.map((c, i) => (
          <li key={c.id}>
            <button
              type="button"
              className={`ct-carimbo ct-carimbo--${i % 4} ${c.ganhou ? "" : "ct-carimbo--falta"} ${aberto === c.id ? "ct-carimbo--aberto" : ""}`}
              onClick={() => setAberto(c.id)}
              aria-pressed={aberto === c.id}
              aria-label={`${c.nome}${c.ganhou ? "" : " (ainda não)"}`}
            >
              <span className="ct-carimbo-icone" aria-hidden="true">
                {c.ganhou ? c.icone : <Lock size={15} />}
              </span>
              <span className="ct-carimbo-nome">{c.nome}</span>
            </button>
          </li>
        ))}
      </ul>
      {atual && (
        <p className="ct-carimbo-legenda" aria-live="polite">
          <strong>
            {atual.icone} {atual.nome}:
          </strong>{" "}
          {atual.ganhou ? atual.conquista : `Ainda não. ${atual.comoConseguir}`}
        </p>
      )}
    </section>
  );
}

// ---------- O próximo passo ----------

type Linguagem = (typeof LINGUAGENS_MISSAO)[number];

export function ProximoPasso({
  missao,
  linguagem,
  aulas,
}: {
  missao: Missao | undefined;
  linguagem: Linguagem | undefined;
  aulas: AulaSugerida[];
}) {
  const etapas = [
    { nome: "Entrar no mural", feita: true },
    { nome: "Primeira missão", feita: false, atual: true },
    { nome: "Projeto da galera", feita: false },
  ];
  return (
    <section className="ct-bilhete" aria-labelledby="ct-proximo-titulo">
      <div className="ct-bilhete-principal">
        <p className="ct-kicker">Seu próximo passo</p>
        {missao ? (
          <div className="ct-bilhete-missao">
            <img src={`/missoes/capas/thumbs/${missao.id}.webp`} alt="" width={96} height={96} />
            <div>
              <h2 id="ct-proximo-titulo">{missao.titulo}</h2>
              <p>{missao.chamada}</p>
              <p className="ct-bilhete-meta">
                <span>{missao.nivel}</span>
                {linguagem && <span>{linguagem.nome}</span>}
              </p>
            </div>
          </div>
        ) : (
          <>
            <h2 id="ct-proximo-titulo">Escolher a sua primeira missão</h2>
            <p className="ct-bilhete-texto">
              Histórias pequenas (um gatinho, uma cafeteria, uma nave...). Você escolhe uma e a
              linguagem, e constrói no seu ritmo.
            </p>
          </>
        )}
        <div className="ct-acoes">
          {missao ? (
            <>
              <Link to="/missoes/$slug" params={{ slug: missao.id }} className="entrada-botao">
                Continuar a missão <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link
                to="/missoes"
                search={{ etapa: "historias" }}
                className="entrada-botao entrada-botao--leve"
              >
                Trocar de missão
              </Link>
            </>
          ) : (
            <Link to="/missoes" search={{ etapa: "historias" }} className="entrada-botao">
              <Sparkles size={15} aria-hidden="true" /> Ver as missões
            </Link>
          )}
        </div>
        {missao && aulas.length > 0 && (
          <details className="ct-bilhete-aulas">
            <summary>
              <BookOpen size={14} aria-hidden="true" /> {aulas.length} aulas do Café para esta
              missão
            </summary>
            <ul>
              {aulas.map((aula) => (
                <li key={aula.url}>
                  <a href={aula.url} target="_blank" rel="noreferrer">
                    {aula.titulo} <small>para: {aula.conceito}</small>
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
      <div className="ct-bilhete-canhoto" aria-label="Sua jornada">
        <p className="ct-kicker">Sua jornada</p>
        <ol>
          {etapas.map((e, i) => (
            <li
              key={e.nome}
              className={e.feita ? "ct-etapa--feita" : e.atual ? "ct-etapa--atual" : ""}
            >
              <span aria-hidden="true">{e.feita ? <Check size={13} /> : i + 1}</span>
              {e.nome}
            </li>
          ))}
        </ol>
        <a className="ct-bilhete-cafe" href={ESTUDOS_URL} target="_blank" rel="noreferrer">
          ☕ Abrir o Café de Estudos <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

// ---------- Você não está sozinho ----------

export function NaoEstaSozinho({ onRespondeu }: { onRespondeu: () => void }) {
  const { resumo, estado, meus, responder } = useMedos();
  const [escolha, setEscolha] = useState<MedoId[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [refazendo, setRefazendo] = useState(false);

  function alternar(id: MedoId) {
    setEscolha((atual) =>
      atual.includes(id)
        ? atual.filter((x) => x !== id)
        : atual.length >= MAX_MEDOS
          ? atual
          : [...atual, id],
    );
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (escolha.length === 0) return;
    setEnviando(true);
    const resultado = await responder(escolha, !refazendo);
    setEnviando(false);
    setAviso(
      resultado === "contado" || refazendo
        ? ""
        : "A contagem da galera não respondeu agora. As respostas aparecem só para você por enquanto.",
    );
    setRefazendo(false);
    onRespondeu();
  }

  const mostrarPergunta = !meus || refazendo;
  const lista = resumo ? porcentagensDosMedos(resumo) : null;

  return (
    <section className="ct-sozinho" aria-labelledby="ct-sozinho-titulo">
      <div className="ct-sozinho-intro">
        <p className="ct-kicker">Você não está sozinho(a)</p>
        <h2 id="ct-sozinho-titulo">O que te dá medo no futuro da tecnologia?</h2>
        <p>
          Escolha até {MAX_MEDOS}. É <strong>anônimo</strong>: a gente não guarda quem respondeu, só
          a contagem. Depois, veja quanta gente sente o mesmo que você.
        </p>
      </div>

      {mostrarPergunta ? (
        <form className="ct-sozinho-form" onSubmit={enviar}>
          <fieldset>
            <legend className="sr-only">Seus medos (até {MAX_MEDOS})</legend>
            <div className="ct-medos">
              {MEDOS.map((medo) => {
                const marcado = escolha.includes(medo.id);
                const cheio = !marcado && escolha.length >= MAX_MEDOS;
                return (
                  <label
                    key={medo.id}
                    className={`ct-medo ${marcado ? "ct-medo--marcado" : ""} ${cheio ? "ct-medo--cheio" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={marcado}
                      disabled={cheio}
                      onChange={() => alternar(medo.id)}
                    />
                    {medo.texto}
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="ct-acoes">
            <button
              type="submit"
              className="entrada-botao"
              disabled={escolha.length === 0 || enviando}
            >
              {enviando
                ? "Contando..."
                : refazendo
                  ? "Atualizar as minhas respostas"
                  : "Contar, sem me identificar"}
            </button>
            <span className="ct-sozinho-conta">
              {escolha.length}/{MAX_MEDOS}
            </span>
          </div>
        </form>
      ) : (
        <div className="ct-sozinho-resultado">
          {estado === "pronto" && lista && resumo && resumo.total > 0 ? (
            <>
              <p className="ct-sozinho-total">
                <strong>{resumo.total}</strong>{" "}
                {resumo.total === 1 ? "pessoa respondeu" : "pessoas responderam"} até agora:
              </p>
              <ul className="ct-barras">
                {lista.map((m) => (
                  <li key={m.id} className={meus?.includes(m.id) ? "ct-barra--minha" : ""}>
                    <span className="ct-barra-rotulo">
                      {m.texto}
                      {meus?.includes(m.id) && <em> você também</em>}
                    </span>
                    <span className="ct-barra-trilho">
                      <span style={{ width: `${Math.max(m.porcentagem, 2)}%` }} />
                    </span>
                    <span className="ct-barra-numero">{m.porcentagem}%</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="ct-sozinho-total">
              {estado === "carregando"
                ? "Buscando a contagem da galera..."
                : "A contagem da galera aparece aqui assim que estiver ligada."}
            </p>
          )}
          {aviso && <p className="ct-aviso">{aviso}</p>}

          <h3 className="ct-sozinho-subtitulo">Para os seus medos</h3>
          <ul className="ct-respostas">
            {MEDOS.filter((m) => meus?.includes(m.id)).map((m) => (
              <li key={m.id}>
                <strong>{m.texto}</strong>
                <p>{m.resposta}</p>
                {m.link &&
                  (m.link.url.startsWith("/") ? (
                    <a href={m.link.url}>
                      {m.link.rotulo} <ArrowRight size={13} aria-hidden="true" />
                    </a>
                  ) : (
                    <a href={m.link.url} target="_blank" rel="noreferrer">
                      {m.link.rotulo} <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  ))}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="entrada-link"
            onClick={() => {
              setEscolha(meus ?? []);
              setRefazendo(true);
            }}
          >
            Mudar o que eu sinto
          </button>
        </div>
      )}
    </section>
  );
}

// ---------- A sua turma ----------

const FILTROS: { id: FiltroTurma; rotulo: (m: Member) => string; vazio: string }[] = [
  {
    id: "area",
    rotulo: () => "Mesma área",
    vazio: "Ainda ninguém nas suas áreas. Que tal chamar alguém da sua sala?",
  },
  {
    id: "periodo",
    rotulo: (m) =>
      m.periodo === "Prefiro não informar" ? "Mesmo período" : `${m.periodo} período`,
    vazio: "Ninguém do seu período por aqui ainda.",
  },
  {
    id: "chegaram",
    rotulo: () => "Chegou agora",
    vazio: "Ninguém chegou nas últimas duas semanas. A próxima pessoa vai adorar o seu oi.",
  },
];

export function Turma({ membro, membros }: { membro: Member; membros: Member[] }) {
  const [filtro, setFiltro] = useState<FiltroTurma>("area");
  const pessoas = useMemo(() => turmaDo(membro, membros, filtro), [membro, membros, filtro]);
  const visiveis = pessoas.slice(0, 8);
  const atual = FILTROS.find((f) => f.id === filtro)!;

  return (
    <section className="ct-secao" aria-labelledby="ct-turma-titulo">
      <div className="ct-secao-cabeca">
        <Titulo
          kicker="A sua turma"
          titulo="Gente como você"
          texto="Siga no GitHub, dê uma estrela num repositório, mande um oi. Conexão começa pequena."
        />
        <div className="ct-abas" role="tablist" aria-label="Filtrar a turma">
          {FILTROS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filtro === f.id}
              className={filtro === f.id ? "ct-aba ct-aba--ativa" : "ct-aba"}
              onClick={() => setFiltro(f.id)}
            >
              {f.rotulo(membro)}
            </button>
          ))}
        </div>
      </div>
      <h2 className="sr-only" id="ct-turma-titulo">
        A sua turma
      </h2>
      {visiveis.length > 0 ? (
        <ul className="ct-turma" role="tabpanel">
          {visiveis.map((m, i) => {
            const emComum = m.areas.filter(
              (a) => membro.areas.includes(a) && a !== "Ainda não sei",
            );
            return (
              <li
                key={m.github}
                className="ct-polaroid"
                style={{ "--giro": `${(i % 3) - 1}deg` } as CSSProperties}
              >
                <Avatar membro={m} tamanho={64} />
                <strong>{m.nome}</strong>
                <span className="ct-polaroid-user">@{m.github}</span>
                <span className="ct-polaroid-info">
                  {filtro === "area" && emComum.length > 0
                    ? emComum.join(" · ")
                    : filtro === "chegaram"
                      ? textoDeTempo(diasNaComunidade(m.entrouEm))
                      : m.areas.slice(0, 2).join(" · ")}
                </span>
                <a
                  className="ct-polaroid-acao"
                  href={`https://github.com/${m.github}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {filtro === "chegaram" ? (
                    <>
                      <UserPlus size={13} aria-hidden="true" /> Dar boas-vindas
                    </>
                  ) : (
                    <>
                      <Github size={13} aria-hidden="true" /> Seguir
                    </>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="ct-vazio">{atual.vazio}</p>
      )}
      {pessoas.length > visiveis.length && (
        <p className="ct-mais">
          <Link to="/mural">
            <Users size={14} aria-hidden="true" /> Ver todas as {pessoas.length} pessoas no mural
          </Link>
        </p>
      )}
    </section>
  );
}

// ---------- Ajuda mútua ----------

export function AjudaMutua({ membro, membros }: { membro: Member; membros: Member[] }) {
  const combinacoes = useMemo(() => quemPodeAjudar(membro, membros), [membro, membros]);
  const galera = useMemo(() => temasDaGalera(membros), [membros]);
  const [copiado, setCopiado] = useState(false);
  const temCampos = Boolean(membro.ajudo?.length || membro.aprendendo?.length);
  const json = cardTurbinado(membro);
  const editar = `${REPO_URL}/edit/main/membros/${membro.github}.json`;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(json);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <section className="ct-secao ct-ajuda" aria-labelledby="ct-ajuda-titulo">
      <div className="ct-ajuda-lado">
        <Titulo
          kicker="Ajuda mútua"
          titulo="Quem ensina, aprende duas vezes"
          texto="Conte no seu card no que você pode dar uma mão e o que quer aprender. A gente junta quem quer aprender com quem pode ajudar."
        />
        {membro.aprendendo?.length ? (
          combinacoes.length > 0 ? (
            <ul className="ct-combinacoes">
              {combinacoes.map(({ tema, pessoas }) => (
                <li key={tema}>
                  <span className="ct-tema">{tema}</span>
                  <span className="ct-combinacao-pessoas">
                    {pessoas.slice(0, 4).map((p) => (
                      <a
                        key={p.github}
                        href={`https://github.com/${p.github}`}
                        target="_blank"
                        rel="noreferrer"
                        title={`${p.nome} pode ajudar com ${tema}`}
                      >
                        <Avatar membro={p} tamanho={30} /> {p.nome.split(" ")[0]}
                      </a>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ct-vazio">
              Ninguém marcou ainda que ajuda com {membro.aprendendo.join(", ")}. Assim que alguém
              marcar, aparece aqui.
            </p>
          )
        ) : null}

        <h3 className="ct-subtitulo">
          <HeartHandshake size={16} aria-hidden="true" /> A galera ajuda com
        </h3>
        {galera.length > 0 ? (
          <ul className="ct-nuvem">
            {galera.map(({ tema, pessoas }) => (
              <li key={tema}>
                {tema} <small>{pessoas}</small>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ct-vazio">
            Ninguém turbinou o card ainda. Você pode ser a primeira pessoa e ganhar o carimbo{" "}
            <strong>🤝 Mão estendida</strong>.
          </p>
        )}
      </div>

      <div className="ct-turbinar">
        <p className="ct-kicker">{temCampos ? "Atualize o seu card" : "Turbine o seu card"}</p>
        <h3>Um PR pequeno, um card mais completo</h3>
        <p>
          Edite o seu arquivo no GitHub e acrescente <code>"ajudo"</code> e{" "}
          <code>"aprendendo"</code>, com até 5 temas cada:
        </p>
        <pre className="ct-json">
          <code>{json}</code>
        </pre>
        <details className="ct-temas">
          <summary>Temas que valem</summary>
          <p>{TEMAS.join(" · ")}</p>
        </details>
        <div className="ct-acoes">
          <a className="entrada-botao" href={editar} target="_blank" rel="noreferrer">
            <Pencil size={14} aria-hidden="true" /> Editar meu card no GitHub
          </a>
          <button type="button" className="entrada-botao entrada-botao--leve" onClick={copiar}>
            {copiado ? (
              <>
                <Check size={14} aria-hidden="true" /> Copiado
              </>
            ) : (
              <>
                <Copy size={14} aria-hidden="true" /> Copiar o JSON
              </>
            )}
          </button>
        </div>
        <p className="ct-dica">
          O GitHub cria um fork e abre o Pull Request para você. Troque os temas de exemplo pelos
          seus e mantenha o resto igual.
        </p>
      </div>
    </section>
  );
}

// ---------- A mesa agora ----------

const COR_DO_ESTILO: Record<Estilo, string> = {
  gamificado: "oklch(0.45 0.16 290)",
  floresta: "oklch(0.47 0.09 147)",
  clean: "oklch(0.75 0.02 250)",
  lofi: "oklch(0.55 0.07 20)",
  terminal: "oklch(0.3 0.03 160)",
  brutalismo: "oklch(0.85 0.16 95)",
};

export function MesaAgora({
  pulso,
  membro,
}: {
  pulso: ReturnType<typeof pulsoDa>;
  membro: Member;
}) {
  const maiorArea = pulso.areas[0]?.pessoas ?? 1;
  const maiorVoto = pulso.votos[0]?.votos ?? 1;
  const estilo = membro.estilo ? STYLES.find((s) => s.id === membro.estilo) : undefined;

  return (
    <section className="ct-secao ct-mesa" aria-labelledby="ct-mesa-titulo">
      <Titulo kicker="A mesa agora" titulo="Uma comunidade, muitos primeiros commits" />
      <h2 className="sr-only" id="ct-mesa-titulo">
        A mesa agora
      </h2>
      <div className="ct-numeros">
        <div>
          <strong>{pulso.total}</strong>
          <span>pessoas na mesa</span>
        </div>
        <div>
          <strong>{pulso.chegaramNoMes}</strong>
          <span>chegaram nos últimos 30 dias</span>
        </div>
        <div>
          <strong>{pulso.totalVotos}</strong>
          <span>votos no projeto da galera</span>
        </div>
      </div>

      <div className="ct-mesa-grade">
        <div className="ct-mesa-bloco">
          <h3>Onde a galera quer chegar</h3>
          <ul className="ct-barras ct-barras--compacta">
            {pulso.areas.slice(0, 7).map((a) => (
              <li
                key={a.area}
                className={membro.areas.includes(a.area as never) ? "ct-barra--minha" : ""}
              >
                <span className="ct-barra-rotulo">{a.area}</span>
                <span className="ct-barra-trilho">
                  <span style={{ width: `${(a.pessoas / maiorArea) * 100}%` }} />
                </span>
                <span className="ct-barra-numero">{a.pessoas}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ct-mesa-bloco">
          <h3>
            <Vote size={16} aria-hidden="true" /> O projeto até agora
          </h3>
          <ul className="ct-barras ct-barras--compacta">
            {pulso.votos.map((v) => (
              <li key={v.estilo} className={membro.estilo === v.estilo ? "ct-barra--minha" : ""}>
                <span className="ct-barra-rotulo">
                  {NOME_DO_ESTILO[v.estilo]}
                  {membro.estilo === v.estilo && <em> seu voto</em>}
                </span>
                <span className="ct-barra-trilho">
                  <span
                    style={{
                      width: `${maiorVoto ? (v.votos / maiorVoto) * 100 : 0}%`,
                      background: COR_DO_ESTILO[v.estilo],
                    }}
                  />
                </span>
                <span className="ct-barra-numero">{v.votos}</span>
              </li>
            ))}
          </ul>
          <p className="ct-dica">
            Conta os votos que já estão nos cards do mural. O estilo final sai da soma de todos.
          </p>
        </div>
      </div>

      {estilo && (
        <details className="ct-vitrine">
          <summary>Ver o chat do jeitinho que você votou ({NOME_DO_ESTILO[estilo.id]})</summary>
          <div className={`voto-vitrine ${estilo.className}`}>
            <CenaDoEstilo id={estilo.id} />
            <span className="voto-selo">
              <Vote size={14} aria-hidden="true" /> Seu voto
            </span>
            <div className="voto-chat">
              <ChatPreview style={estilo.id} projectName="" />
            </div>
          </div>
        </details>
      )}
    </section>
  );
}
