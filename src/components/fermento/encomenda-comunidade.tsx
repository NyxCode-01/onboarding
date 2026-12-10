import { ArrowRight, Github, Sparkles } from "lucide-react";

import { ESTUDOS_URL } from "@/config";
import { NOMES_DOS_DESTINOS } from "@/lib/destinos-nomes";
import { estadoDoFermento, falaDoPote, semanaAtual, type EstadoDoFermento } from "@/lib/fermento";
import { useFermentoPublico, type FermentoPublico } from "@/lib/fermento-publico";

import { Bolo, PoteDeFermento, Vitrine } from "./pote";

/**
 * A encomenda no Meu cantinho da comunidade.
 *
 * Sem encomenda, é um chamado: um trabalho esperando pela pessoa, com o pote
 * vazio respirando. Com encomenda, é o mesmo pote do Café enchendo — aqui só
 * para ver; quem alimenta é o estudo de lá.
 */
export function EncomendaNaComunidade({
  github,
  estilo,
}: {
  github: string;
  /** O estilo do card no mural: o bolo sai com a cara dele. */
  estilo?: string | undefined;
}) {
  const estado = useFermentoPublico(github);
  if (estado.fase === "carregando") {
    return <section className="ct-encomenda ct-encomenda--carregando" aria-busy="true" />;
  }
  const pote = estado.fase === "pronto" ? estado.pote : null;
  if (!pote) return <Chamado />;
  if (pote.estado === "pronta") return <Pronta pote={pote} estilo={estilo} />;
  return <Assando pote={pote} estilo={estilo} />;
}

const VAZIO: EstadoDoFermento = {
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

function Chamado() {
  return (
    <section className="ct-encomenda ct-encomenda--chamado" aria-labelledby="ct-encomenda-titulo">
      <span className="ct-encomenda-alfinete" aria-hidden="true" />
      <div className="ct-encomenda-pote" aria-hidden="true">
        <PoteDeFermento estado={VAZIO} tamanho="medio" />
      </div>
      <div className="ct-encomenda-texto">
        <p className="ct-kicker">
          <Sparkles size={13} aria-hidden="true" /> Um trabalho para você
        </p>
        <h2 id="ct-encomenda-titulo">Tem uma encomenda esperando por você.</h2>
        <p>
          Escolha aonde quer chegar — back-end, mobile, IA, engenharia — e quanto tempo cabe no seu
          dia de verdade. O Café monta a receita semana por semana, e um pote de fermento cresce a
          cada dia de estudo. Pote cheio vira bolo.
        </p>
        <div className="ct-acoes">
          <a href={`${ESTUDOS_URL}/encomenda`} className="entrada-botao">
            Fazer minha encomenda <ArrowRight size={15} aria-hidden="true" />
          </a>
          <span className="ct-encomenda-nota">
            <Github size={13} aria-hidden="true" /> Entra com o GitHub, sem senha.
          </span>
        </div>
      </div>
    </section>
  );
}

function Assando({ pote, estilo }: { pote: FermentoPublico; estilo?: string | undefined }) {
  const estado = estadoDoFermento(pote, pote.dias);
  const destino = NOMES_DOS_DESTINOS[pote.destino];
  const bolinhas = semanaAtual(pote, pote.dias);
  const hojeMin = Math.round(estado.hoje * pote.minutos_por_dia);

  return (
    <section className="ct-encomenda ct-encomenda--assando" aria-labelledby="ct-encomenda-titulo">
      <div className="ct-encomenda-pote">
        <PoteDeFermento estado={estado} tamanho="grande" />
      </div>
      <div className="ct-encomenda-texto">
        <p className="ct-kicker">Sua encomenda no forno</p>
        <h2 id="ct-encomenda-titulo">
          {destino?.emoji} {destino?.nome ?? pote.destino}
        </h2>
        <p className="ct-encomenda-fala">{falaDoPote(estado)}</p>
        <p className="ct-encomenda-numeros">
          <span>
            <strong>{Math.round(estado.nivel * 100)}%</strong> do pote
          </span>
          <span>
            <strong>{hojeMin}</strong>/{pote.minutos_por_dia} min hoje
          </span>
          <span>
            <strong>{estado.sequencia}</strong>{" "}
            {estado.sequencia === 1 ? "dia seguido" : "dias seguidos"}
          </span>
        </p>
        <ol className="ct-encomenda-semana" aria-label="Esta semana">
          {bolinhas.map((b) => (
            <li key={b.dia} className={`ct-encomenda-dia ct-encomenda-dia--${b.estado}`}>
              <span style={{ "--porcao": b.porcao } as React.CSSProperties} />
              <small>{b.rotulo}</small>
            </li>
          ))}
        </ol>
        <div className="ct-acoes">
          <a href={`${ESTUDOS_URL}/#minha-encomenda`} className="entrada-botao">
            {estado.hoje >= 1 ? "Ver no Café" : "Estudar agora"}{" "}
            <ArrowRight size={15} aria-hidden="true" />
          </a>
          {pote.bolos > 0 && <Vitrine bolos={pote.bolos} estilo={estilo} />}
        </div>
      </div>
    </section>
  );
}

function Pronta({ pote, estilo }: { pote: FermentoPublico; estilo?: string | undefined }) {
  const destino = NOMES_DOS_DESTINOS[pote.destino];
  return (
    <section className="ct-encomenda ct-encomenda--pronta" aria-labelledby="ct-encomenda-titulo">
      <div className="ct-encomenda-pote">
        <Bolo tamanho="grande" estilo={estilo} />
      </div>
      <div className="ct-encomenda-texto">
        <p className="ct-kicker">
          <Sparkles size={13} aria-hidden="true" /> Encomenda pronta
        </p>
        <h2 id="ct-encomenda-titulo">
          Saiu do forno: {destino?.emoji} {destino?.nome ?? pote.destino}
        </h2>
        <p>
          {pote.semanas} semanas de fermento alimentado. Constância é a coisa mais difícil de
          aprender, e você aprendeu.
        </p>
        <div className="ct-acoes">
          <a href={`${ESTUDOS_URL}/encomenda`} className="entrada-botao">
            Fazer a próxima encomenda <ArrowRight size={15} aria-hidden="true" />
          </a>
          <Vitrine bolos={pote.bolos} estilo={estilo} />
        </div>
      </div>
    </section>
  );
}
