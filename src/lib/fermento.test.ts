import { describe, expect, it } from "vitest";

import {
  capacidade,
  estadoDoFermento,
  falaDoPote,
  hojeEmSaoPaulo,
  porcaoDoDia,
  retiradaPrevista,
  semanaAtual,
  type DiaDeEstudo,
  type EncomendaDoPote,
} from "./fermento";

// Segunda, 7 de dezembro de 2026, 10h em São Paulo.
const SEGUNDA = "2026-12-07T13:00:00Z";

/** 30 minutos por dia, 5 dias por semana, 4 semanas: um pote de 20 porções. */
function encomenda(extra: Partial<EncomendaDoPote> = {}): EncomendaDoPote {
  return {
    semanas: 4,
    dias_por_semana: 5,
    minutos_por_dia: 30,
    estado: "assando",
    criada_em: SEGUNDA,
    ...extra,
  };
}

/** Um dia estudado: minutos de uma meta de 30. */
function dia(data: string, minutos: number, meta = 30): DiaDeEstudo {
  return { dia: data, segundos: minutos * 60, meta_segundos: meta * 60 };
}

describe("o tamanho do pote", () => {
  it("é semanas vezes dias por semana", () => {
    expect(capacidade({ semanas: 4, dias_por_semana: 5 })).toBe(20);
    expect(capacidade({ semanas: 12, dias_por_semana: 7 })).toBe(84);
  });
});

describe("a porção de cada dia", () => {
  it("é proporcional à meta", () => {
    expect(porcaoDoDia(dia("2026-12-08", 15))).toBe(0.5);
    expect(porcaoDoDia(dia("2026-12-08", 30))).toBe(1);
  });

  it("nunca passa de uma porção, mesmo estudando duas horas", () => {
    // O banco já corta no teto; isto é a segunda tranca.
    expect(porcaoDoDia({ segundos: 7200, meta_segundos: 1800 })).toBe(1);
  });
});

describe("o pote enchendo", () => {
  it("sobe uma porção por dia cumprido", () => {
    const e = estadoDoFermento(
      encomenda(),
      [dia("2026-12-07", 30), dia("2026-12-08", 30), dia("2026-12-09", 30)],
      "2026-12-09",
    );
    expect(e.porcoes).toBe(3);
    expect(e.nivel).toBeCloseTo(3 / 20);
    expect(e.perdas).toBe(0);
  });

  it("conta meia porção quando a pessoa fez metade", () => {
    const e = estadoDoFermento(encomenda(), [dia("2026-12-07", 15)], "2026-12-07");
    expect(e.porcoes).toBe(0.5);
    expect(e.hoje).toBe(0.5);
    expect(e.humor).toBe("alimentando");
  });

  it("ignora dias de antes da encomenda", () => {
    const e = estadoDoFermento(
      encomenda(),
      [dia("2026-12-01", 30), dia("2026-12-07", 30)],
      "2026-12-07",
    );
    expect(e.porcoes).toBe(1);
  });

  it("enche e vira bolo quando as porções completam o pote", () => {
    const vinte = Array.from({ length: 20 }, (_, i) => {
      const d = new Date(Date.UTC(2026, 11, 7 + i)).toISOString().slice(0, 10);
      return dia(d, 30);
    });
    const e = estadoDoFermento(encomenda(), vinte, "2026-12-26");
    expect(e.nivel).toBe(1);
    expect(e.cheio).toBe(true);
    expect(e.humor).toBe("pronto");
  });
});

describe("a fome", () => {
  it("os dias de descanso escolhidos não dão fome", () => {
    // 5 dias por semana: sábado e domingo livres sem culpa.
    const e = estadoDoFermento(
      encomenda(),
      [
        dia("2026-12-07", 30),
        dia("2026-12-08", 30),
        dia("2026-12-09", 30),
        dia("2026-12-10", 30),
        dia("2026-12-11", 30),
        // 12 e 13 (sábado e domingo) sem estudo
      ],
      "2026-12-14",
    );
    expect(e.perdas).toBe(0);
    expect(e.humor).toBe("esperando");
  });

  it("um dia faltando além do descanso deixa com fome, mas não perde nada", () => {
    // 7 dias por semana: nenhum descanso. Faltou na terça.
    const e = estadoDoFermento(
      encomenda({ dias_por_semana: 7 }),
      [dia("2026-12-07", 30)],
      "2026-12-09",
    );
    // terça (8) faltou; hoje é quarta (9) e ainda não estudou
    expect(e.perdas).toBe(0);
    expect(e.humor).toBe("com-fome");
  });

  it("dois dias seguidos de fome fazem o pote perder uma porção", () => {
    const e = estadoDoFermento(
      encomenda({ dias_por_semana: 7 }),
      [dia("2026-12-07", 30), dia("2026-12-08", 30)],
      "2026-12-11",
    );
    // 9 e 10 faltando, seguidos
    expect(e.porcoes).toBe(2);
    expect(e.perdas).toBe(1);
    expect(e.nivel).toBeCloseTo(1 / 28);
  });

  it("nunca deixa o pote negativo, por mais tempo que a pessoa suma", () => {
    const e = estadoDoFermento(
      encomenda({ dias_por_semana: 7 }),
      [dia("2026-12-07", 30)],
      "2026-12-31",
    );
    expect(e.perdas).toBe(1);
    expect(e.nivel).toBe(0);
  });

  it("não conta o dia em que a encomenda foi feita como falta", () => {
    // Feita às 22h, ninguém estuda mais naquele dia — e tudo bem.
    const e = estadoDoFermento(
      encomenda({ dias_por_semana: 7, criada_em: "2026-12-08T01:00:00Z" }),
      [],
      "2026-12-08",
    );
    expect(e.humor).toBe("esperando");
    expect(e.perdas).toBe(0);
  });

  it("estudar menos de um minuto não conta como alimentar", () => {
    const e = estadoDoFermento(
      encomenda({ dias_por_semana: 7 }),
      [dia("2026-12-07", 30), { dia: "2026-12-08", segundos: 30, meta_segundos: 1800 }],
      "2026-12-09",
    );
    expect(e.humor).toBe("com-fome");
  });
});

describe("a sequência", () => {
  it("conta os dias seguidos até hoje", () => {
    const e = estadoDoFermento(
      encomenda(),
      [dia("2026-12-07", 30), dia("2026-12-08", 20), dia("2026-12-09", 30)],
      "2026-12-09",
    );
    expect(e.sequencia).toBe(3);
  });

  it("não quebra só porque hoje ainda não teve estudo", () => {
    const e = estadoDoFermento(
      encomenda(),
      [dia("2026-12-07", 30), dia("2026-12-08", 30)],
      "2026-12-09",
    );
    expect(e.sequencia).toBe(2);
  });
});

describe("a semana na tela", () => {
  it("vai de segunda a domingo, com o estado de cada dia", () => {
    const s = semanaAtual(
      encomenda(),
      [dia("2026-12-07", 30), dia("2026-12-08", 10), dia("2026-12-10", 30)],
      "2026-12-10",
    );
    expect(s.map((d) => d.rotulo)).toEqual(["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]);
    expect(s.map((d) => d.estado)).toEqual([
      "alimentado",
      "parcial",
      "vazio",
      "alimentado",
      "futuro",
      "futuro",
      "futuro",
    ]);
  });

  it("marca os dias antes da encomenda como fora do jogo", () => {
    const s = semanaAtual(encomenda({ criada_em: "2026-12-10T13:00:00Z" }), [], "2026-12-10");
    expect(s.slice(0, 4).map((d) => d.estado)).toEqual(["antes", "antes", "antes", "hoje"]);
  });
});

describe("as datas", () => {
  it("usa o fuso de São Paulo, como o banco", () => {
    // 1h da manhã de quinta em Londres ainda é quarta em São Paulo.
    expect(hojeEmSaoPaulo(new Date("2026-12-10T01:00:00Z"))).toBe("2026-12-09");
  });

  it("prevê a retirada para o fim do prazo", () => {
    expect(retiradaPrevista({ semanas: 4, criada_em: SEGUNDA })).toBe("2027-01-04");
  });
});

describe("a fala do pote", () => {
  it("nunca dá bronca", () => {
    const comFome = estadoDoFermento(
      encomenda({ dias_por_semana: 7 }),
      [dia("2026-12-07", 30)],
      "2026-12-09",
    );
    expect(falaDoPote(comFome)).toContain("está vivo");
  });
});
