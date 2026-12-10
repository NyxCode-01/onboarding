/**
 * O bolo, no estilo que a pessoa escolheu no card do mural.
 *
 * Sem estilo (ou um estilo desconhecido), é o bolo clássico: chocolate,
 * cobertura branca e cereja. Com estilo, muda a massa, a cobertura, o
 * confeito e o enfeite do topo — mas o desenho é o mesmo (viewBox 120×160),
 * então cabe em qualquer lugar onde o bolo já aparecia.
 */

import { estiloDoBolo, type EstiloDoBolo } from "@/lib/estilo-do-bolo";

type Tamanho = "grande" | "medio" | "pequeno";
type Topo = "cereja" | "xicara" | "moeda" | "folhas" | "vela" | "cursor" | "cereja-quadrada";

type Visual = {
  nome: string;
  prato: [string, string, string];
  pe: string;
  corpo: string;
  recheio: string;
  listra: string;
  cobertura: string;
  gotas: "redondas" | "quadradas" | "nenhuma";
  cantos: number;
  contorno?: { cor: string; largura: number };
  sombraDura?: string;
  confeitos: string[];
  forma: "risco" | "bola" | "quadrado" | "bit";
  topo: Topo;
  brilho: string;
  pixel?: boolean;
};

const CLASSICO: Visual = {
  nome: "clássico",
  prato: ["#e9dcc8", "#f3e9da", "#cbb699"],
  pe: "#d8c6ad",
  corpo: "#7b4a31",
  recheio: "#f5e3c8",
  listra: "#5f3825",
  cobertura: "#fff4e2",
  gotas: "redondas",
  cantos: 7,
  confeitos: ["#c2572f", "#6aa0d8", "#7cb07c", "#e3a93f"],
  forma: "risco",
  topo: "cereja",
  brilho: "#e8b04a",
};

const VISUAIS: Record<EstiloDoBolo, Visual> = {
  lofi: {
    nome: "Lo-fi Café",
    prato: ["#e6d3c6", "#f3e6dc", "#c9ad9c"],
    pe: "#d2b8a8",
    corpo: "#8a5a44",
    recheio: "#f3c9a0",
    listra: "#3a2a42",
    cobertura: "#ffe2c2",
    gotas: "redondas",
    cantos: 8,
    confeitos: ["#6b4a5c", "#a0704f", "#f2b979", "#6b4a5c"],
    forma: "bola",
    topo: "xicara",
    brilho: "#f2b979",
  },
  gamificado: {
    nome: "Gamificado",
    prato: ["#d5c9ed", "#e9e2f8", "#a998d4"],
    pe: "#b9a9e0",
    corpo: "#4a2a8a",
    recheio: "#b6ff6a",
    listra: "#2b1a5c",
    cobertura: "#b6ff6a",
    gotas: "quadradas",
    cantos: 0,
    confeitos: ["#ff5fd2", "#5fe1ff", "#ffd34d", "#ff5fd2"],
    forma: "quadrado",
    topo: "moeda",
    brilho: "#b6ff6a",
    pixel: true,
  },
  floresta: {
    nome: "Floresta",
    prato: ["#d9d2b4", "#ece6cc", "#b4a97f"],
    pe: "#c7bd97",
    corpo: "#35603f",
    recheio: "#f2d98a",
    listra: "#1f3d2b",
    cobertura: "#f7ecc8",
    gotas: "redondas",
    cantos: 9,
    confeitos: ["#c2392b", "#8a5a9e", "#c2392b", "#8a5a9e"],
    forma: "bola",
    topo: "folhas",
    brilho: "#f2d98a",
  },
  clean: {
    nome: "Clean",
    prato: ["#e5e5ea", "#f7f7f9", "#c7c7cc"],
    pe: "#d1d1d6",
    corpo: "#f4f4f6",
    recheio: "#e5e5ea",
    listra: "#d1d1d6",
    cobertura: "#ffffff",
    gotas: "nenhuma",
    cantos: 4,
    contorno: { cor: "#c7c7cc", largura: 1.2 },
    confeitos: [],
    forma: "bola",
    topo: "vela",
    brilho: "#8e8e93",
  },
  terminal: {
    nome: "Terminal",
    prato: ["#1d2420", "#2a332d", "#0f1411"],
    pe: "#1d2420",
    corpo: "#0b0f0c",
    recheio: "#3dff8a",
    listra: "#1d3a28",
    cobertura: "#3dff8a",
    gotas: "quadradas",
    cantos: 2,
    confeitos: ["#0b0f0c", "#0b0f0c", "#0b0f0c", "#0b0f0c"],
    forma: "bit",
    topo: "cursor",
    brilho: "#3dff8a",
    pixel: true,
  },
  brutalismo: {
    nome: "Brutalismo",
    prato: ["#ffffff", "#ffffff", "#000000"],
    pe: "#000000",
    corpo: "#ffd600",
    recheio: "#000000",
    listra: "#000000",
    cobertura: "#ffffff",
    gotas: "quadradas",
    cantos: 0,
    contorno: { cor: "#000000", largura: 2.5 },
    sombraDura: "#000000",
    confeitos: ["#ff3b30", "#0057ff", "#000000", "#ff3b30"],
    forma: "quadrado",
    topo: "cereja-quadrada",
    brilho: "#000000",
  },
};

/** As gotas da cobertura: x, largura e comprimento — cada uma de um tamanho. */
const GOTAS: [number, number, number][] = [
  [86, 7, 9],
  [70, 8, 14],
  [56, 7, 8],
  [40, 8, 17],
  [26, 7, 10],
];

/** A cobertura inteira num caminho só (tampa + gotas), para o contorno ficar limpo. */
function caminhoDaCobertura(gotas: Visual["gotas"]): string {
  let d = "M20 95V92c0-8 6-12 14-12h52c8 0 14 4 14 12V95";
  if (gotas !== "nenhuma") {
    for (const [x, w, l] of GOTAS) {
      d += `H${x + w}V${93 + l}`;
      d += gotas === "redondas" ? `a${w / 2} ${w / 2} 0 0 1 -${w} 0` : `H${x}`;
      d += "V95";
    }
  }
  return d + "H20Z";
}

const POSICOES: [number, number, number][] = [
  [36, 85, -20],
  [54, 83, 15],
  [76, 85, -30],
  [88, 87, 25],
];

function Confeitos({ v }: { v: Visual }) {
  return (
    <g>
      {v.confeitos.map((cor, i) => {
        const [x, y, giro] = POSICOES[i] ?? [60, 85, 0];
        if (v.forma === "bola") return <circle key={i} cx={x} cy={y} r="1.7" fill={cor} />;
        if (v.forma === "quadrado")
          return <rect key={i} x={x - 1.6} y={y - 1.6} width="3.2" height="3.2" fill={cor} />;
        if (v.forma === "bit")
          return (
            <text
              key={i}
              x={x}
              y={y + 2}
              textAnchor="middle"
              fontSize="5"
              fontWeight="700"
              fontFamily="monospace"
              fill={cor}
            >
              {i % 2 ? "1" : "0"}
            </text>
          );
        return (
          <rect
            key={i}
            x={x - 2.5}
            y={y - 1}
            width="5"
            height="2"
            rx="1"
            fill={cor}
            transform={`rotate(${giro} ${x} ${y})`}
          />
        );
      })}
    </g>
  );
}

function EnfeiteDoTopo({ topo }: { topo: Topo }) {
  switch (topo) {
    case "xicara":
      return (
        <g>
          <path
            d="M53 62q-2-4 0-7q2-3 0-6M60 61q-2-4 0-7q2-3 0-6M67 62q-2-4 0-7q2-3 0-6"
            fill="none"
            stroke="#c9a7b5"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path d="M70 70a4.5 4.5 0 0 1 0 8" fill="none" stroke="#6b4a5c" strokeWidth="2" />
          <path
            d="M48 66h24v6a12 9 0 0 1-24 0z"
            fill="#fff4e2"
            stroke="#6b4a5c"
            strokeWidth="1.6"
          />
          <ellipse cx="60" cy="66" rx="11" ry="2.2" fill="#6b4a5c" />
        </g>
      );
    case "moeda":
      return (
        <g shapeRendering="crispEdges">
          <rect x="54" y="60" width="12" height="20" fill="#ffd34d" />
          <rect x="51" y="63" width="18" height="14" fill="#ffd34d" />
          <rect x="58" y="64" width="4" height="12" fill="#e0a800" />
          <rect x="55" y="62" width="2" height="2" fill="#fff6c2" />
        </g>
      );
    case "folhas":
      return (
        <g>
          <path d="M60 80q-15-2-18-16q13 1 18 16z" fill="#4f8a5b" />
          <path d="M60 80q15-2 18-16q-13 1-18 16z" fill="#6aa36f" />
          <path d="M60 80l-11-12M60 80l11-12" stroke="#2f5a38" strokeWidth="0.8" />
          <circle cx="56" cy="74" r="4.5" fill="#c2392b" />
          <circle cx="64" cy="75" r="4" fill="#8a5a9e" />
          <circle cx="54.6" cy="72.6" r="1.2" fill="#fff" opacity="0.6" />
        </g>
      );
    case "vela":
      return (
        <g>
          <rect x="58.5" y="60" width="3" height="20" fill="#1c1c1e" />
          <path d="M60 49q4.5 5 0 9.5q-4.5-4.5 0-9.5z" fill="#ff9f0a" />
          <path d="M60 53q2 2.5 0 4.5q-2-2 0-4.5z" fill="#ffd60a" />
        </g>
      );
    case "cursor":
      return (
        <g>
          <rect x="44" y="62" width="32" height="16" rx="2" fill="#0b0f0c" />
          <text
            x="60"
            y="74.5"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fontFamily="monospace"
            fill="#3dff8a"
          >
            {">_"}
          </text>
        </g>
      );
    case "cereja-quadrada":
      return (
        <g>
          <path d="M60 66V56h8" fill="none" stroke="#000" strokeWidth="2.5" />
          <rect
            x="53"
            y="66"
            width="14"
            height="14"
            fill="#ff3b30"
            stroke="#000"
            strokeWidth="2.5"
          />
        </g>
      );
    default:
      return (
        <g>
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
      );
  }
}

export function Bolo({
  tamanho = "medio",
  brilhar = true,
  estilo,
}: {
  tamanho?: Tamanho;
  brilhar?: boolean;
  /** O estilo do card no mural; sem ele, o bolo clássico. */
  estilo?: string | undefined;
}) {
  const id = estiloDoBolo(estilo);
  const v = id ? VISUAIS[id] : CLASSICO;
  const cobertura = caminhoDaCobertura(v.gotas);
  const contorno = v.contorno
    ? { stroke: v.contorno.cor, strokeWidth: v.contorno.largura, strokeLinejoin: "round" as const }
    : {};

  return (
    <svg
      className={`bolo bolo--${tamanho}${brilhar ? " bolo--brilhando" : ""}${id ? ` bolo--${id}` : ""}`}
      viewBox="0 0 120 160"
      role="img"
      aria-label={`Um bolo${id ? ` estilo ${v.nome}` : ""}: uma encomenda que ficou pronta.`}
    >
      <ellipse cx="60" cy="153" rx="42" ry="4.5" fill="#000" opacity="0.08" />
      {/* A boleira */}
      <rect x="55" y="138" width="10" height="12" rx="2" fill={v.pe} />
      <ellipse cx="60" cy="150" rx="22" ry="3.5" fill={v.prato[2]} />
      <ellipse cx="60" cy="138" rx="48" ry="6" fill={v.prato[0]} {...contorno} />
      <ellipse cx="60" cy="136.5" rx="48" ry="5" fill={v.prato[1]} />

      <g className="bolo-corpo" shapeRendering={v.pixel ? "crispEdges" : undefined}>
        {v.sombraDura && (
          <g transform="translate(5 5)" fill={v.sombraDura}>
            <rect x="22" y="86" width="76" height="50" rx={v.cantos} />
            <path d={cobertura} />
          </g>
        )}
        {/* As camadas */}
        <rect x="22" y="86" width="76" height="50" rx={v.cantos} fill={v.corpo} {...contorno} />
        <rect x="22" y="108" width="76" height="6" fill={v.recheio} />
        <rect x="22" y="122" width="76" height="4" fill={v.listra} opacity="0.5" />
        {/* A cobertura: a tampa e as gotas escorrendo, cada uma de um tamanho */}
        <path d={cobertura} fill={v.cobertura} {...contorno} />
        <Confeitos v={v} />
        <EnfeiteDoTopo topo={v.topo} />
      </g>

      {brilhar && (
        <g className="bolo-brilhos" fill={v.brilho}>
          <path d="M18 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path d="M100 60l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" />
          <path d="M96 104l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" />
        </g>
      )}
    </svg>
  );
}
