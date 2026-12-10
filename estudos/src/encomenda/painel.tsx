import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Flame, Github, Sparkles } from "lucide-react";

import { Bolo, PoteDeFermento, Vitrine } from "@/components/fermento/pote";
import {
  estadoDoFermento,
  falaDoPote,
  retiradaPrevista,
  semanaAtual,
  type EstadoDoFermento,
} from "@/lib/fermento";

import { buscarTrilha } from "../catalogo";
import { entrarComGithub, useConta } from "../conta/conta";
import { estiloDoGithub } from "../cantinho/perfil";
import { idDaAula, useConcluidas } from "../progresso";
import { dataBonita } from "./datas";
import { BotaoCompartilhar } from "./compartilhar";
import { cancelarEncomenda, retirarBolo, useForno, type Encomenda } from "./dados";
import { buscarDestino, HORARIOS } from "./destinos";
import { montarPlano, proximaAula, semanaDoCalendario } from "./plano";

/**
 * A encomenda no cantinho do Café: o pote grande, o que estudar hoje e a
 * semana em bolinhas. Sem encomenda, é o convite — um trabalho esperando.
 */

export function PainelDaEncomenda() {
  const conta = useConta();
  const forno = useForno();

  if (conta.fase === "indisponivel") return null;

  if (conta.fase === "fora" || forno.fase === "sem-conta") {
    return <Convite logado={false} />;
  }
  if (forno.fase === "carregando" || conta.fase === "carregando") {
    return (
      <section className="encomenda-painel encomenda-painel--carregando" id="minha-encomenda">
        <div className="encomenda-esqueleto" aria-label="Buscando a sua encomenda" />
      </section>
    );
  }
  if (forno.fase === "erro") {
    return (
      <section className="encomenda-painel" id="minha-encomenda">
        <p className="encomenda-aviso" role="alert">
          Não deu para buscar a sua encomenda agora. Recarregue a página daqui a pouco.
        </p>
      </section>
    );
  }
  if (!forno.encomenda)
    return (
      <Convite
        logado
        bolos={forno.bolos}
        estilo={conta.fase === "dentro" ? estiloDoGithub(conta.conta.github) : undefined}
      />
    );
  if (forno.encomenda.estado === "pronta") {
    return (
      <EncomendaPronta
        encomenda={forno.encomenda}
        bolos={forno.bolos}
        dias={estadoDoFermento(forno.encomenda, forno.dias).diasAlimentados}
      />
    );
  }
  return (
    <NoForno
      encomenda={forno.encomenda}
      estado={estadoDoFermento(forno.encomenda, forno.dias)}
      dias={forno.dias}
      bolos={forno.bolos}
    />
  );
}

function Convite({
  logado,
  bolos = 0,
  estilo,
}: {
  logado: boolean;
  bolos?: number;
  estilo?: string | undefined;
}) {
  const vazio: EstadoDoFermento = {
    nivel: 0,
    capacidade: 1,
    porcoes: 0,
    perdas: 0,
    hoje: 0,
    humor: "esperando",
    sequencia: 0,
    diasAlimentados: 0,
    cheio: false,
  };
  return (
    <section className="encomenda-painel encomenda-convite" id="minha-encomenda">
      <div className="encomenda-convite-pote" aria-hidden="true">
        <PoteDeFermento estado={vazio} tamanho="medio" />
      </div>
      <div className="encomenda-convite-texto">
        <span className="encomenda-selo">
          <Sparkles size={14} /> {bolos > 0 ? "A PRÓXIMA ENCOMENDA" : "UM TRABALHO PARA VOCÊ"}
        </span>
        <h2>
          {bolos > 0
            ? "O forno está livre. Qual é o próximo bolo?"
            : "Tem uma encomenda esperando por você."}
        </h2>
        <p>
          Você escolhe aonde quer chegar e quanto tempo cabe no seu dia — de verdade, sem heroísmo.
          A gente monta a receita, semana por semana, e o seu pote de fermento cresce a cada dia de
          estudo. Pote cheio vira bolo.
        </p>
        <div className="encomenda-convite-acoes">
          <Link to="/encomenda" className="botao encomenda-botao">
            Fazer minha encomenda <ArrowRight size={16} />
          </Link>
          {!logado && (
            <span className="encomenda-sem-senha">
              <Github size={14} /> Entra com o GitHub no fim. Sem senha.
            </span>
          )}
        </div>
      </div>
      {bolos > 0 && (
        <div className="encomenda-convite-vitrine">
          <small>Sua vitrine</small>
          <Vitrine bolos={bolos} estilo={estilo} />
        </div>
      )}
    </section>
  );
}

function NoForno({
  encomenda,
  estado,
  dias,
  bolos,
}: {
  encomenda: Encomenda;
  estado: EstadoDoFermento;
  dias: Parameters<typeof semanaAtual>[1];
  bolos: number;
}) {
  const concluidas = useConcluidas();
  const destino = buscarDestino(encomenda.destino);
  const plano = useMemo(() => montarPlano(encomenda), [encomenda]);
  const aula = proximaAula(plano, concluidas);
  const semana = Math.min(encomenda.semanas, semanaDoCalendario(encomenda.criada_em));
  const metaDaSemana = plano.semanas[semana - 1]?.meta;
  const bolinhas = semanaAtual(encomenda, dias);
  const horario = HORARIOS.find((h) => h.id === encomenda.horario);
  const [retirando, setRetirando] = useState(false);
  const [virouBolo, setVirouBolo] = useState(false);
  const hojeMin = Math.round(estado.hoje * encomenda.minutos_por_dia);

  async function retirar() {
    setRetirando(true);
    setVirouBolo(true);
    try {
      // Deixa a animação do pote virando bolo acontecer antes de recarregar.
      await new Promise((r) => setTimeout(r, 1400));
      await retirarBolo();
    } finally {
      setRetirando(false);
    }
  }

  return (
    <section className="encomenda-painel encomenda-no-forno" id="minha-encomenda">
      <div className={"encomenda-pote" + (virouBolo ? " encomenda-pote--virando" : "")}>
        {virouBolo ? (
          <Bolo tamanho="grande" estilo={estiloDoGithub(encomenda.github)} />
        ) : (
          <PoteDeFermento estado={estado} tamanho="grande" />
        )}
        <p className="encomenda-fala">{falaDoPote(estado)}</p>
      </div>

      <div className="encomenda-detalhes">
        <span className="encomenda-selo">
          <Flame size={14} /> SUA ENCOMENDA · SEMANA {semana} DE {encomenda.semanas}
        </span>
        <h2>
          {destino?.emoji} {destino?.nome ?? encomenda.destino}
        </h2>
        {encomenda.porque && <p className="encomenda-porque">“{encomenda.porque}”</p>}

        <div className="encomenda-numeros">
          <span>
            <strong>{Math.round(estado.nivel * 100)}%</strong> do pote
          </span>
          <span>
            <strong>{hojeMin}</strong>/{encomenda.minutos_por_dia} min hoje
          </span>
          <span>
            <strong>{estado.sequencia}</strong>{" "}
            {estado.sequencia === 1 ? "dia seguido" : "dias seguidos"}
          </span>
        </div>

        <ol className="encomenda-semana" aria-label="Esta semana">
          {bolinhas.map((b) => (
            <li
              key={b.dia}
              className={`encomenda-dia encomenda-dia--${b.estado}`}
              title={dataBonita(b.dia)}
            >
              <span
                className="encomenda-dia-bolinha"
                style={{ "--porcao": b.porcao } as React.CSSProperties}
                aria-label={`${b.rotulo}: ${
                  b.estado === "alimentado"
                    ? "alimentado"
                    : b.estado === "parcial"
                      ? "um pouco"
                      : b.estado === "futuro" || b.estado === "antes"
                        ? "—"
                        : "sem estudo"
                }`}
              />
              <small>{b.rotulo}</small>
            </li>
          ))}
        </ol>

        {estado.cheio ? (
          <div className="encomenda-hoje encomenda-hoje--cheio">
            <p>O pote encheu! Hora de tirar o bolo do forno.</p>
            <button
              type="button"
              className="botao encomenda-botao"
              onClick={retirar}
              disabled={retirando}
            >
              🎂 {retirando ? "Desenformando…" : "Retirar o bolo"}
            </button>
          </div>
        ) : aula ? (
          <div className="encomenda-hoje">
            <small>
              Estudo de hoje{horario ? ` · ${horario.emoji} ${horario.nome.toLowerCase()}` : ""}
            </small>
            <Link
              to="/$trilha/$aula"
              params={{ trilha: aula.trilha, aula: aula.slug }}
              className="encomenda-aula"
              data-trilha={aula.trilha}
            >
              <span className="encomenda-aula-emoji" aria-hidden="true">
                {aula.emoji}
              </span>
              <span>
                <small>{aula.trilhaNome}</small>
                <strong>{aula.titulo}</strong>
              </span>
              <span className="encomenda-aula-ir">
                Estudar agora <ArrowRight size={15} />
              </span>
            </Link>
            {metaDaSemana && <p className="encomenda-meta">Meta da semana: {metaDaSemana}</p>}
          </div>
        ) : (
          <div className="encomenda-hoje">
            <p>
              Você passou por todas as aulas do plano. Agora é prática: revise e faça os desafios.
            </p>
          </div>
        )}

        <footer className="encomenda-rodape">
          <span>
            <CalendarDays size={14} /> Retirada prevista: {dataBonita(retiradaPrevista(encomenda))}
          </span>
          {bolos > 0 && (
            <span>
              🎂 {bolos} {bolos === 1 ? "bolo" : "bolos"} na vitrine
            </span>
          )}
          <BotaoCompartilhar
            discreto
            texto="Compartilhar meu pote"
            dados={{
              tipo: "pote",
              destino: `${destino?.emoji ?? ""} ${destino?.nome ?? encomenda.destino}`.trim(),
              github: encomenda.github,
              semana,
              semanas: encomenda.semanas,
              estado,
            }}
          />
          <ProximasAulas plano={plano} concluidas={concluidas} />
          <Cancelar />
        </footer>
      </div>
    </section>
  );
}

function ProximasAulas({
  plano,
  concluidas,
}: {
  plano: ReturnType<typeof montarPlano>;
  concluidas: string[];
}) {
  return (
    <details className="encomenda-receita">
      <summary>Ver a receita inteira</summary>
      <ol>
        {plano.semanas.map((s) => (
          <li key={s.numero}>
            <strong>Semana {s.numero}</strong> <span>{s.meta}</span>
            {s.aulas.length > 0 && (
              <ul>
                {s.aulas.map((a) => {
                  const feita = concluidas.includes(idDaAula(a.trilha, a.slug));
                  return (
                    <li key={`${a.trilha}/${a.slug}`} className={feita ? "feita" : undefined}>
                      <Link to="/$trilha/$aula" params={{ trilha: a.trilha, aula: a.slug }}>
                        {a.emoji} {buscarTrilha(a.trilha)?.nome}: {a.titulo}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ol>
      {plano.depois.length > 0 && (
        <p className="encomenda-depois">
          Depois do bolo, ainda ficam {plano.depois.length} aulas desse caminho para a próxima
          encomenda.
        </p>
      )}
    </details>
  );
}

function Cancelar() {
  const [confirmando, setConfirmando] = useState(false);
  if (!confirmando) {
    return (
      <button type="button" className="encomenda-cancelar" onClick={() => setConfirmando(true)}>
        Trocar de encomenda
      </button>
    );
  }
  return (
    <span className="encomenda-cancelar-confirma">
      O pote atual vai para o lixo. Tem certeza?{" "}
      <button type="button" onClick={() => void cancelarEncomenda()}>
        Sim, recomeçar
      </button>{" "}
      <button type="button" onClick={() => setConfirmando(false)}>
        Não
      </button>
    </span>
  );
}

function EncomendaPronta({
  encomenda,
  bolos,
  dias,
}: {
  encomenda: Encomenda;
  bolos: number;
  dias: number;
}) {
  const estilo = estiloDoGithub(encomenda.github);
  const destino = buscarDestino(encomenda.destino);
  return (
    <section className="encomenda-painel encomenda-pronta" id="minha-encomenda">
      <div className="encomenda-pote">
        <Bolo tamanho="grande" estilo={estilo} />
      </div>
      <div className="encomenda-detalhes">
        <span className="encomenda-selo">
          <Sparkles size={14} /> ENCOMENDA PRONTA
        </span>
        <h2>
          Saiu do forno: {destino?.emoji} {destino?.nome ?? encomenda.destino}
        </h2>
        <p>
          {encomenda.semanas} semanas alimentando o fermento
          {encomenda.pronta_em ? `, pronto em ${dataBonita(encomenda.pronta_em.slice(0, 10))}` : ""}
          . Isso aqui é constância — a coisa mais difícil de aprender.
        </p>
        <div className="encomenda-convite-acoes">
          <BotaoCompartilhar
            texto="Mostrar no grupo"
            dados={{
              tipo: "bolo",
              estilo,
              destino: `${destino?.emoji ?? ""} ${destino?.nome ?? encomenda.destino}`.trim(),
              github: encomenda.github,
              semanas: encomenda.semanas,
              dias,
              // Esta encomenda já conta: no mínimo, é o primeiro bolo.
              bolos: Math.max(1, bolos),
            }}
          />
          <Link to="/encomenda" className="botao encomenda-botao">
            Fazer a próxima encomenda <ArrowRight size={16} />
          </Link>
        </div>
        <div className="encomenda-convite-vitrine">
          <small>Sua vitrine</small>
          <Vitrine bolos={bolos} estilo={estilo} />
        </div>
      </div>
    </section>
  );
}

export function BotaoEntrarGithub({ texto = "Entrar com GitHub" }: { texto?: string }) {
  const [indo, setIndo] = useState(false);
  const [erro, setErro] = useState("");
  return (
    <>
      <button
        type="button"
        className="botao encomenda-github"
        disabled={indo}
        onClick={() => {
          setIndo(true);
          setErro("");
          entrarComGithub().catch(() => {
            setIndo(false);
            setErro("Não deu para abrir o GitHub. Tente de novo.");
          });
        }}
      >
        <Github size={17} /> {indo ? "Abrindo o GitHub…" : texto}
      </button>
      {erro && (
        <small className="encomenda-erro" role="alert">
          {erro}
        </small>
      )}
    </>
  );
}
