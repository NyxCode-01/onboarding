/**
 * As regras do fermento — o pote que cresce com o estudo de cada dia.
 *
 * Mora aqui, em src/lib, porque os dois sites usam: o Café de Estudos mostra
 * o pote de quem está logada, e o Meu cantinho da comunidade mostra o pote
 * público de cada membro. As regras precisam ser exatamente as mesmas nos
 * dois lugares, então elas existem uma vez só.
 *
 * Quem conta os segundos é o banco (supabase/migrations/0006_encomendas.sql),
 * com o teto do dia. Aqui só se interpreta o que o banco devolveu:
 *
 *   - cada dia vale uma porção, proporcional à meta (15 de 30 minutos = meia)
 *   - o pote tem o tamanho da encomenda: semanas × dias por semana
 *   - os dias de descanso que a pessoa escolheu não dão fome
 *   - dia faltando além do descanso dá fome; dois dias de fome seguidos fazem
 *     o pote perder uma porção — é a regra de "nunca zerar dois dias seguidos"
 *   - o pote nunca zera e nunca fica negativo: punir forte faz gente desistir
 *   - pote cheio é encomenda pronta, e ela vira bolo
 *
 * Tudo aqui é função pura, sem rede e sem React: é o que os testes cobrem.
 */

export type DiaDeEstudo = {
  /** YYYY-MM-DD, no fuso de São Paulo (o mesmo do banco). */
  dia: string;
  segundos: number;
  meta_segundos: number;
};

export type EncomendaDoPote = {
  semanas: number;
  dias_por_semana: number;
  minutos_por_dia: number;
  estado: "assando" | "pronta" | "cancelada";
  /** ISO, como o banco devolve. */
  criada_em: string;
};

export type Humor = "pronto" | "alimentado" | "alimentando" | "com-fome" | "esperando";

export type EstadoDoFermento = {
  /** De 0 a 1: quanto do pote está cheio, já descontada a fome. */
  nivel: number;
  capacidade: number;
  /** Porções somadas, sem descontar nada. */
  porcoes: number;
  /** Porções perdidas por dois dias seguidos de fome. */
  perdas: number;
  /** De 0 a 1: quanto da meta de hoje já foi feito. */
  hoje: number;
  humor: Humor;
  /** Dias seguidos com alguma alimentada, até hoje (ou até ontem, se hoje ainda não teve). */
  sequencia: number;
  diasAlimentados: number;
  /** O pote encheu e a encomenda pode virar bolo. */
  cheio: boolean;
};

/** Menos de um minuto no dia não conta como dia alimentado. */
const SEGUNDOS_MINIMOS = 60;

const FUSO = "America/Sao_Paulo";

/** A data de hoje em São Paulo, como o banco enxerga. */
export function hojeEmSaoPaulo(agora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO }).format(agora);
}

/** A data em que a encomenda foi feita, no mesmo fuso. */
export function diaDaEncomenda(criadaEm: string): string {
  return hojeEmSaoPaulo(new Date(criadaEm));
}

/** Dias desde 1970-01-01, para andar no calendário sem fuso no meio. */
function numeroDoDia(dia: string): number {
  const [a = 1970, m = 1, d = 1] = dia.split("-").map(Number);
  return Math.floor(Date.UTC(a, m - 1, d) / 86_400_000);
}

function diaDoNumero(n: number): string {
  return new Date(n * 86_400_000).toISOString().slice(0, 10);
}

/**
 * A semana do calendário, começando na segunda.
 * 1970-01-01 foi uma quinta, daí o +3 para alinhar a segunda-feira no zero.
 */
function semanaDoDia(n: number): number {
  return Math.floor((n + 3) / 7);
}

export function capacidade(
  encomenda: Pick<EncomendaDoPote, "semanas" | "dias_por_semana">,
): number {
  return encomenda.semanas * encomenda.dias_por_semana;
}

/** A porção de um dia: quanto da meta foi cumprido, de 0 a 1. */
export function porcaoDoDia(d: Pick<DiaDeEstudo, "segundos" | "meta_segundos">): number {
  if (d.meta_segundos <= 0) return 0;
  return Math.max(0, Math.min(1, d.segundos / d.meta_segundos));
}

export function estadoDoFermento(
  encomenda: EncomendaDoPote,
  dias: DiaDeEstudo[],
  hoje: string = hojeEmSaoPaulo(),
): EstadoDoFermento {
  const inicio = diaDaEncomenda(encomenda.criada_em);
  const nInicio = numeroDoDia(inicio);
  const nHoje = numeroDoDia(hoje);
  const total = capacidade(encomenda);

  const porDia = new Map<number, DiaDeEstudo>();
  for (const d of dias) {
    const n = numeroDoDia(d.dia);
    if (n >= nInicio && n <= nHoje) porDia.set(n, d);
  }

  const porcoes = [...porDia.values()].reduce((soma, d) => soma + porcaoDoDia(d), 0);
  const alimentou = (n: number) => (porDia.get(n)?.segundos ?? 0) >= SEGUNDOS_MINIMOS;

  // --- A fome, de amanhã-da-encomenda até ontem ---------------------------
  // O dia da encomenda não conta (ela pode ter sido feita às 23h), e hoje
  // ainda não acabou, então também não.
  const descansoPorSemana = 7 - encomenda.dias_por_semana;
  const descansosUsados = new Map<number, number>();
  let perdas = 0;
  let fomeSeguida = 0;
  let ontemComFome = false;

  for (let n = nInicio + 1; n < nHoje; n++) {
    if (alimentou(n)) {
      fomeSeguida = 0;
      ontemComFome = false;
      continue;
    }
    const semana = semanaDoDia(n);
    const usados = descansosUsados.get(semana) ?? 0;
    if (usados < descansoPorSemana) {
      // Dia de descanso que a própria pessoa escolheu: não é fome.
      descansosUsados.set(semana, usados + 1);
      fomeSeguida = 0;
      ontemComFome = false;
      continue;
    }
    fomeSeguida++;
    ontemComFome = true;
    if (fomeSeguida === 2) {
      perdas++;
      fomeSeguida = 0;
    }
  }

  // Nunca perde mais do que tem: o pote nunca fica negativo.
  perdas = Math.min(perdas, Math.floor(porcoes));
  const liquido = Math.max(0, porcoes - perdas);
  const nivel = total > 0 ? Math.min(1, liquido / total) : 0;
  const cheio = encomenda.estado === "pronta" || (total > 0 && liquido >= total);

  // --- Hoje e a sequência --------------------------------------------------
  const diaDeHoje = porDia.get(nHoje);
  const fracaoHoje = diaDeHoje ? porcaoDoDia(diaDeHoje) : 0;

  let sequencia = 0;
  let n = alimentou(nHoje) ? nHoje : nHoje - 1;
  while (n >= nInicio && alimentou(n)) {
    sequencia++;
    n--;
  }

  let humor: Humor;
  if (cheio) humor = "pronto";
  else if (fracaoHoje >= 1) humor = "alimentado";
  else if (fracaoHoje > 0) humor = "alimentando";
  else if (ontemComFome) humor = "com-fome";
  else humor = "esperando";

  return {
    nivel,
    capacidade: total,
    porcoes,
    perdas,
    hoje: fracaoHoje,
    humor,
    sequencia,
    diasAlimentados: [...porDia.keys()].filter(alimentou).length,
    cheio,
  };
}

export type DiaDaSemana = {
  dia: string;
  /** seg, ter, qua… */
  rotulo: string;
  porcao: number;
  estado: "alimentado" | "parcial" | "vazio" | "hoje" | "futuro" | "antes";
};

const ROTULOS = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];

/** A semana atual, de segunda a domingo, para a fileirinha de bolinhas da tela. */
export function semanaAtual(
  encomenda: EncomendaDoPote,
  dias: DiaDeEstudo[],
  hoje: string = hojeEmSaoPaulo(),
): DiaDaSemana[] {
  const nHoje = numeroDoDia(hoje);
  const nInicio = numeroDoDia(diaDaEncomenda(encomenda.criada_em));
  const segunda = semanaDoDia(nHoje) * 7 - 3;
  const porDia = new Map(dias.map((d) => [numeroDoDia(d.dia), d]));

  return ROTULOS.map((rotulo, i) => {
    const n = segunda + i;
    const d = porDia.get(n);
    const porcao = d ? porcaoDoDia(d) : 0;
    let estado: DiaDaSemana["estado"];
    if (n < nInicio) estado = "antes";
    else if (n > nHoje) estado = "futuro";
    else if (porcao >= 1) estado = "alimentado";
    else if (porcao > 0) estado = "parcial";
    else if (n === nHoje) estado = "hoje";
    else estado = "vazio";
    return { dia: diaDoNumero(n), rotulo, porcao, estado };
  });
}

/** O dia previsto para a encomenda ficar pronta, se a pessoa seguir o combinado. */
export function retiradaPrevista(
  encomenda: Pick<EncomendaDoPote, "semanas" | "criada_em">,
): string {
  const n = numeroDoDia(diaDaEncomenda(encomenda.criada_em)) + encomenda.semanas * 7;
  return diaDoNumero(n);
}

/** A frase que o pote diz, de acordo com o humor. Curta, e nunca uma bronca. */
export function falaDoPote(estado: EstadoDoFermento): string {
  switch (estado.humor) {
    case "pronto":
      return "O pote encheu. A sua encomenda está pronta.";
    case "alimentado":
      return "Alimentado por hoje. Ele está borbulhando.";
    case "alimentando":
      return "Começou a borbulhar. Falta pouco para a meta de hoje.";
    case "com-fome":
      return "O fermento está com fome, mas está vivo. Uma alimentada hoje e ele volta.";
    case "esperando":
      return estado.diasAlimentados === 0
        ? "O pote está esperando a primeira alimentada."
        : "Esperando a alimentada de hoje.";
  }
}
