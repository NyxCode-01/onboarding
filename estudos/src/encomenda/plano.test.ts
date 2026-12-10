import { describe, expect, it } from "vitest";

import { NOMES_DOS_DESTINOS } from "@/lib/destinos-nomes";

import { buscarTrilha } from "../catalogo";
import { DESTINOS } from "./destinos";
import { caminhoDo, FATOR_DE_ESTUDO, montarPlano, proximaAula } from "./plano";

const pedido = {
  destino: "back-end",
  partida: "zero" as const,
  fora: false,
  minutos_por_dia: 30,
  dias_por_semana: 5,
  semanas: 12,
};

describe("destinos", () => {
  it("todo destino aponta para trilhas que existem no cardápio", () => {
    for (const destino of DESTINOS) {
      for (const id of destino.caminho)
        expect(buscarTrilha(id), `${destino.id} → ${id}`).toBeTruthy();
      if (destino.trilha) expect(buscarTrilha(destino.trilha)).toBeTruthy();
    }
  });

  it("os ids cabem na regra do banco", () => {
    for (const destino of DESTINOS) expect(destino.id).toMatch(/^[a-z0-9-]{2,40}$/);
  });

  it("a comunidade conhece o nome de todos os destinos", () => {
    for (const d of DESTINOS) {
      expect(NOMES_DOS_DESTINOS[d.id]).toEqual({ nome: d.nome, emoji: d.emoji });
    }
    expect(Object.keys(NOMES_DOS_DESTINOS)).toHaveLength(DESTINOS.length);
  });

  it("só um destino é o recomendado", () => {
    expect(DESTINOS.filter((d) => d.recomendado)).toHaveLength(1);
  });
});

describe("caminho", () => {
  it("quem já tem estrada pula lógica e git", () => {
    expect(caminhoDo("back-end", "experiente", false)).not.toContain("logica");
    expect(caminhoDo("back-end", "zero", false)).toContain("logica");
  });

  it("quem quer ir para fora leva o inglês cedo", () => {
    const fora = caminhoDo("engenharia", "experiente", true);
    expect(fora.indexOf("ingles")).toBe(2);
    expect(fora.indexOf("linkedin")).toBeLessThan(fora.length - 1);
    expect(fora.at(-1)).toBe("carreira");
  });

  it("sem repetir trilha", () => {
    for (const destino of DESTINOS) {
      for (const fora of [true, false]) {
        const caminho = caminhoDo(destino.id, "zero", fora);
        expect(new Set(caminho).size).toBe(caminho.length);
      }
    }
  });
});

describe("plano", () => {
  it("nenhuma semana passa do tempo combinado", () => {
    const plano = montarPlano(pedido);
    for (const semana of plano.semanas) {
      expect(semana.minutos).toBeLessThanOrEqual(plano.capacidadeSemanal);
    }
  });

  it("tem exatamente as semanas pedidas", () => {
    expect(montarPlano({ ...pedido, semanas: 4 }).semanas).toHaveLength(4);
    expect(montarPlano({ ...pedido, semanas: 12 }).semanas).toHaveLength(12);
  });

  it("cada aula pesa 1,5× o tempo escrito", () => {
    const plano = montarPlano(pedido);
    const primeira = plano.semanas[0]!.aulas[0]!;
    const original = buscarTrilha(primeira.trilha)!.aulas.find((a) => a.slug === primeira.slug)!;
    expect(primeira.minutos).toBe(Math.ceil(original.minutos * FATOR_DE_ESTUDO));
  });

  it("o que não cabe no prazo vai para depois, sem perder aula", () => {
    const curto = montarPlano({ ...pedido, minutos_por_dia: 15, dias_por_semana: 3, semanas: 4 });
    const dentro = curto.semanas.reduce((n, s) => n + s.aulas.length, 0);
    expect(curto.depois.length).toBeGreaterThan(0);
    expect(dentro + curto.depois.length).toBe(curto.totalAulas);
  });

  it("sobra prazo: vira semana de prática", () => {
    const folgado = montarPlano({
      ...pedido,
      destino: "produto",
      minutos_por_dia: 60,
      dias_por_semana: 7,
      semanas: 12,
    });
    const ultima = folgado.semanas.at(-1)!;
    expect(ultima.aulas).toHaveLength(0);
    expect(ultima.meta).toMatch(/prática/);
  });

  it("a próxima aula é a primeira que não foi concluída", () => {
    const plano = montarPlano(pedido);
    const [a, b] = plano.semanas[0]!.aulas;
    expect(proximaAula(plano, [])).toEqual(a);
    expect(proximaAula(plano, [`${a!.trilha}/${a!.slug}`])).toEqual(b);
  });
});
