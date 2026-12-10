import { ArrowRight } from "lucide-react";

import { ESTUDOS_URL } from "@/config";
import type { Member } from "@/lib/community";
import type { Confeitaria } from "@/lib/confeitaria";
import { NOMES_DOS_DESTINOS } from "@/lib/destinos-nomes";
import type { EstadoDoFermento } from "@/lib/fermento";

import { Bolo, PoteDeFermento } from "./pote";

/**
 * A confeitaria no topo do mural: quem completou uma encomenda no Café de
 * Estudos ganha lugar na prateleira, com o bolo e o destino.
 * Antes do primeiro bolo, vira um convite com o pote vazio.
 */

const POTE_VAZIO: EstadoDoFermento = {
  nivel: 0.12,
  capacidade: 1,
  porcoes: 0,
  perdas: 0,
  hoje: 0,
  humor: "alimentando",
  sequencia: 0,
  diasAlimentados: 0,
  cheio: false,
};

function noForno(n: number): string {
  if (n <= 0) return "";
  return n === 1 ? "1 fermento no forno agora." : `${n} fermentos no forno agora.`;
}

export function VitrineDaConfeitaria({
  dados,
  membros,
}: {
  dados: Confeitaria | null;
  membros: Member[];
}) {
  if (!dados) return null;
  const porGithub = new Map(membros.map((m) => [m.github.toLowerCase(), m]));
  const link = `${ESTUDOS_URL}/encomenda`;

  if (dados.confeiteiros.length === 0) {
    return (
      <section
        className="confeitaria confeitaria--vazia"
        aria-label="Confeitaria do Café de Estudos"
      >
        <div className="confeitaria-pote" aria-hidden="true">
          <PoteDeFermento estado={POTE_VAZIO} tamanho="pequeno" animar={false} />
        </div>
        <p>
          <strong>Nenhum bolo saiu do forno ainda.</strong> {noForno(dados.no_forno)} O primeiro
          lugar desta prateleira pode ser seu.
        </p>
        <a className="confeitaria-link" href={link}>
          Fazer minha encomenda <ArrowRight size={14} aria-hidden="true" />
        </a>
      </section>
    );
  }

  return (
    <section className="confeitaria" aria-labelledby="confeitaria-titulo">
      <header className="confeitaria-cabeca">
        <div>
          <p className="section-kicker">🎂 SAIU DO FORNO</p>
          <h2 id="confeitaria-titulo">A confeitaria da galera</h2>
          <p>
            Quem completou uma encomenda no Café de Estudos: semanas de constância, um dia de cada
            vez.
          </p>
        </div>
        <a className="confeitaria-link" href={link}>
          {noForno(dados.no_forno) || "Fazer a minha"} <ArrowRight size={14} aria-hidden="true" />
        </a>
      </header>

      <ul className="confeitaria-prateleira">
        {dados.confeiteiros.map((c) => {
          const membro = porGithub.get(c.github.toLowerCase());
          const destino = NOMES_DOS_DESTINOS[c.destino];
          return (
            <li key={c.github} className="confeitaria-item">
              <a href={`https://github.com/${c.github}`} target="_blank" rel="noreferrer">
                <span className="confeitaria-retrato">
                  <img
                    src={membro?.avatar ?? `https://github.com/${c.github}.png?size=96`}
                    alt=""
                    width={56}
                    height={56}
                    loading="lazy"
                  />
                  <span className="confeitaria-bolo" aria-hidden="true">
                    <Bolo tamanho="pequeno" brilhar={false} estilo={membro?.estilo} />
                  </span>
                </span>
                <strong>{membro?.nome.split(" ")[0] ?? `@${c.github}`}</strong>
                <small>{destino ? `${destino.emoji} ${destino.nome}` : c.destino}</small>
                <span className="confeitaria-conta">
                  {c.bolos === 1 ? "1 bolo" : `${c.bolos} bolos`}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className="confeitaria-madeira" aria-hidden="true" />
    </section>
  );
}
