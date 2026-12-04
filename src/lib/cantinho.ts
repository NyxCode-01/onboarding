import { ESTUDOS_URL } from "@/config";
import { ESTILOS, type Estilo, type Member, type Tema } from "@/lib/community";

/**
 * "Meu cantinho": a home de quem já está no mural.
 * Tudo aqui é calculado a partir dos cards públicos (membros/*.json) e do que ficou
 * guardado neste navegador. Nenhum dado pessoal sai daqui.
 */

// ---------- Tempo ----------
const DIA = 24 * 60 * 60 * 1000;

/** "2026-11-16" ou "2026-11" → data local (meia-noite). */
export function dataDeEntrada(entrouEm: string): Date {
  const [ano, mes, dia] = entrouEm.split("-").map(Number);
  return new Date(ano ?? 1970, (mes ?? 1) - 1, dia ?? 1);
}

export function diasNaComunidade(entrouEm: string, hoje = new Date()): number {
  const inicio = dataDeEntrada(entrouEm);
  const hojeMeiaNoite = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.max(0, Math.round((hojeMeiaNoite.getTime() - inicio.getTime()) / DIA));
}

export function textoDeTempo(dias: number): string {
  if (dias === 0) return "chegou hoje";
  if (dias === 1) return "há 1 dia na mesa";
  if (dias < 30) return `há ${dias} dias na mesa`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? "há 1 mês na mesa" : `há ${meses} meses na mesa`;
}

export function saudacao(hora: number): string {
  if (hora >= 5 && hora < 12) return "Bom dia";
  if (hora >= 12 && hora < 18) return "Boa tarde";
  return "Boa noite";
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export function dataCurta(entrouEm: string): string {
  const d = dataDeEntrada(entrouEm);
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`;
}

// ---------- A ordem de chegada ----------
function porChegada(a: Member, b: Member) {
  return a.entrouEm.localeCompare(b.entrouEm) || a.github.localeCompare(b.github);
}

/** Número do passaporte: a ordem em que a pessoa chegou na comunidade (1 = primeira). */
export function numeroDoMembro(membro: Member, membros: Member[]): number {
  const ordem = [...membros].sort(porChegada);
  const i = ordem.findIndex((m) => m.github === membro.github);
  return i === -1 ? ordem.length + 1 : i + 1;
}

// ---------- Carimbos (selos) ----------
export type Carimbo = {
  id: string;
  nome: string;
  icone: string;
  /** Para quem já tem: o que o carimbo celebra. */
  conquista: string;
  /** Para quem ainda não tem: como conseguir. */
  comoConseguir: string;
  ganhou: boolean;
};

export const PIONEIROS = 25;

export function carimbosDo(
  membro: Member,
  membros: Member[],
  extras: { escolheuMissao: boolean; contouMedos: boolean; hoje?: Date },
): Carimbo[] {
  const dias = diasNaComunidade(membro.entrouEm, extras.hoje);
  const numero = numeroDoMembro(membro, membros);
  return [
    {
      id: "mesa",
      nome: "Lugar na mesa",
      icone: "☕",
      conquista: "O seu primeiro Pull Request foi aprovado e o seu card está no mural.",
      comoConseguir: "Ter o card aprovado no mural.",
      ganhou: true,
    },
    {
      id: "pioneiro",
      nome: "Pioneiro(a)",
      icone: "🧭",
      conquista: `Você foi a pessoa nº ${numero} a chegar: está entre as ${PIONEIROS} primeiras.`,
      comoConseguir: `Só para as ${PIONEIROS} primeiras pessoas da comunidade.`,
      ganhou: numero <= PIONEIROS,
    },
    {
      id: "voto",
      nome: "Voz no projeto",
      icone: "🗳️",
      conquista: "Você votou no estilo do app que a comunidade vai construir junta.",
      comoConseguir: "Votar no estilo do projeto (ele aparece como faixa no seu card).",
      ganhou: Boolean(membro.estilo),
    },
    {
      id: "missao",
      nome: "Em missão",
      icone: "🚀",
      conquista: "Você escolheu uma história do Desafio 2 para resolver.",
      comoConseguir: "Escolher uma missão do Desafio 2.",
      ganhou: extras.escolheuMissao,
    },
    {
      id: "coragem",
      nome: "Coragem",
      icone: "💛",
      conquista: "Você contou o que te dá medo. Falar sobre isso já é metade do caminho.",
      comoConseguir: 'Responder o "Você não está sozinho", aqui nesta página.',
      ganhou: extras.contouMedos,
    },
    {
      id: "mao",
      nome: "Mão estendida",
      icone: "🤝",
      conquista: "Você contou no card como pode ajudar a galera.",
      comoConseguir: 'Colocar o campo "ajudo" no seu card (veja "Turbine o seu card").',
      ganhou: (membro.ajudo?.length ?? 0) > 0,
    },
    {
      id: "curioso",
      nome: "Curiosidade",
      icone: "🔎",
      conquista: "Três áreas ou mais no card: você quer conhecer de tudo um pouco.",
      comoConseguir: "Marcar três áreas ou mais no seu card.",
      ganhou: membro.areas.filter((a) => a !== "Ainda não sei").length >= 3,
    },
    {
      id: "mes",
      nome: "Um mês de mesa",
      icone: "🎂",
      conquista: "Você completou um mês na comunidade. Que bom que ficou!",
      comoConseguir: `Completar 30 dias na comunidade (faltam ${Math.max(0, 30 - dias)}).`,
      ganhou: dias >= 30,
    },
  ];
}

// ---------- A sua turma ----------
export type FiltroTurma = "area" | "periodo" | "chegaram";

export function turmaDo(
  membro: Member,
  membros: Member[],
  filtro: FiltroTurma,
  hoje = new Date(),
): Member[] {
  const outros = membros.filter((m) => m.github !== membro.github);
  if (filtro === "chegaram")
    return outros
      .filter((m) => diasNaComunidade(m.entrouEm, hoje) <= 14)
      .sort((a, b) => porChegada(b, a));
  if (filtro === "periodo")
    return membro.periodo === "Prefiro não informar"
      ? []
      : outros.filter((m) => m.periodo === membro.periodo).sort(porChegada);
  const minhas = new Set<string>(membro.areas.filter((a) => a !== "Ainda não sei"));
  return outros
    .map((m) => ({ m, juntos: m.areas.filter((a) => minhas.has(a)).length }))
    .filter((x) => x.juntos > 0)
    .sort((a, b) => b.juntos - a.juntos || porChegada(a.m, b.m))
    .map((x) => x.m);
}

/** Quem marcou "ajudo" em algum tema que esta pessoa quer aprender. */
export function quemPodeAjudar(membro: Member, membros: Member[]) {
  const quero = membro.aprendendo ?? [];
  return quero
    .map((tema) => ({
      tema,
      pessoas: membros.filter((m) => m.github !== membro.github && m.ajudo?.includes(tema)),
    }))
    .filter((x) => x.pessoas.length > 0);
}

/** Temas que a galera diz que ajuda, do mais citado ao menos citado. */
export function temasDaGalera(membros: Member[]): { tema: Tema; pessoas: number }[] {
  const conta = new Map<Tema, number>();
  for (const m of membros) for (const t of m.ajudo ?? []) conta.set(t, (conta.get(t) ?? 0) + 1);
  return [...conta.entries()]
    .map(([tema, pessoas]) => ({ tema, pessoas }))
    .sort((a, b) => b.pessoas - a.pessoas || a.tema.localeCompare(b.tema, "pt-BR"));
}

// ---------- O pulso da comunidade ----------
export function pulsoDa(membros: Member[], hoje = new Date()) {
  const areas = new Map<string, number>();
  for (const m of membros) for (const a of m.areas) areas.set(a, (areas.get(a) ?? 0) + 1);
  const votos = Object.fromEntries(ESTILOS.map((e) => [e, 0])) as Record<Estilo, number>;
  for (const m of membros) if (m.estilo) votos[m.estilo]++;
  const totalVotos = Object.values(votos).reduce((s, v) => s + v, 0);
  return {
    total: membros.length,
    chegaramNoMes: membros.filter((m) => diasNaComunidade(m.entrouEm, hoje) <= 30).length,
    areas: [...areas.entries()]
      .map(([area, pessoas]) => ({ area, pessoas }))
      .sort((a, b) => b.pessoas - a.pessoas || a.area.localeCompare(b.area, "pt-BR")),
    votos: ESTILOS.map((estilo) => ({ estilo, votos: votos[estilo] })).sort(
      (a, b) => b.votos - a.votos,
    ),
    totalVotos,
  };
}

// ---------- "Você não está sozinho" ----------
// Lista fechada (sem texto livre): ninguém é reconhecido pelo que escreveu e não precisa de moderação.
// Os ids precisam bater com supabase/migrations/0005_medos.sql.
export const MEDOS = [
  {
    id: "ia",
    texto: "A IA tomar o meu lugar",
    resposta:
      "A IA escreve código, mas não sabe o que vale a pena construir, nem conversa com o time ou entende o problema da pessoa do outro lado. Quem aprende a usar a IA a seu favor sai na frente.",
    link: { rotulo: "Trilha Programando com IA", url: `${ESTUDOS_URL}/ia` },
  },
  {
    id: "insuficiente",
    texto: "Não ser bom(boa) o suficiente",
    resposta:
      "Tem nome: síndrome do impostor. Quase todo mundo que você admira já sentiu isso, e muitos ainda sentem. O antídoto é comparar você com você de ontem, não com os outros.",
    link: { rotulo: "Ver a galera no mural", url: "/mural" },
  },
  {
    id: "emprego",
    texto: "Não conseguir o primeiro estágio ou emprego",
    resposta:
      "O primeiro é o mais difícil, e projetos de verdade no GitHub pesam muito. É exatamente o que a gente está fazendo aqui: PRs, missões e um projeto em equipe.",
    link: { rotulo: "Conhecer as profissões", url: `${ESTUDOS_URL}/#profissoes` },
  },
  {
    id: "rapido",
    texto: "A tecnologia mudar rápido demais e eu ficar para trás",
    resposta:
      "As ferramentas mudam; a base, quase nada. Lógica, fundamentos e saber aprender valem para qualquer linguagem que aparecer.",
    link: { rotulo: "Começar pelos fundamentos", url: `${ESTUDOS_URL}/fundamentos` },
  },
  {
    id: "logica",
    texto: "Não entender lógica de programação",
    resposta:
      "Lógica não é dom: é treino. Ninguém nasce sabendo, e todo mundo travou no primeiro laço de repetição. Um passo de cada vez.",
    link: { rotulo: "Trilha de Lógica", url: `${ESTUDOS_URL}/logica` },
  },
  {
    id: "errar",
    texto: "Errar na frente dos outros",
    resposta:
      "Aqui, errar faz parte do PR. Todo check vermelho é uma aula, e quem revisa o seu código está do seu lado.",
    link: { rotulo: "Rever o Desafio 1", url: "/desafio-pr" },
  },
  {
    id: "area",
    texto: "Escolher a área errada",
    resposta:
      "Não existe escolha definitiva: muita gente começa no front e vai para dados, ou sai do back para o mobile. O que você aprende em uma área serve na outra.",
    link: { rotulo: "Explorar as áreas", url: `${ESTUDOS_URL}/produto` },
  },
  {
    id: "ingles",
    texto: "Não saber inglês",
    resposta:
      "Dá para começar sem, e o inglês técnico vem com o tempo: mensagens de erro, documentação, nomes de funções. Um pouquinho por dia já muda tudo.",
    link: null,
  },
] as const;
export type MedoId = (typeof MEDOS)[number]["id"];
export const MAX_MEDOS = 3;

export type ResumoMedos = { total: number; medos: Partial<Record<MedoId, number>> };

/** Porcentagem de quem respondeu que marcou cada medo, do maior para o menor. */
export function porcentagensDosMedos(resumo: ResumoMedos) {
  return MEDOS.map((medo) => {
    const pessoas = resumo.medos[medo.id] ?? 0;
    return {
      ...medo,
      pessoas,
      porcentagem: resumo.total > 0 ? Math.round((pessoas / resumo.total) * 100) : 0,
    };
  }).sort((a, b) => b.pessoas - a.pessoas);
}

// ---------- O JSON para turbinar o card ----------
export function cardTurbinado(membro: Member): string {
  const { github, nome, avatar, periodo, areas, frase, entrouEm, estilo } = membro;
  return JSON.stringify(
    {
      github,
      nome,
      avatar,
      periodo,
      areas,
      frase,
      entrouEm,
      ...(estilo ? { estilo } : {}),
      ajudo: membro.ajudo?.length ? membro.ajudo : ["Git e GitHub"],
      aprendendo: membro.aprendendo?.length ? membro.aprendendo : ["JavaScript", "Inglês"],
    },
    null,
    2,
  );
}
