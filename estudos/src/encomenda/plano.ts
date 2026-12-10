import { buscarTrilha, type TrilhaId } from "../catalogo";
import { buscarDestino, type Partida } from "./destinos";

/**
 * A receita da encomenda: quais aulas entram em cada semana.
 *
 * A conta é honesta de propósito. Uma aula de 12 minutos leva uns 18 de
 * verdade (ler, testar o código, reler o que travou), então cada aula pesa
 * 1,5× o tempo escrito nela. A semana cabe o que cabe: minutos por dia vezes
 * dias por semana. O que não couber no prazo vai para "depois do bolo" — sem
 * apertar ninguém.
 */

export const FATOR_DE_ESTUDO = 1.5;

export type PedidoDoPlano = {
  destino: string;
  partida: Partida;
  fora: boolean;
  minutos_por_dia: number;
  dias_por_semana: number;
  semanas: number;
};

export type AulaDoPlano = {
  trilha: TrilhaId;
  trilhaNome: string;
  emoji: string;
  slug: string;
  titulo: string;
  /** Minutos de verdade (com leitura e prática). */
  minutos: number;
};

export type SemanaDoPlano = {
  numero: number;
  aulas: AulaDoPlano[];
  minutos: number;
  /** Trilhas que terminam nesta semana. */
  fecha: string[];
  /** O que fazer nesta semana, em uma frase. */
  meta: string;
};

export type Plano = {
  caminho: TrilhaId[];
  semanas: SemanaDoPlano[];
  depois: AulaDoPlano[];
  capacidadeSemanal: number;
  totalAulas: number;
};

/** O que quem já tem estrada pode pular. */
const PULAR: Record<Partida, TrilhaId[]> = {
  zero: [],
  comecando: [],
  trabalho: ["logica", "git"],
  experiente: ["logica", "git", "terminal"],
};

const VIAGEM: TrilhaId[] = ["carreira", "linkedin", "ingles"];

export function caminhoDo(destinoId: string, partida: Partida, fora: boolean): TrilhaId[] {
  const destino = buscarDestino(destinoId);
  const base = (destino?.caminho ?? []).filter((t) => !PULAR[partida].includes(t));
  if (!fora) return [...base, ...VIAGEM.filter((t) => !base.includes(t))];
  // Quem quer ir para fora leva o inglês cedo (depois das duas primeiras
  // trilhas) e a vitrine logo em seguida, não no fim.
  const resto = base.filter((t) => !VIAGEM.includes(t));
  return [
    ...resto.slice(0, 2),
    "ingles",
    ...resto.slice(2, 4),
    "linkedin",
    ...resto.slice(4),
    "carreira",
  ];
}

export function montarPlano(pedido: PedidoDoPlano): Plano {
  const caminho = caminhoDo(pedido.destino, pedido.partida, pedido.fora);
  const capacidadeSemanal = Math.max(1, pedido.minutos_por_dia * pedido.dias_por_semana);

  const fila: (AulaDoPlano & { ultimaDaTrilha: boolean })[] = [];
  for (const id of caminho) {
    const trilha = buscarTrilha(id);
    if (!trilha) continue;
    trilha.aulas.forEach((aula, i) =>
      fila.push({
        trilha: trilha.id,
        trilhaNome: trilha.nome,
        emoji: trilha.emoji,
        slug: aula.slug,
        titulo: aula.titulo,
        minutos: Math.ceil(aula.minutos * FATOR_DE_ESTUDO),
        ultimaDaTrilha: i === trilha.aulas.length - 1,
      }),
    );
  }

  const semanas: SemanaDoPlano[] = [];
  const depois: AulaDoPlano[] = [];
  let atual: SemanaDoPlano = { numero: 1, aulas: [], minutos: 0, fecha: [], meta: "" };

  for (const { ultimaDaTrilha, ...aula } of fila) {
    if (atual.aulas.length > 0 && atual.minutos + aula.minutos > capacidadeSemanal) {
      semanas.push(atual);
      atual = { numero: semanas.length + 1, aulas: [], minutos: 0, fecha: [], meta: "" };
    }
    if (atual.numero > pedido.semanas) {
      depois.push(aula);
      continue;
    }
    atual.aulas.push(aula);
    atual.minutos += aula.minutos;
    if (ultimaDaTrilha) atual.fecha.push(aula.trilhaNome);
  }
  if (atual.numero <= pedido.semanas && atual.aulas.length > 0) semanas.push(atual);

  // Sobrou prazo: semanas de prática, para o que entrou na cabeça virar mão.
  while (semanas.length < pedido.semanas) {
    semanas.push({ numero: semanas.length + 1, aulas: [], minutos: 0, fecha: [], meta: "" });
  }

  for (const semana of semanas) semana.meta = metaDaSemana(semana);

  return {
    caminho,
    semanas,
    depois,
    capacidadeSemanal,
    totalAulas: fila.length,
  };
}

function metaDaSemana(semana: SemanaDoPlano): string {
  if (semana.aulas.length === 0) {
    return "Semana de prática: revise o que travou e faça um desafio das trilhas que você fechou.";
  }
  if (semana.fecha.length > 0) return `Fechar ${juntar(semana.fecha)}.`;
  const primeira = semana.aulas[0];
  return `Avançar em ${primeira?.trilhaNome ?? "suas trilhas"}.`;
}

function juntar(nomes: string[]): string {
  if (nomes.length <= 1) return nomes[0] ?? "";
  return `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}`;
}

/** A próxima aula do plano que ainda não foi concluída. */
export function proximaAula(plano: Plano, concluidas: readonly string[]): AulaDoPlano | null {
  for (const semana of plano.semanas) {
    for (const aula of semana.aulas) {
      if (!concluidas.includes(`${aula.trilha}/${aula.slug}`)) return aula;
    }
  }
  return plano.depois.find((a) => !concluidas.includes(`${a.trilha}/${a.slug}`)) ?? null;
}

/** Em qual semana do plano a pessoa está, pelo calendário (1 = a primeira). */
export function semanaDoCalendario(criadaEm: string, agora = new Date()): number {
  const dias = Math.floor((agora.getTime() - new Date(criadaEm).getTime()) / 86_400_000);
  return Math.max(1, Math.floor(dias / 7) + 1);
}
