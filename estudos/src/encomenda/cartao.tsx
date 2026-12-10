import { renderToStaticMarkup } from "react-dom/server.browser";

import { Bolo, PoteDeFermento } from "@/components/fermento/pote";
import cssDoPote from "@/components/fermento/pote.css?raw";
import type { EstadoDoFermento } from "@/lib/fermento";

/**
 * O cartão para compartilhar (no grupo do WhatsApp, no status, onde for).
 *
 * Desenha uma imagem 1080×1350 (o formato retrato que o WhatsApp e o
 * Instagram mostram inteiro) com o mesmo pote ou bolo do site. Tudo vira um
 * SVG, que o canvas transforma em PNG — sem servidor e sem biblioteca nova.
 * Este arquivo só é baixado quando alguém clica em compartilhar.
 */

export type DadosDoCartao =
  | {
      tipo: "bolo";
      destino: string;
      estilo?: string | undefined;
      github: string;
      semanas: number;
      dias: number;
      bolos: number;
    }
  | {
      tipo: "pote";
      destino: string;
      github: string;
      semana: number;
      semanas: number;
      estado: EstadoDoFermento;
    };

const L = 1080;
const A = 1350;
const FONTE = "Nunito, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MONO = "'JetBrains Mono', Consolas, 'Courier New', monospace";

function esc(texto: string): string {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** O desenho do site (viewBox 120×160), sem a <svg> de fora, dentro de um <g>. */
function figura(dados: DadosDoCartao, x: number, y: number, escala: number): string {
  const marcacao = renderToStaticMarkup(
    dados.tipo === "bolo" ? (
      <Bolo tamanho="grande" estilo={dados.estilo} />
    ) : (
      <PoteDeFermento estado={dados.estado} tamanho="grande" animar={false} />
    ),
  );
  const classes = /class="([^"]*)"/.exec(marcacao)?.[1] ?? "";
  const dentro = marcacao.slice(marcacao.indexOf(">") + 1, marcacao.lastIndexOf("</svg>"));
  return `<g class="${classes}" transform="translate(${x} ${y}) scale(${escala})">${dentro}</g>`;
}

function numero(x: number, valor: string, rotulo: string): string {
  return `
    <text x="${x}" y="1060" text-anchor="middle" font-family="${FONTE}" font-size="64" font-weight="800" fill="#2b1a12">${esc(valor)}</text>
    <text x="${x}" y="1102" text-anchor="middle" font-family="${FONTE}" font-size="27" fill="#7a6152">${esc(rotulo)}</text>`;
}

export function svgDoCartao(dados: DadosDoCartao): string {
  const bolo = dados.tipo === "bolo";
  const escala = 3.4;
  const fx = (L - 120 * escala) / 2;
  const selo = bolo ? "ENCOMENDA PRONTA" : `SEMANA ${dados.semana} DE ${dados.semanas}`;
  const chamada = bolo ? "Saiu do forno:" : "Meu fermento está crescendo:";
  const numeros = bolo
    ? [
        numero(300, String(dados.semanas), "semanas"),
        numero(540, String(dados.dias), "dias de estudo"),
        numero(780, `${dados.bolos}º`, dados.bolos === 1 ? "bolo" : "bolo da vitrine"),
      ]
    : [
        numero(300, `${Math.round(dados.estado.nivel * 100)}%`, "do pote"),
        numero(540, String(dados.estado.sequencia), "dias seguidos"),
        numero(780, String(dados.estado.diasAlimentados), "dias de estudo"),
      ];

  // As animações do site ficam de fora: na imagem, cada coisa no seu lugar final.
  const estilo = `${cssDoPote}
    .pote *, .bolo * { animation: none !important; }
    .pote-bolha { opacity: 0.85; }`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${A}" viewBox="0 0 ${L} ${A}">
  <style>${estilo}</style>
  <defs>
    <linearGradient id="fundo" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="#2a1f33"/>
      <stop offset="0.5" stop-color="#3b2a36"/>
      <stop offset="1" stop-color="#4c3326"/>
    </linearGradient>
    <radialGradient id="luz" cx="0.5" cy="0" r="0.6">
      <stop offset="0" stop-color="#ffc480" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#ffc480" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="brilho" cx="0.5" cy="0.32" r="0.4">
      <stop offset="0" stop-color="#e8b47a" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#e8b47a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${L}" height="${A}" fill="url(#fundo)"/>
  <rect width="${L}" height="${A}" fill="url(#luz)"/>
  <text x="${L / 2}" y="112" text-anchor="middle" font-family="${MONO}" font-size="28" font-weight="700" letter-spacing="5" fill="#e8b47a">☕ CAFÉ DE ESTUDOS · UNIDUNEDEV</text>
  <rect x="80" y="160" width="920" height="1050" rx="48" fill="#fffaf3"/>
  <rect x="80" y="160" width="920" height="1050" rx="48" fill="url(#brilho)"/>
  ${figura(dados, fx, 200, escala)}
  <text x="${L / 2}" y="808" text-anchor="middle" font-family="${MONO}" font-size="27" font-weight="700" letter-spacing="5" fill="#a9622a">${esc(selo)}</text>
  <text x="${L / 2}" y="872" text-anchor="middle" font-family="${FONTE}" font-size="40" fill="#7a6152">${esc(chamada)}</text>
  <text x="${L / 2}" y="948" text-anchor="middle" font-family="${FONTE}" font-size="62" font-weight="800" fill="#2b1a12">${esc(dados.destino)}</text>
  ${numeros.join("")}
  <line x1="180" y1="1140" x2="900" y2="1140" stroke="#e3d3bf" stroke-width="3" stroke-dasharray="10 10"/>
  <text x="${L / 2}" y="1180" text-anchor="middle" font-family="${MONO}" font-size="28" fill="#9b836f">@${esc(dados.github)}</text>
  <text x="${L / 2}" y="1282" text-anchor="middle" font-family="${FONTE}" font-size="30" font-weight="700" fill="#f3e6d3">Faça a sua encomenda</text>
  <text x="${L / 2}" y="1322" text-anchor="middle" font-family="${MONO}" font-size="24" fill="#e8b47a">estudos.unidunedev.workers.dev</text>
</svg>`;
}

/** O SVG vira PNG pelo canvas. */
export async function pngDoCartao(dados: DadosDoCartao): Promise<Blob> {
  const svg = svgDoCartao(dados);
  const imagem = new Image();
  imagem.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await imagem.decode();
  const canvas = document.createElement("canvas");
  canvas.width = L;
  canvas.height = A;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("sem canvas");
  ctx.drawImage(imagem, 0, 0, L, A);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("sem imagem"))), "image/png"),
  );
}
