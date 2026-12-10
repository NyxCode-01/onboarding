import "./pote.css";

import type { EstadoDoFermento } from "@/lib/fermento";

/**
 * O pote de fermento — e o bolo em que ele vira.
 *
 * No Café, cada trilha é uma bebida. Na encomenda, o objeto é este pote de
 * vidro com fermento natural dentro: cada dia de estudo alimenta a massa, e
 * ela sobe. Os detalhes não são enfeite, cada um conta uma coisa:
 *
 *   - a altura da massa é o quanto da encomenda já foi feito
 *   - o elástico laranja marca onde a massa estava antes de hoje, como os
 *     padeiros fazem de verdade — a distância entre ele e a massa é o
 *     estudo do dia
 *   - as bolhas só sobem quando o fermento foi alimentado; com fome, a massa
 *     fica parada e um pouco mais apagada, mas nunca some
 *   - quando enche, a massa passa da boca do pote, e a encomenda vira bolo
 *
 * Mora em src/components porque os dois sites usam: o Café e o Meu cantinho
 * da comunidade desenham exatamente o mesmo pote.
 */

type Tamanho = "grande" | "medio" | "pequeno";

const TOPO = 54; // onde a massa encosta quando o pote está cheio
const FUNDO = 144; // o fundo de dentro do vidro
const MINIMO = 0.07; // um pote "vazio" ainda tem o fermento que começou a vida

function alturaDaMassa(nivel: number): number {
  const visivel = MINIMO + (1 - MINIMO) * Math.max(0, Math.min(1, nivel));
  return FUNDO - (FUNDO - TOPO) * visivel;
}

/** Bolhas: posições fixas, para o desenho não mudar a cada render. */
const BOLHAS = [
  { x: 40, r: 2.6, atraso: 0 },
  { x: 72, r: 2, atraso: 0.9 },
  { x: 56, r: 3.2, atraso: 1.7 },
  { x: 84, r: 2.2, atraso: 2.4 },
  { x: 33, r: 1.8, atraso: 3.1 },
  { x: 64, r: 2.4, atraso: 3.8 },
];

function quantasBolhas(estado: EstadoDoFermento): number {
  switch (estado.humor) {
    case "alimentado":
    case "pronto":
      return 6;
    case "alimentando":
      return 3;
    case "esperando":
      return estado.diasAlimentados > 0 ? 1 : 0;
    case "com-fome":
      return 0;
  }
}

function descricao(estado: EstadoDoFermento): string {
  const pct = Math.round(estado.nivel * 100);
  if (estado.cheio) return "Pote de fermento cheio: a encomenda está pronta para virar bolo.";
  const hoje =
    estado.hoje >= 1
      ? "já alimentado hoje"
      : estado.hoje > 0
        ? `alimentado ${Math.round(estado.hoje * 100)}% da meta de hoje`
        : estado.humor === "com-fome"
          ? "com fome"
          : "esperando a alimentada de hoje";
  return `Pote de fermento ${pct}% cheio, ${hoje}.`;
}

export function PoteDeFermento({
  estado,
  tamanho = "medio",
  animar = true,
}: {
  estado: EstadoDoFermento;
  tamanho?: Tamanho;
  /** A massa sobe do fundo quando o pote aparece. */
  animar?: boolean;
}) {
  const yMassa = alturaDaMassa(estado.nivel);
  // Onde a massa estava antes de hoje: o elástico.
  const nivelAntes = Math.max(0, estado.nivel - estado.hoje / Math.max(1, estado.capacidade));
  const yElastico = alturaDaMassa(nivelAntes);
  const mostrarElastico = estado.hoje > 0 && yElastico - yMassa > 1.5 && !estado.cheio;
  const bolhas = BOLHAS.slice(0, quantasBolhas(estado));
  const transbordando = estado.cheio;
  const altura = FUNDO - yMassa;

  return (
    <svg
      className={[
        "pote",
        `pote--${tamanho}`,
        `pote--${estado.humor}`,
        animar ? "pote--animar" : "",
        transbordando ? "pote--transbordando" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      viewBox="0 0 120 160"
      role="img"
      aria-label={descricao(estado)}
    >
      <defs>
        <clipPath id="pote-dentro">
          <path d="M34 47h52c9 3 12 9 12 18v67c0 8-5 12-12 12H34c-7 0-12-4-12-12V65c0-9 3-15 12-18z" />
        </clipPath>
        <linearGradient id="pote-massa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--pote-massa-topo, #f1d39b)" />
          <stop offset="100%" stopColor="var(--pote-massa-fundo, #d2a262)" />
        </linearGradient>
      </defs>

      {/* A sombra na mesa */}
      <ellipse cx="60" cy="152" rx="40" ry="4.5" fill="#000" opacity="0.08" />

      {/* A massa, por dentro do vidro */}
      <g clipPath="url(#pote-dentro)">
        <g className="pote-massa" style={{ "--altura": `${altura}px` } as React.CSSProperties}>
          <rect
            x="18"
            y={yMassa + 3}
            width="84"
            height={FUNDO - yMassa + 6}
            fill="url(#pote-massa)"
          />
          {/* A superfície fofa, com um domo no meio */}
          <path
            className="pote-superficie"
            d={`M18 ${yMassa + 4} Q34 ${yMassa - 3} 48 ${yMassa + 1} Q60 ${yMassa - 5} 74 ${yMassa} Q88 ${yMassa - 3} 102 ${yMassa + 4} V${yMassa + 10} H18 Z`}
            fill="var(--pote-massa-topo, #f1d39b)"
          />
          {/* Os furinhos da massa, que todo fermento vivo tem */}
          <g fill="#b98848" opacity="0.5">
            <circle cx="36" cy={Math.min(FUNDO - 6, yMassa + 18)} r="1.6" />
            <circle cx="62" cy={Math.min(FUNDO - 4, yMassa + 30)} r="2" />
            <circle cx="82" cy={Math.min(FUNDO - 8, yMassa + 14)} r="1.3" />
            <circle cx="48" cy={Math.min(FUNDO - 3, yMassa + 42)} r="1.4" />
          </g>
          {bolhas.map((b, i) => (
            <circle
              key={i}
              className="pote-bolha"
              cx={b.x}
              cy={FUNDO - 4}
              r={b.r}
              style={{ animationDelay: `${b.atraso}s` } as React.CSSProperties}
            />
          ))}
        </g>
      </g>

      {/* O vidro */}
      <path
        className="pote-vidro"
        d="M30 40h60v6c9 3 12 9 12 18v72c0 9-6 14-14 14H32c-8 0-14-5-14-14V64c0-9 3-15 12-18z"
      />
      {/* O brilho do vidro, à esquerda */}
      <path
        d="M27 70q-2 30 0 58"
        fill="none"
        stroke="#fff"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M33 62q-1 6 0 10"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* As marquinhas de medida, à direita */}
      <g stroke="#b89a76" strokeWidth="1.3" strokeLinecap="round" opacity="0.55">
        <line x1="94" y1={alturaDaMassa(0.25)} x2="99" y2={alturaDaMassa(0.25)} />
        <line x1="92" y1={alturaDaMassa(0.5)} x2="99" y2={alturaDaMassa(0.5)} />
        <line x1="94" y1={alturaDaMassa(0.75)} x2="99" y2={alturaDaMassa(0.75)} />
      </g>

      {/* O elástico que marca onde a massa estava antes de hoje */}
      {mostrarElastico && (
        <rect
          className="pote-elastico"
          x="17"
          y={yElastico - 1.5}
          width="86"
          height="3.2"
          rx="1.6"
        />
      )}

      {/* O rótulo de papel */}
      <g className="pote-rotulo">
        <rect
          x="40"
          y="98"
          width="40"
          height="22"
          rx="3"
          fill="#f6ead3"
          stroke="#cfb07d"
          strokeWidth="1"
        />
        <text
          x="60"
          y="112.5"
          textAnchor="middle"
          fontSize="8.6"
          fontFamily="Fraunces, Georgia, serif"
          fill="#7a5638"
        >
          fermento
        </text>
      </g>

      {/* A tampa de metal */}
      <g className="pote-tampa">
        <rect x="27" y="28" width="66" height="14" rx="3.5" fill="#b98b52" />
        <rect x="27" y="28" width="66" height="4" rx="2" fill="#d1a76d" />
        <g stroke="#9c7341" strokeWidth="1" opacity="0.7">
          <line x1="36" y1="33" x2="36" y2="41" />
          <line x1="46" y1="33" x2="46" y2="41" />
          <line x1="56" y1="33" x2="56" y2="41" />
          <line x1="66" y1="33" x2="66" y2="41" />
          <line x1="76" y1="33" x2="76" y2="41" />
          <line x1="86" y1="33" x2="86" y2="41" />
        </g>
      </g>

      {/* Pote cheio: a massa empurra a tampa e escapa pela boca */}
      {transbordando && (
        <g className="pote-escapando">
          <path
            d="M30 40q-6-14 10-16q4-10 20-8q14-6 22 4q14 0 10 14z"
            fill="var(--pote-massa-topo, #f1d39b)"
          />
          <circle cx="48" cy="26" r="2" fill="#c99556" opacity="0.6" />
          <circle cx="70" cy="22" r="1.6" fill="#c99556" opacity="0.6" />
          <circle cx="60" cy="30" r="1.2" fill="#c99556" opacity="0.5" />
        </g>
      )}
    </svg>
  );
}

/**
 * O bolo: a encomenda pronta.
 *
 * É o troféu da constância, e por isso tem cobertura escorrendo, cereja e
 * brilho. Quem é mais ativo junta uma prateleira deles.
 */
export function Bolo({
  tamanho = "medio",
  brilhar = true,
}: {
  tamanho?: Tamanho;
  brilhar?: boolean;
}) {
  return (
    <svg
      className={`bolo bolo--${tamanho}${brilhar ? " bolo--brilhando" : ""}`}
      viewBox="0 0 120 160"
      role="img"
      aria-label="Um bolo: uma encomenda que ficou pronta."
    >
      <ellipse cx="60" cy="153" rx="42" ry="4.5" fill="#000" opacity="0.08" />
      {/* A boleira */}
      <rect x="55" y="138" width="10" height="12" rx="2" fill="#d8c6ad" />
      <ellipse cx="60" cy="150" rx="22" ry="3.5" fill="#cbb699" />
      <ellipse cx="60" cy="138" rx="48" ry="6" fill="#e9dcc8" />
      <ellipse cx="60" cy="136.5" rx="48" ry="5" fill="#f3e9da" />

      <g className="bolo-corpo">
        {/* As camadas */}
        <rect x="22" y="86" width="76" height="50" rx="7" fill="#7b4a31" />
        <rect x="22" y="108" width="76" height="6" fill="#f5e3c8" />
        <rect x="22" y="122" width="76" height="4" fill="#5f3825" opacity="0.5" />
        {/* A cobertura: a tampa e as gotas escorrendo, cada uma de um tamanho */}
        <path d="M20 92c0-8 6-12 14-12h52c8 0 14 4 14 12v3H20z" fill="#fff4e2" />
        <path d="M26 93h7v10a3.5 3.5 0 0 1-7 0z" fill="#fff4e2" />
        <path d="M40 93h8v17a4.0 4.0 0 0 1-8 0z" fill="#fff4e2" />
        <path d="M56 93h7v8a3.5 3.5 0 0 1-7 0z" fill="#fff4e2" />
        <path d="M70 93h8v14a4.0 4.0 0 0 1-8 0z" fill="#fff4e2" />
        <path d="M86 93h7v9a3.5 3.5 0 0 1-7 0z" fill="#fff4e2" />
        {/* Os confeitos */}
        <g>
          <rect
            x="34"
            y="84"
            width="5"
            height="2"
            rx="1"
            fill="#c2572f"
            transform="rotate(-20 36 85)"
          />
          <rect
            x="52"
            y="82"
            width="5"
            height="2"
            rx="1"
            fill="#6aa0d8"
            transform="rotate(15 54 83)"
          />
          <rect
            x="74"
            y="84"
            width="5"
            height="2"
            rx="1"
            fill="#7cb07c"
            transform="rotate(-30 76 85)"
          />
          <rect
            x="86"
            y="86"
            width="5"
            height="2"
            rx="1"
            fill="#e3a93f"
            transform="rotate(25 88 87)"
          />
        </g>
        {/* A cereja */}
        <path
          d="M60 70q3-10 10-13"
          fill="none"
          stroke="#5c7a3a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="60" cy="74" r="7" fill="#c2392b" />
        <circle cx="57.5" cy="71.5" r="2" fill="#fff" opacity="0.6" />
      </g>

      {brilhar && (
        <g className="bolo-brilhos" fill="#e8b04a">
          <path d="M18 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path d="M100 60l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
          <path d="M96 104l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" />
        </g>
      )}
    </svg>
  );
}

/** A prateleira de bolos: cada um é uma encomenda que ficou pronta. */
export function Vitrine({ bolos }: { bolos: number }) {
  if (bolos <= 0) return null;
  const mostrar = Math.min(bolos, 6);
  return (
    <div className="vitrine" aria-label={`${bolos} ${bolos === 1 ? "bolo" : "bolos"} na vitrine`}>
      <div className="vitrine-bolos">
        {Array.from({ length: mostrar }, (_, i) => (
          <Bolo key={i} tamanho="pequeno" brilhar={false} />
        ))}
        {bolos > mostrar && <span className="vitrine-mais">+{bolos - mostrar}</span>}
      </div>
      <div className="vitrine-prateleira" aria-hidden="true" />
    </div>
  );
}
